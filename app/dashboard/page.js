import { db } from '../../lib/db.js';
import PdfButton from './PdfButton.js';
export const dynamic = 'force-dynamic';

const sum = (list, key) => list.reduce((s, r) => s + Number(r[key] || 0), 0);
const group = (list, key) => list.reduce((m, r) => { const k = r[key] || 'Pending'; (m[k] ||= []).push(r); return m; }, {});
const COLORS = { Happy: '#2f7d4f', Neutral: '#c9952b', 'Not happy': '#b3432f', Pending: '#a8a59c' };

function Bars({ title, rows }) {
  const total = rows.reduce((s, [, n]) => s + n, 0) || 1;
  return (<div className="card"><b>{title}</b>{!rows.length && <div className="meta">No data yet</div>}
    {[...rows].sort((x, y) => y[1] - x[1]).map(([k, n]) => (<div key={k}><div className="line"><span>{k}</span><span>{n} ({Math.round((n * 100) / total)}%)</span></div>
      <div className="track"><i style={{ width: `${(n * 100) / total}%`, background: COLORS[k] || '#3b2a8c' }} /></div></div>))}</div>);
}
function Donut({ rows }) {
  const total = rows.reduce((s, [, n]) => s + n, 0);
  let at = 0;
  const parts = rows.map(([k, n]) => `${COLORS[k]} ${at}% ${(at += (n * 100) / total)}%`).join(',');
  return (<div className="card"><b>Sentiment</b><div className="donut" style={{ background: total ? `conic-gradient(${parts})` : '#eeece5' }}><span>{total}</span></div>
    {rows.map(([k, n]) => <div className="line" key={k}><span style={{ color: COLORS[k] }}>● {k}</span><span>{Math.round((n * 100) / total)}%</span></div>)}</div>);
}
function Columns({ title, values, format }) {
  const max = Math.max(...values, 0) || 1;
  return (<div className="card"><b>{title}</b><div className="cols">{values.map((v, i) => <i key={i} title={format(v)} style={{ height: `${(v * 100) / max}%` }} />)}</div>
    <div className="meta">Last {values.length} queries, oldest first. Highest: {format(Math.max(...values, 0))}</div></div>);
}
function Table({ head, rows }) {
  return (<div className="card"><table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>);
}

export default async function Dashboard() {
  const { data, error } = await db().from('messages').select('*').order('created_at', { ascending: false }).limit(1000);
  const all = data || [];
  const agent = all.filter((r) => r.role === 'agent');
  const count = (key) => Object.entries(group(agent, key)).map(([k, v]) => [k, v.length]);
  const stages = {};
  for (const s of agent.flatMap((r) => r.stages || [])) stages[s.stage] = (stages[s.stage] || 0) + s.input + s.output;
  const chats = Object.entries(group(agent, 'conversation_id'));
  const question = (r) => all.find((q) => q.role === 'user' && q.conversation_id === r.conversation_id && q.created_at <= r.created_at)?.text.slice(0, 60);
  return (
    <main className="dash">
      <div className="toolbar"><a className="back" href="/">← Back to chat</a><PdfButton /></div>
      <img src="/logo.png" alt="Alumnx AI Labs" style={{ display: 'block', height: 48, margin: '24px auto 8px', mixBlendMode: 'multiply' }} />
      <h2 style={{ textAlign: 'center' }}>How the assistant is doing</h2>
      <p className="meta" style={{ textAlign: 'center' }}>Report generated {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
      {error && <div className="card" style={{ borderColor: '#ff6b6b' }}>Database error: {error.message}</div>}
      <div className="stats">
        {[['Conversations', chats.length], ['Queries', agent.length], ['Tokens', sum(agent, 'input_tokens') + sum(agent, 'output_tokens')], ['Estimated cost', '$' + sum(agent, 'cost').toFixed(5)]].map(([k, v]) => <div key={k}>{k}<b className="num">{v}</b></div>)}
      </div>
      <div className="grid">
        <Bars title="Question types" rows={count('category')} />
        <Donut rows={count('feedback')} />
        <Bars title="Feedback source" rows={count('feedback_source')} />
        <Bars title="Tokens by stage" rows={Object.entries(stages)} />
      </div>
      <div className="grid">
        <Columns title="Tokens per query" values={agent.slice(0, 20).reverse().map((r) => r.input_tokens + r.output_tokens)} format={(v) => `${v} tokens`} />
        <Columns title="Cost per query" values={agent.slice(0, 20).reverse().map((r) => Number(r.cost))} format={(v) => `$${v.toFixed(5)}`} />
      </div>
      <Table head={['Conversation', 'Queries', 'In', 'Out', 'Cost']} rows={chats.map(([id, v]) => [id.slice(0, 8), v.length, sum(v, 'input_tokens'), sum(v, 'output_tokens'), '$' + sum(v, 'cost').toFixed(5)])} />
      <Table head={['Question', 'Feedback', 'Source', 'In / out', 'Cost']} rows={agent.slice(0, 20).map((r) => [question(r), r.feedback, r.feedback_source, `${r.input_tokens} / ${r.output_tokens}`, '$' + Number(r.cost).toFixed(5)])} />
    </main>
  );
}
