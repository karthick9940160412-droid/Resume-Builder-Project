import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

app.get("/api/health", (_req, res) => res.json({ ok: true, aiConfigured: Boolean(client) }));

app.post("/api/generate-summary", async (req, res) => {
  try {
    if (!client) return res.status(503).json({ error: "Add OPENAI_API_KEY to backend/.env and restart the server." });
    const { name, title, skills, experience, education } = req.body;
    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: `Write a concise 3-4 sentence resume summary for this candidate and target role. Use only the facts supplied. Do not invent experience, qualifications, years, or results. Return only the summary.\nName: ${name || ""}\nTarget role: ${title || ""}\nSkills: ${skills || ""}\nExperience: ${experience || ""}\nEducation: ${education || ""}`
    });
    res.json({ text: response.output_text?.trim() || "" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "AI request failed. Check your API key and try again." });
  }
});

app.post("/api/improve-experience", async (req, res) => {
  try {
    if (!client) return res.status(503).json({ error: "Add OPENAI_API_KEY to backend/.env and restart the server." });
    const { role, company, description } = req.body;
    if (!description?.trim()) return res.status(400).json({ error: "Enter an experience description first." });
    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: `Rewrite this work experience as 2-4 concise resume bullet points. Preserve the facts. Never invent metrics, tools, responsibilities, or results. Return plain bullet points only.\nRole: ${role || ""}\nCompany: ${company || ""}\nDescription: ${description}`
    });
    res.json({ text: response.output_text?.trim() || "" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "AI request failed. Check your API key and try again." });
  }
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API running at http://localhost:${port}`));
