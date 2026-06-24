// server.ts
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
dotenv.config();
dotenv.config({ path: ".env.local", override: true });
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
app.use(express.json());
var PORT = process.env.PORT || 3001;
var GEMINI_API_KEY = process.env.GEMINI_API_KEY;
var ai = null;
if (GEMINI_API_KEY && GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
  ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  console.log("\u2705 Google GenAI SDK initialized successfully with server-side API key.");
} else {
  console.warn("\u26A0\uFE0F GEMINI_API_KEY is not configured or holds the default value. Server-side Gemini proxy features will be unavailable.");
}
app.use(express.static(path.join(__dirname, "dist")));
app.post("/api/generate", async (req, res) => {
  if (!ai) {
    return res.status(503).json({
      error: "Gemini API service is not configured on this server. Please ensure GEMINI_API_KEY is defined in the environment or .env.local file."
    });
  }
  const { model, contents, config } = req.body;
  if (!contents) {
    return res.status(400).json({ error: "Missing required field: contents" });
  }
  try {
    const selectedModel = model || "gemini-2.5-flash";
    console.log(`\u{1F916} Processing Gemini generation request (${selectedModel}) server-side...`);
    const response = await ai.models.generateContent({
      model: selectedModel,
      contents,
      config
    });
    return res.json(response);
  } catch (error) {
    console.error("\u274C Error executing Gemini API call:", error);
    return res.status(500).json({
      error: "Failed to generate content from Gemini API",
      details: error.message || String(error)
    });
  }
});
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});
app.listen(PORT, () => {
  console.log(`\u{1F680} Production server is running on port ${PORT}`);
  console.log(`\u{1F4C2} Serving static assets from ${path.join(__dirname, "dist")}`);
});
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
