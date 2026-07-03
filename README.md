# Nexora AI

Nexora AI is a graduation project for project-risk decision intelligence. The application helps a bureau d'étude / consulting office analyze client project files, compare them with historical project data, and produce a structured decision support result.

The product focuses on five business outputs:

1. Probability of Success
2. Overall Risk Level
3. Estimated Cost
4. Estimated Duration
5. GO / NO-GO Recommendation

The project contains two main parts:

- `frontend/` — React + Express application used by the user.
- `Training/` — Machine Learning training workspace containing notebooks, models, metrics, figures, and preprocessing code.

---

## Project Structure

```text
Nexora AI/
├── frontend/
│   ├── src/
│   ├── assets/
│   ├── server.ts
│   ├── package.json
│   └── vite.config.ts
│
├── Training/
│   ├── notebooks/
│   │   ├── RandomForest_Training.ipynb
│   │   ├── RandomForest_Training_executed.ipynb
│   │   ├── LightGBM_Training.ipynb
│   │   └── LightGBM_Training_executed.ipynb
│   ├── models/
│   │   ├── randomforest_decision_model.joblib
│   │   └── lightgbm_decision_model.joblib
│   ├── metrics/
│   ├── figures/
│   ├── preprocessing/
│   ├── logs/
│   └── README.md
│
├── Dataset_Bureau_Etude_Le_Millenaire_3000.xlsx
├── Fiche_Projet_Client_Stylisee_Format_Pro.xlsx
└── README.md
```

---

## Dataset

The main dataset is:

```text
Dataset_Bureau_Etude_Le_Millenaire_3000.xlsx
```

It contains historical project and client information used for Machine Learning training and decision analysis.

Main dataset targets:

- `Probabilité_Réussite_Projet` — probability of project success.
- `Score_Risque_Global_Initial` — initial global risk score.
- `Coût_Final_Réel_MAD` — real final project cost.
- `Durée_Réelle_Mois` — real project duration in months.
- `Décision_GO_NO_GO` — final GO / NO-GO decision.

The sample client project file is:

```text
Fiche_Projet_Client_Stylisee_Format_Pro.xlsx
```

This file represents the input format used by the application to import a new project fiche.

---

## Frontend Application

The frontend is a React application with an Express backend server.

Main features:

- Project portfolio dashboard.
- Project registry table.
- Searchable Select2-style project selector in Analyze Project.
- Add New Project form.
- Excel import for `Fiche_Projet_Client_Stylisee_Format_Pro.xlsx`.
- Automatic analysis using the historical dataset.
- Project editing page.
- GO / NO-GO recommendation display.
- Risk factors visualization.

### Frontend Tech Stack

- React 19
- TypeScript
- Vite
- Express
- SQLite
- Tailwind CSS
- React Select
- XLSX parser
- Multer file upload

### How To Run Frontend

Open a terminal in:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

### Useful Frontend Commands

Type-check the project:

```bash
npm run lint
```

Build production version:

```bash
npm run build
```

Run built production server:

```bash
npm run start
```

---

## How Excel Import Works

The user can upload a client project fiche like:

```text
Fiche_Projet_Client_Stylisee_Format_Pro.xlsx
```

The backend reads the fiche, extracts project fields, compares them with similar historical projects from:

```text
Dataset_Bureau_Etude_Le_Millenaire_3000.xlsx
```

Then it generates a decision support result:

- Recommended decision: GO or NO-GO
- Success probability
- Risk level
- Estimated duration
- Estimated cost
- Risk factors

In the Add New Project form, only fields existing in the project fiche are displayed. AI decision details are hidden from that form to keep the input clean and business-focused.

---

## Training Folder

The `Training/` folder contains the Machine Learning part of Nexora AI.

```text
Training/
├── notebooks/       # Professional Jupyter notebooks
├── models/          # Trained model artifacts
├── metrics/         # Model metrics and reports
├── figures/         # EDA and model interpretation figures
├── preprocessing/   # Shared preprocessing utilities
├── logs/            # Training logs
└── README.md        # Training-specific documentation
```

### Role of `notebooks/`

Contains professional training notebooks:

- `RandomForest_Training.ipynb`
- `LightGBM_Training.ipynb`

Executed notebooks are also saved:

- `RandomForest_Training_executed.ipynb`
- `LightGBM_Training_executed.ipynb`

These notebooks include:

- Business understanding
- Dataset inspection
- Data quality assessment
- EDA
- Data cleaning
- Feature engineering
- Train/test split
- Baseline model
- Model training
- Hyperparameter tuning
- Cross validation
- Model interpretation
- Model saving
- Inference example
- Performance report
- Final conclusion

### Role of `preprocessing/`

Contains reusable ML functions used by both notebooks:

```text
Training/preprocessing/nexora_ml_utils.py
```

It handles:

- Dataset loading
- Dataset inspection
- Missing value summaries
- Outlier detection
- Feature/target creation
- Preprocessing pipeline
- Metrics calculation
- Model saving
- Figure saving
- Logging

### Role of `models/`

Contains trained ML models:

```text
Training/models/randomforest_decision_model.joblib
Training/models/lightgbm_decision_model.joblib
```

These files are serialized pipelines. Each model includes preprocessing + trained estimator, which helps avoid training/serving mismatch.

### Role of `metrics/`

Contains model reports and evaluation results:

- Baseline metrics
- Final model metrics
- Tuned model metrics
- Cross-validation results
- Feature importance
- Permutation importance
- Dataset audit
- Quality summaries

### Role of `figures/`

Contains visualizations generated during training:

- Target distribution
- Correlation matrix
- Budget by decision
- Complexity by decision
- Confusion matrix
- Feature importance
- Success probability distribution

### Role of `logs/`

Contains training logs used for traceability and debugging.

---

