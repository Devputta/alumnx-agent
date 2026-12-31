import { db } from '../../../lib/db.js';
export const dynamic = 'force-dynamic';

const HEAD = ['No', 'Date (IST)', 'Time (IST)', 'Conversation', 'Question', 'Answer', 'Question type', 'Sentiment', 'Feedback source', 'Input tokens', 'Output tokens', 'Total tokens', 'Cost (USD)'];
// Quote every cell and stop spreadsheet formulas from running
const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
const flat = (v) => String(v || '').replace(/\*\*/g, '').replace(/^\s*\*\s+/gm, '- ').replace(/\s*\n+\s*/g, ' | ');

export async function GET() {
  const { data, error } = await db().from('messages').select('*').order('created_at').limit(5000);
  if (error) return new Response('Export failed', { status: 500 });
  const chats = new Map();
  const asked = new Map();
  const rows = [];
  for (const r of data) {
    if (r.role === 'user') { asked.set(r.conversation_id, r.text); continue; }
    if (!chats.has(r.conversation_id)) chats.set(r.conversation_id, `Chat ${chats.size + 1}`);
    const when = new Date(r.created_at);
    rows.push([rows.length + 1, when.toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' }), when.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' }),
      chats.get(r.conversation_id), asked.get(r.conversation_id), flat(r.text), r.category, r.feedback, r.feedback_source,
      r.input_tokens, r.output_tokens, r.input_tokens + r.output_tokens, Number(r.cost).toFixed(6)]);
  }
  const csv = [HEAD, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
  return new Response('\ufeff' + csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="alumnx-analytics.csv"' } });
}
