/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

// Load environment variables from .env and override with .env.local if present
dotenv.config();
dotenv.config({ path: '.env.local', override: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3001;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Initialize the Google GenAI SDK if the API key is present and configured
let ai: GoogleGenAI | null = null;
if (GEMINI_API_KEY && GEMINI_API_KEY !== 'MY_GEMINI_API_KEY') {
  ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  console.log('✅ Google GenAI SDK initialized successfully with server-side API key.');
} else {
  console.warn('⚠️ GEMINI_API_KEY is not configured or holds the default value. Server-side Gemini proxy features will be unavailable.');
}

// Serve static assets from dist
app.use(express.static(path.join(__dirname, 'dist')));

// Secure server-side Gemini API proxy endpoint
app.post('/api/generate', async (req: express.Request, res: express.Response) => {
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API service is not configured on this server. Please ensure GEMINI_API_KEY is defined in the environment or .env.local file.'
    });
  }

  const { model, contents, config } = req.body;

  if (!contents) {
    return res.status(400).json({ error: 'Missing required field: contents' });
  }

  try {
    const selectedModel = model || 'gemini-2.5-flash';
    console.log(`🤖 Processing Gemini generation request (${selectedModel}) server-side...`);

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents,
      config
    });

    return res.json(response);
  } catch (error: any) {
    console.error('❌ Error executing Gemini API call:', error);
    return res.status(500).json({
      error: 'Failed to generate content from Gemini API',
      details: error.message || String(error)
    });
  }
});

// Catch-all route to serve index.html for Single-Page Application (SPA) routing support
app.get('*', (req: express.Request, res: express.Response) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Production server is running on port ${PORT}`);
  console.log(`📂 Serving static assets from ${path.join(__dirname, 'dist')}`);
});