## Machine Learning Models

Nexora AI currently trains two models for the GO / NO-GO decision task:

1. Random Forest
2. LightGBM

Both models predict the target:

```text
Décision_GO_NO_GO
```

This target represents whether a project should be approved or rejected based on historical data.

---

## Random Forest Model

Random Forest is an ensemble learning model based on many decision trees.

### Role in Nexora AI

Random Forest is used as a strong, stable baseline model for project decision prediction.

It learns relationships between:

- Client characteristics
- Project category
- Project budget
- Project duration
- Risk scores
- Document quality
- Historical success indicators
- Operational incidents

Then it predicts:

```text
GO or NO-GO
```

### Value Produced by Random Forest

Random Forest produces:

- A GO / NO-GO recommendation
- Prediction probabilities
- Feature importance
- A reliable benchmark for comparison

### Why Random Forest Is Useful

- Robust and stable
- Handles numerical and categorical features after preprocessing
- Works well on tabular business data
- Easy to explain using feature importance
- Good baseline for industrial ML systems

### Limitations

- Can be heavier than simpler models
- May be slower than LightGBM
- Less optimized for very high-performance boosting tasks

---

## LightGBM Model

LightGBM is a gradient boosting model designed for high-performance tabular data prediction.

### Role in Nexora AI

LightGBM is used as the advanced model for project decision prediction.

It builds trees sequentially, where each new tree corrects the errors of previous trees.

### Value Produced by LightGBM

LightGBM produces:

- A GO / NO-GO recommendation
- Prediction probabilities
- Feature importance
- Faster training and prediction in many cases
- Stronger predictive performance after tuning

### Why LightGBM Is Useful

- Very strong for structured tabular datasets
- Fast training
- Fast prediction
- Handles complex non-linear relationships
- Supports advanced interpretation tools such as SHAP
- Good candidate for production deployment

### LightGBM Concepts

- Gradient Boosting: sequentially improves errors.
- Leaf-wise Growth: grows the most useful tree leaf first.
- Histogram Algorithm: speeds up split finding.
- Learning Rate: controls how strongly each tree contributes.
- Boosting Rounds: number of trees.
- Regularization: reduces overfitting.

### Limitations

- Requires more careful tuning
- Can overfit if badly configured
- Slightly more complex to explain than Random Forest

---

## Random Forest vs LightGBM

| Criteria | Random Forest | LightGBM |
|---|---|---|
| Model Type | Bagging ensemble | Gradient boosting ensemble |
| Main Role | Stable baseline | Advanced high-performance model |
| Training Speed | Medium | Fast |
| Prediction Speed | Medium | Fast |
| Accuracy Potential | Strong | Often stronger after tuning |
| Interpretability | Easy feature importance | Feature importance + SHAP compatible |
| Overfitting Risk | Moderate | Higher if not tuned |
| Production Value | Reliable benchmark | Preferred candidate if validated |

### Recommended Use

Use Random Forest as the baseline model.

Use LightGBM as the main production candidate if it gives better cross-validation performance and stable business behavior.

---

## Product Value of the Two Models

Together, Random Forest and LightGBM give Nexora AI a stronger ML foundation.

### Business Value

- Helps decide if a project should be accepted or rejected.
- Reduces manual decision time.
- Improves consistency across project evaluations.
- Helps detect risky projects earlier.
- Supports better budget and resource planning.
- Gives management a data-driven decision support tool.

### Technical Value

- Random Forest provides a stable benchmark.
- LightGBM provides an optimized advanced model.
- Both models produce feature importance for explainability.
- Both are saved as reusable `.joblib` files.
- Both can be integrated later into API inference.

### Decision Value

The models help answer:

```text
Should this client project be GO or NO-GO?
```

They do not replace human experts. They provide decision support that project managers can review before approving a project.

---

## How To Run Training Notebooks

Install Python dependencies:

```bash
pip install pandas numpy matplotlib seaborn scikit-learn lightgbm joblib openpyxl nbconvert ipykernel
```

Run Random Forest notebook manually with Jupyter:

```bash
jupyter notebook Training/notebooks/RandomForest_Training.ipynb
```

Run LightGBM notebook manually with Jupyter:

```bash
jupyter notebook Training/notebooks/LightGBM_Training.ipynb
```

Or execute with nbconvert:

```bash
python -m nbconvert --to notebook --execute Training/notebooks/RandomForest_Training.ipynb --output RandomForest_Training_executed.ipynb --output-dir Training/notebooks
```

```bash
python -m nbconvert --to notebook --execute Training/notebooks/LightGBM_Training.ipynb --output LightGBM_Training_executed.ipynb --output-dir Training/notebooks
```

---

## Current Trained Artifacts

Current trained models:

```text
Training/models/randomforest_decision_model.joblib
Training/models/lightgbm_decision_model.joblib
```

Current executed notebooks:

```text
Training/notebooks/RandomForest_Training_executed.ipynb
Training/notebooks/LightGBM_Training_executed.ipynb
```

Current generated outputs:

```text
Training/metrics/
Training/figures/
Training/logs/
```

---

## Deployment Recommendation

For an industrial version, Nexora AI should:

1. Expose the trained model through an API endpoint.
2. Save every prediction with timestamp and input file name.
3. Monitor data drift and model performance.
4. Retrain models with new validated project outcomes.
5. Add user roles and approval workflow.
6. Add model explainability with SHAP.
7. Add automated tests for upload, inference, and database persistence.

---

## Summary

Nexora AI is a full-stack decision intelligence system for project risk analysis.

The frontend provides the business interface.

The Training folder provides the Machine Learning foundation.

Random Forest gives a reliable baseline.

LightGBM gives a stronger production-oriented model.

Together they support fast, explainable, and data-driven GO / NO-GO recommendations.
