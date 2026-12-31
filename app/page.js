'use client';
import { useEffect, useRef, useState } from 'react';
import PdfView from './PdfView.js';

const CHIPS = ['What programs do you offer?', 'Who is the founder?', 'When is the next cohort?', 'Share success stories'];
const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const links = (s) => s.split(/(https?:\/\/[^\s)]+)/g).map((p, i) => (i % 2 ? <a key={i} href={p} target="_blank" rel="noreferrer">View job ↗</a> : p));
const bold = (s) => s.split(/\*\*(.+?)\*\*/g).map((p, i) => (i % 2 ? <b key={i}>{p}</b> : <span key={i}>{links(p)}</span>));

function Rich({ text }) {
  return text.split('\n').map((line, i) => {
    const item = line.match(/^\s*([-*•]|\d+\.)\s+(.*)/);
    if (item) return (
      <div key={i} style={{ display: 'flex', gap: 8, margin: '6px 0' }}>
        <span style={{ color: '#4527a0', fontWeight: 700 }}>{/\d/.test(item[1]) ? item[1] : '•'}</span>
        <span>{bold(item[2])}</span>
      </div>
    );
    return line.trim() ? <div key={i}>{bold(line.replace(/^#+\s*/, ''))}</div> : <div key={i} style={{ height: 6 }} />;
  });
}

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef(null);

  const [rows, setRows] = useState([]);
  const [chat, setChat] = useState('');
  const toMessage = (r) => ({ id: r.role === 'agent' ? r.id : undefined, role: r.role, text: r.text, feedback: r.feedback_source === 'Human Provided' ? r.feedback : null,
    usage: r.role === 'agent' ? { input: r.input_tokens, output: r.output_tokens, cost: Number(r.cost) } : undefined,
    time: new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
  function open(id, list = rows) {
    setChat(id || crypto.randomUUID());
    setMessages(list.filter((r) => r.conversation_id === id).map(toMessage));
  }
  useEffect(() => {
    fetch('/api/history').then((r) => r.json()).then(({ rows }) => { setRows(rows); open(rows.at(-1)?.conversation_id, rows); }).catch(() => open());
  }, []);
  async function rate(i, feedback) {
    const res = await fetch('/api/feedback', { method: 'POST', body: JSON.stringify({ id: messages[i].id, feedback }) });
    if (res.ok) setMessages((list) => list.map((m, j) => (j === i ? { ...m, feedback } : m)));
  }
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [messages, busy]);

  function save(list) {
    setMessages(list);
  }

  async function send(value) {
    if (!value.trim() || busy) return;
    const list = [...messages, { role: 'user', text: value.trim(), time: now() }];
    save(list);
    setText('');
    setBusy(true);
    let data = { reply: 'Network error. Please try again.' };
    try {
      data = await (await fetch('/api/chat', { method: 'POST', body: JSON.stringify({ messages: list, conversationId: chat }) })).json();
    } catch {}
    save([...list, { id: data.id, role: 'agent', text: data.reply, usage: data.usage, time: now() }]);
    setBusy(false);
  }

  async function upload(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file || busy) return;
    const list = [...messages, { role: 'user', text: `Resume: ${file.name}`, url: URL.createObjectURL(file), name: file.name, time: now() }];
    save(list);
    setBusy(true);
    let data = { reply: 'Upload failed. Please try again.' };
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('conversationId', chat);
      data = await (await fetch('/api/resume', { method: 'POST', body })).json();
    } catch {}
    save([...list, { id: data.id, role: 'agent', text: data.reply, usage: data.usage, time: now() }]);
    setBusy(false);
  }

  const [width, setWidth] = useState(250);
  const [shown, setShown] = useState(true);
  useEffect(() => { if (window.innerWidth < 700) setShown(false); }, []);
  const drag = (e) => e.buttons === 1 && setWidth(Math.min(420, Math.max(180, e.clientX)));
  const [preview, setPreview] = useState(null);
  const [panel, setPanel] = useState(520);
  const [wide, setWide] = useState(false);
  const [dragging, setDragging] = useState(false);
  const total = messages.reduce((s, m) => s + (m.usage?.cost || 0), 0);
  const chats = [...new Map(rows.filter((r) => r.role === 'user').map((r) => [r.conversation_id, r.text])).entries()].reverse();
  const fresh = () => fetch('/api/history').then((r) => r.json()).then((d) => { setRows(d.rows); open(undefined, d.rows); });
  const reload = (id) => fetch('/api/history').then((r) => r.json()).then((d) => { setRows(d.rows); open(id, d.rows); });
  return (
    <div className="app">
      {shown && <div className="shade" onClick={() => setShown(false)} />}
      {shown && <aside className="side" style={{ width }}>
        <button className="head" onClick={() => setShown(false)} title="Close sidebar" aria-label="Close sidebar"><img src="/logo.png" alt="Alumnx AI Labs" /></button>
        <button className="item on" onClick={() => { fresh(); if (window.innerWidth < 700) setShown(false); }} disabled={busy}>New chat</button>
        
        <div className="meta" style={{ padding: '0 8px' }}>Recent chats</div>
        {chats.map(([id, t]) => <button key={id} className={id === chat ? 'item on' : 'item'} onClick={() => { reload(id); if (window.innerWidth < 700) setShown(false); }} disabled={busy}>{t}</button>)}
        <a className="item dashlink" href="/dashboard">Dashboard</a>
      </aside>}
      {shown && <div className="grip" title="Drag to resize" onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={drag} />}
      <main className="main">
        <div className="top">
          <span className="brand">{!shown && <button onClick={() => setShown(true)} aria-label="Open sidebar">☰</button>}<img className="mark" src="/mark.png" alt="Alumnx" /><b>Assistant</b> · {busy ? 'typing…' : 'online'} · ${total.toFixed(5)}</span>
          <button className="pill" onClick={fresh} disabled={busy}>New</button>
        </div>
        <div className="feed">
          {!messages.length && <div className="hero"><h2>What would you like to know about Alumnx?</h2><p className="meta">Ask about Alumnx, or attach your resume to find jobs.</p></div>}
          {messages.map((m, i) => {
            const fit = m.role === 'agent' && m.text.match(/\((\d+)% fit\)/)?.[1];
            return (
              <div key={i} className={m.role === 'user' ? 'msg me' : 'msg'} style={{ cursor: m.text.startsWith('Resume') ? 'pointer' : 'auto' }}
                onClick={() => { if (m.role === 'user' && m.text.startsWith('Resume')) m.url ? setPreview(m) : alert('This file is no longer available after a refresh. Attach it again to preview it.'); }}>
                {fit && <div className="fit">Best match: {fit}% fit</div>}
                <Rich text={m.text} />
                {m.url && <button className="file" onClick={() => setPreview(m)}>Open file</button>}
                {m.id && <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  {['Happy', 'Neutral', 'Not happy'].map((f, k) => <button key={f} className={m.feedback === f ? 'pill on' : 'pill'} onClick={() => rate(i, f)} aria-pressed={m.feedback === f} title={f}>{f}</button>)}
                </div>}
                <div className="meta">{m.usage && `${m.usage.input} in · ${m.usage.output} out · $${m.usage.cost.toFixed(5)} · `}{m.time}</div>
              </div>
            );
          })}
          {busy && <div className="msg">•••</div>}
          <div ref={end} />
        </div>
        <div className="bar">
          <div className="chips" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
            {CHIPS.map((c) => <button key={c} className="pill" onClick={() => send(c)} disabled={busy}>{c}</button>)}
          </div>
          <form className="box" onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <label className="clip" title="Attach resume (PDF or DOCX, under 4 MB)" aria-label="Attach resume">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 11l-9 9a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8" /></svg>
              <input type="file" accept=".pdf,.docx" onChange={upload} disabled={busy} hidden /></label>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your question" aria-label="Message" />
            <button className="send" disabled={busy} aria-label="Send">Send</button>
          </form>
        </div>
      </main>
      {preview && !wide && <div className="grip" title="Drag to resize" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDragging(true); }}
        onPointerMove={(e) => e.buttons === 1 && setPanel(Math.min(window.innerWidth - 320, Math.max(280, window.innerWidth - e.clientX)))} onLostPointerCapture={() => setDragging(false)} />}
      {preview && <section className={wide ? 'preview wide' : 'preview'} style={{ width: panel }}>
        <header><b>{preview.name}</b><span style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          <a className="btn" href={preview.url} download={preview.name}>Download</a>
          <button onClick={() => setWide(!wide)}>{wide ? 'Shrink' : 'Expand'}</button>
          <button onClick={() => { setPreview(null); setWide(false); }}>Close</button></span></header>
        {/\.pdf$/i.test(preview.name) ? <PdfView key={preview.url} url={preview.url} /> : <p style={{ padding: 12 }}>Word files cannot be previewed here. <a href={preview.url} download={preview.name}>Download the file</a></p>}
      </section>}
    </div>
  );
}
