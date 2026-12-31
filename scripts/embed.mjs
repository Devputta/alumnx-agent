import fs from 'node:fs';
import { embed } from '../lib/ai.js';

const chunks = [];
let cur = '';
for (const part of fs.readFileSync('data/knowledge.txt', 'utf8').split(/\r?\n\s*\r?\n/)) {
  if (cur && cur.length + part.length > 1400) { chunks.push(cur); cur = ''; }
  cur += part.trim() + '\n';
}
if (cur.trim()) chunks.push(cur);
if (!chunks.length) throw new Error('data/knowledge.txt is empty');

const index = [];
for (const text of chunks) {
  index.push({ text, vector: await embed(text) });
  console.log(`Embedded ${index.length}/${chunks.length}`);
  await new Promise((r) => setTimeout(r, 2500)); // stay under 30 requests a minute
}
fs.writeFileSync('data/index.json', JSON.stringify(index));
