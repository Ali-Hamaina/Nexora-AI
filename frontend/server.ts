import express from "express";
import path from "path";
import fs from "fs";
import multer from "multer";
import * as XLSX from "xlsx";
import { createServer as createViteServer } from "vite";
import { open } from "sqlite";
import sqlite3 from "sqlite3";

const upload = multer({ storage: multer.memoryStorage() });

const normalize = (value: unknown) => String(value ?? "").trim().toLowerCase();
const asNumber = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

function readFiche(buffer: Buffer) {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "" });
  return rows.reduce<Record<string, unknown>>((acc, row) => {
    const [key, value] = row;
    if (key) acc[normalize(key)] = value;
    return acc;
  }, {});
}

function riskLevel(rate: number): "Low" | "Medium" | "High" | "Critical" {
  return rate >= 80 ? "Low" : rate >= 55 ? "Medium" : rate >= 35 ? "High" : "Critical";
}

function distance(fiche: Record<string, unknown>, row: Record<string, unknown>) {
  let score = 0;
  const same = (ficheKey: string, rowKey: string, weight: number) => {
    if (normalize(fiche[ficheKey]) && normalize(fiche[ficheKey]) === normalize(row[rowKey])) score += weight;
  };
  const close = (ficheKey: string, rowKey: string, maxDiff: number, weight: number) => {
    const a = asNumber(fiche[ficheKey]);
    const b = asNumber(row[rowKey]);
    if (a && b) score += Math.max(0, 1 - Math.abs(a - b) / maxDiff) * weight;
  };
  same("ville", "Ville_Projet", 15);
  same("secteur", "Secteur_Activité", 12);
  same("forme juridique", "Forme_Juridique", 8);
  same("catégorie du projet", "Catégorie_Projet", 10);
  close("budget initial", "Montant_Initial_Estimé_MAD", 8_000_000, 15);
  close("durée prévue (mois)", "Durée_Prévue_Mois", 24, 10);
  close("complexité", "Complexité_Projet", 5, 8);
  close("innovation", "Niveau_Innovation", 5, 5);
  close("risque financier", "Risque_Financier", 5, 8);
  close("risque technique", "Risque_Technique", 5, 8);
  return score;
}

function ficheRiskScore(fiche: Record<string, unknown>) {
  const risks = ["risque financier", "risque technique", "risque juridique", "risque opérationnel", "risque rh", "risque environnemental"];
  const avgRisk = risks.reduce((sum, key) => sum + asNumber(fiche[key], 3), 0) / risks.length;
  const stability = asNumber(fiche["indice stabilité client"], 65);
  const docs = asNumber(fiche["indice fiabilité documents"], normalize(fiche["documents complets"]) === "oui" ? 80 : 45);
  const complexityPenalty = asNumber(fiche["complexité"], 3) * 3;
  const urgencyPenalty = asNumber(fiche["urgence"], 2) * 2;
  return Math.max(15, Math.min(98, 82 - avgRisk * 7 + stability * 0.18 + docs * 0.16 - complexityPenalty - urgencyPenalty));
}

