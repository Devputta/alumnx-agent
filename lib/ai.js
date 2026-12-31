import { GoogleGenAI } from '@google/genai';
export const MODEL = 'gemini-3.1-flash-lite';
export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_FDE_TALENT_HUNT_KEY,
  httpOptions: { baseUrl: 'https://fde-talent-hunt-geminikeys.onrender.com' },
});
export async function embed(text) {
  const r = await ai.models.embedContent({ model: 'gemini-embedding-2', contents: text, config: { outputDimensionality: 768 } });
  return r.embeddings[0].values;
}
