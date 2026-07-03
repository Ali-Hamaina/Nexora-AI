from __future__ import annotations

import json
import logging
import time
from pathlib import Path
from typing import Any, Dict, Iterable, Tuple

import joblib
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn.compose import ColumnTransformer
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    mean_absolute_error,
    mean_squared_error,
    precision_score,
    r2_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

RANDOM_STATE = 42
TARGETS = {
    "success_probability": "Probabilité_Réussite_Projet",
    "risk_score": "Score_Risque_Global_Initial",
    "estimated_cost": "Coût_Final_Réel_MAD",
    "estimated_duration": "Durée_Réelle_Mois",
    "decision": "Décision_GO_NO_GO",
}
LEAKAGE_COLUMNS = [
    "Projet_Réussi",
    "Motif_Principal_Décision",
    "Niveau_Satisfaction_Client",
    "Client_Recommande_Le_Bureau",
    "Score_Global_Aide_Décision",
]
IDENTIFIER_COLUMNS = ["ID_Client", "ID_Projet", "Téléphone", "Email", "Nom_Client", "Prénom_Client", "Raison_Sociale"]


def setup_logger(log_path: Path) -> logging.Logger:
    log_path.parent.mkdir(parents=True, exist_ok=True)
    logger = logging.getLogger(log_path.stem)
    logger.setLevel(logging.INFO)
    logger.handlers.clear()
    formatter = logging.Formatter("%(asctime)s | %(levelname)s | %(message)s")
    stream_handler = logging.StreamHandler()
    file_handler = logging.FileHandler(log_path, encoding="utf-8")
    stream_handler.setFormatter(formatter)
    file_handler.setFormatter(formatter)
    logger.addHandler(stream_handler)
    logger.addHandler(file_handler)
    return logger


def load_dataset(path: Path) -> pd.DataFrame:
    if not path.exists():
        raise FileNotFoundError(f"Dataset not found: {path}")
    return pd.read_excel(path)


def inspect_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    return pd.DataFrame({
        "column": df.columns,
        "dtype": df.dtypes.astype(str).values,
        "missing_count": df.isna().sum().values,
        "missing_pct": (df.isna().mean() * 100).round(2).values,
        "unique_count": df.nunique(dropna=True).values,
        "sample_value": [df[col].dropna().iloc[0] if df[col].notna().any() else None for col in df.columns],
    })


def split_columns(df: pd.DataFrame) -> Tuple[list[str], list[str]]:
    numerical = df.select_dtypes(include=["number"]).columns.tolist()
    categorical = df.select_dtypes(exclude=["number"]).columns.tolist()
    return numerical, categorical


def outlier_summary(df: pd.DataFrame, numerical_columns: Iterable[str]) -> pd.DataFrame:
    rows = []
    for col in numerical_columns:
        q1 = df[col].quantile(0.25)
        q3 = df[col].quantile(0.75)
        iqr = q3 - q1
        lower = q1 - 1.5 * iqr
        upper = q3 + 1.5 * iqr
        count = int(((df[col] < lower) | (df[col] > upper)).sum())
        rows.append({"column": col, "q1": q1, "q3": q3, "iqr": iqr, "lower": lower, "upper": upper, "outliers": count})
    return pd.DataFrame(rows).sort_values("outliers", ascending=False)


def build_feature_target(df: pd.DataFrame, target_column: str) -> Tuple[pd.DataFrame, pd.Series, list[str], list[str]]:
    excluded = set(TARGETS.values()) | set(LEAKAGE_COLUMNS) | set(IDENTIFIER_COLUMNS)
    feature_columns = [col for col in df.columns if col not in excluded and col != target_column]
    x = df[feature_columns].copy()
    y = df[target_column].copy()
    numerical_columns, categorical_columns = split_columns(x)
    return x, y, numerical_columns, categorical_columns


def build_preprocessor(numerical_columns: list[str], categorical_columns: list[str], scale_numeric: bool = False) -> ColumnTransformer:
    numeric_steps: list[tuple[str, Any]] = [("imputer", SimpleImputer(strategy="median"))]
    if scale_numeric:
        numeric_steps.append(("scaler", StandardScaler()))
    numeric_pipeline = Pipeline(numeric_steps)
    categorical_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
    ])
    return ColumnTransformer([
        ("num", numeric_pipeline, numerical_columns),
        ("cat", categorical_pipeline, categorical_columns),
    ], remainder="drop")


def cap_outliers_iqr(df: pd.DataFrame, numerical_columns: Iterable[str]) -> pd.DataFrame:
    cleaned = df.copy()
    for col in numerical_columns:
        q1 = cleaned[col].quantile(0.25)
        q3 = cleaned[col].quantile(0.75)
        iqr = q3 - q1
        if pd.isna(iqr) or iqr == 0:
            continue
        cleaned[col] = cleaned[col].clip(q1 - 1.5 * iqr, q3 + 1.5 * iqr)
    return cleaned


def evaluate_classifier(model: Pipeline, x_test: pd.DataFrame, y_test: pd.Series) -> Dict[str, Any]:
    y_pred = model.predict(x_test)
    metrics: Dict[str, Any] = {
        "accuracy": accuracy_score(y_test, y_pred),
        "precision_macro": precision_score(y_test, y_pred, average="macro", zero_division=0),
        "recall_macro": recall_score(y_test, y_pred, average="macro", zero_division=0),
        "f1_macro": f1_score(y_test, y_pred, average="macro", zero_division=0),
        "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
        "classification_report": classification_report(y_test, y_pred, output_dict=True, zero_division=0),
    }
    if hasattr(model, "predict_proba") and len(np.unique(y_test)) == 2:
        proba = model.predict_proba(x_test)[:, 1]
        positive_label = sorted(y_test.unique())[-1]
        binary_y = (y_test == positive_label).astype(int)
        metrics["roc_auc"] = roc_auc_score(binary_y, proba)
    return metrics


def evaluate_regressor(model: Pipeline, x_test: pd.DataFrame, y_test: pd.Series) -> Dict[str, float]:
    y_pred = model.predict(x_test)
    mse = mean_squared_error(y_test, y_pred)
    return {
        "mae": mean_absolute_error(y_test, y_pred),
        "mse": mse,
        "rmse": float(np.sqrt(mse)),
        "r2": r2_score(y_test, y_pred),
    }


def save_json(data: Dict[str, Any], path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def save_model(model: Pipeline, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, path)


def plot_target_distribution(df: pd.DataFrame, target: str, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    plt.figure(figsize=(8, 5), dpi=150)
    if pd.api.types.is_numeric_dtype(df[target]):
        sns.histplot(df[target], kde=True, color="#C28F4A")
    else:
        sns.countplot(data=df, x=target, color="#C28F4A", order=df[target].value_counts().index)
    plt.title(f"Target Distribution: {target}")
    plt.xlabel(target)
    plt.ylabel("Count")
    plt.tight_layout()
    plt.savefig(path)
    plt.close()


def plot_correlation(df: pd.DataFrame, path: Path) -> None:
    numerical = df.select_dtypes(include=["number"])
    path.parent.mkdir(parents=True, exist_ok=True)
    plt.figure(figsize=(14, 10), dpi=150)
    sns.heatmap(numerical.corr(), cmap="viridis", center=0, linewidths=0.1)
    plt.title("Numerical Feature Correlation Matrix")
    plt.tight_layout()
    plt.savefig(path)
    plt.close()


def training_timer() -> float:
    return time.perf_counter()