function ficheForForm(fiche: Record<string, unknown>) {
  return {
    ville: String(fiche["ville"] || ""),
    secteur: String(fiche["secteur"] || ""),
    formeJuridique: String(fiche["forme juridique"] || ""),
    chiffreAffaires: asNumber(fiche["chiffre d'affaires"]),
    capitalSocial: asNumber(fiche["capital social"]),
    nombreEmployes: asNumber(fiche["nombre d'employés"]),
    anneesExperience: asNumber(fiche["années d'expérience"]),
    typeMission: String(fiche["type de mission"] || ""),
    categorieProjet: String(fiche["catégorie du projet"] || ""),
    budgetInitial: asNumber(fiche["budget initial"]),
    dureePrevue: asNumber(fiche["durée prévue (mois)"]),
    complexite: asNumber(fiche["complexité"]),
    innovation: asNumber(fiche["innovation"]),
    urgence: asNumber(fiche["urgence"]),
    documentsComplets: String(fiche["documents complets"] || ""),
    risqueFinancier: asNumber(fiche["risque financier"]),
    risqueTechnique: asNumber(fiche["risque technique"]),
    risqueJuridique: asNumber(fiche["risque juridique"]),
    risqueOperationnel: asNumber(fiche["risque opérationnel"]),
    risqueRh: asNumber(fiche["risque rh"]),
    risqueEnvironnemental: asNumber(fiche["risque environnemental"]),
    indiceStabiliteClient: asNumber(fiche["indice stabilité client"]),
    indiceFiabiliteDocuments: asNumber(fiche["indice fiabilité documents"])
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize SQLite database
  const dbFile = path.join(process.cwd(), "nexora.db");
  const db = await open({
    filename: dbFile,
    driver: sqlite3.Database
  });

  // Create table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      company TEXT NOT NULL,
      date TEXT NOT NULL,
      location TEXT NOT NULL,
      category TEXT NOT NULL,
      budget REAL NOT NULL,
      contingencyPct REAL NOT NULL,
      successRate INTEGER NOT NULL,
      riskLevel TEXT NOT NULL,
      decision TEXT NOT NULL,
      aiConfidence INTEGER NOT NULL,
      estDurationMonths REAL NOT NULL,
      estCostMillions REAL NOT NULL,
      executiveSummary TEXT,
      targetCompletionDate TEXT NOT NULL,
      manualRiskOverride TEXT,
      sourceDocuments TEXT NOT NULL,
      riskFactors TEXT NOT NULL
    )
  `);

  // Seed table if empty
  const countResult = await db.get("SELECT COUNT(*) as count FROM projects");
  if (countResult && countResult.count === 0) {
    const { INITIAL_PROJECTS } = await import("./src/data.ts");
    for (const project of INITIAL_PROJECTS) {
      await db.run(
        `INSERT INTO projects (
          id, name, company, date, location, category, budget, contingencyPct,
          successRate, riskLevel, decision, aiConfidence, estDurationMonths,
          estCostMillions, executiveSummary, targetCompletionDate, manualRiskOverride,
          sourceDocuments, riskFactors
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          project.id,
          project.name,
          project.company,
          project.date,
          project.location,
          project.category,
          project.budget,
          project.contingencyPct,
          project.successRate,
          project.riskLevel,
          project.decision,
          project.aiConfidence,
          project.estDurationMonths,
          project.estCostMillions,
          project.executiveSummary,
          project.targetCompletionDate,
          project.manualRiskOverride || null,
          JSON.stringify(project.sourceDocuments),
          JSON.stringify(project.riskFactors)
        ]
      );
    }
    console.log("Database seeded with initial projects.");
  }

  // API endpoints
  app.get("/api/projects", async (req, res) => {
    try {
      const rows = await db.all("SELECT * FROM projects");
      const projects = rows.map(row => ({
        ...row,
        sourceDocuments: JSON.parse(row.sourceDocuments),
        riskFactors: JSON.parse(row.riskFactors),
        manualRiskOverride: row.manualRiskOverride || undefined
      }));
      res.json(projects);
    } catch (error) {
      console.error("Failed to fetch projects:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const p = req.body;
      await db.run(
        `INSERT INTO projects (
          id, name, company, date, location, category, budget, contingencyPct,
          successRate, riskLevel, decision, aiConfidence, estDurationMonths,
          estCostMillions, executiveSummary, targetCompletionDate, manualRiskOverride,
          sourceDocuments, riskFactors
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.name,
          p.company,
          p.date,
          p.location,
          p.category,
          p.budget,
          p.contingencyPct,
          p.successRate,
          p.riskLevel,
          p.decision,
          p.aiConfidence,
          p.estDurationMonths,
          p.estCostMillions,
          p.executiveSummary,
          p.targetCompletionDate,
          p.manualRiskOverride || null,
          JSON.stringify(p.sourceDocuments || []),
          JSON.stringify(p.riskFactors || [])
        ]
      );
      res.status(201).json(p);
    } catch (error) {
      console.error("Failed to create project:", error);
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  app.put("/api/projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const p = req.body;
      await db.run(
        `UPDATE projects SET
          name = ?, company = ?, date = ?, location = ?, category = ?, budget = ?,
          contingencyPct = ?, successRate = ?, riskLevel = ?, decision = ?,
          aiConfidence = ?, estDurationMonths = ?, estCostMillions = ?,
          executiveSummary = ?, targetCompletionDate = ?, manualRiskOverride = ?,
          sourceDocuments = ?, riskFactors = ?
        WHERE id = ?`,
        [
          p.name,
          p.company,
          p.date,
          p.location,
          p.category,
          p.budget,
          p.contingencyPct,
          p.successRate,
          p.riskLevel,
          p.decision,
          p.aiConfidence,
          p.estDurationMonths,
          p.estCostMillions,
          p.executiveSummary,
          p.targetCompletionDate,
          p.manualRiskOverride || null,
          JSON.stringify(p.sourceDocuments || []),
          JSON.stringify(p.riskFactors || []),
          id
        ]
      );
      res.json(p);
    } catch (error) {
      console.error("Failed to update project:", error);
      res.status(500).json({ error: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await db.run("DELETE FROM projects WHERE id = ?", [id]);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete project:", error);
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  app.post("/api/analyze-excel", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "Excel file is required" });

      const fiche = readFiche(req.file.buffer);
      const datasetPath = path.join(process.cwd(), "..", "Dataset_Bureau_Etude_Le_Millenaire_3000.xlsx");
      const workbook = XLSX.read(fs.readFileSync(datasetPath), { type: "buffer" });
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[workbook.SheetNames[0]], { defval: "" });
      const matches = rows
        .map(row => ({ row, score: distance(fiche, row) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 25);

      const avg = (key: string, fallback = 0) => {
        if (!matches.length) return fallback;
        return matches.reduce((sum, match) => sum + asNumber(match.row[key], fallback), 0) / matches.length;
      };

      const topMatches = matches.slice(0, 10);
      const goRatio = topMatches.length ? topMatches.filter(match => normalize(match.row["Décision_GO_NO_GO"]) === "go").length / topMatches.length : 0;
      const datasetProbability = avg("Probabilité_Réussite_Projet", 60);
      const datasetScore = avg("Score_Global_Aide_Décision", 70);
      const inputScore = ficheRiskScore(fiche);
      const successRate = Math.round(Math.max(15, Math.min(98, datasetProbability * 0.45 + datasetScore * 0.25 + inputScore * 0.2 + goRatio * 10)));
      const decision = successRate >= 68 && goRatio >= 0.45 ? "GO" : "NO-GO";
      const updatedProject = {
        name: `${fiche["type de mission"] || "Mission"} - ${fiche["secteur"] || "Client"}`,
        company: "Client importé",
        location: String(fiche["ville"] || "Non spécifié"),
        category: String(fiche["catégorie du projet"] || fiche["secteur"] || "Projet"),
        budget: asNumber(fiche["budget initial"], Math.round(avg("Montant_Initial_Estimé_MAD", 0))),
        contingencyPct: Math.max(5, Math.round(avg("Écart_Budget_Pourcentage", 10))),
        successRate,
        riskLevel: riskLevel(successRate),
        decision,
        aiConfidence: Math.min(96, Math.max(65, Math.round(avg("Score_Global_Aide_Décision", 75)))),
        estDurationMonths: asNumber(fiche["durée prévue (mois)"], Math.round(avg("Durée_Prévue_Mois", 12))),
        estCostMillions: Math.round((asNumber(fiche["budget initial"], avg("Montant_Initial_Estimé_MAD", 0)) / 1_000_000) * 100) / 100,
        executiveSummary: `Analyse basée sur ${matches.length} projets similaires du dataset. Score dataset: ${Math.round(datasetScore)}. Score fiche: ${Math.round(inputScore)}. Décision recommandée: ${decision}. Motif dominant: ${matches[0]?.row["Motif_Principal_Décision"] || "Score comparatif"}.`,
        sourceDocuments: [{ id: `doc-${Date.now()}`, name: req.file.originalname, size: `${Math.round(req.file.size / 1024)} KB`, uploadedAt: "Uploaded now" }],
        riskFactors: [
          { name: "Risque financier", value: asNumber(fiche["risque financier"], avg("Risque_Financier", 3)) * 20, type: "risk" },
          { name: "Risque technique", value: asNumber(fiche["risque technique"], avg("Risque_Technique", 3)) * 20, type: "risk" },
          { name: "Risque juridique", value: asNumber(fiche["risque juridique"], avg("Risque_Juridique", 3)) * 20, type: "risk" },
          { name: "Risque opérationnel", value: asNumber(fiche["risque opérationnel"], avg("Risque_Opérationnel", 3)) * 20, type: "risk" },
          { name: "Stabilité client", value: asNumber(fiche["indice stabilité client"], avg("Indice_Stabilité_Client", 70)), type: "mitigating" },
          { name: "Fiabilité documents", value: asNumber(fiche["indice fiabilité documents"], avg("Indice_Fiabilité_Documents", 70)), type: "mitigating" }
        ]
      };

      res.json({ updatedProject, fiche: ficheForForm(fiche), matches: matches.slice(0, 5).map(match => match.row) });
    } catch (error) {
      console.error("Failed to analyze Excel:", error);
      res.status(500).json({ error: "Failed to analyze Excel" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
