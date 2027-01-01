<p align="center"><img src="public/logo-readme.png" alt="Alumnx AI Labs" width="360"></p>

<h1 align="center">Alumnx AI Labs Assistant</h1>

<p align="center">Ask about Alumnx, upload a resume, find matching jobs and track usage.</p>

<p align="center">
  <a href="https://alumnx-agent-two.vercel.app"><b>Live app</b></a> ·
  <a href="https://www.loom.com/share/47ac6e89e194495aa16dd94ce1b781c6"><b>Demo video</b></a> ·
  <a href="docs/Alumnx_Project_Report.pdf"><b>Project report</b></a>
</p>

---

## Features

| Area | What it does |
|---|---|
| Chat | Answers from the Knowledge Base, says when it does not know, keeps history per browser |
| Resume | Reads PDF or DOCX, searches Alumnx Jobs, ranks matches with missing skills |
| Feedback | Happy / Neutral / Not happy, with AI sentiment when none is given |
| Dashboard | Password protected: question types, tokens, cost, PDF and CSV export |

## Tech stack

Next.js · React · Gemini 3.1 Flash-Lite · Alumnx Jobs MCP · Supabase · Vercel

## Architecture
```mermaid
flowchart TD
  U[Chat UI] --> C[/api/chat/]
  U --> R[/api/resume/]
  C --> G[gemini-3.1-flash-lite]
  G --> K[Knowledge Base search]
  G --> J[Alumnx Jobs MCP]
  R --> G
  R --> J
  C --> DB[(Supabase)]
  R --> DB
  DB --> D[Dashboard]
```

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env.local` and set `GEMINI_FDE_TALENT_HUNT_KEY`, `ALUMNX_MCP_URL`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `ADMIN_PASSWORD`.
3. In the Supabase SQL editor, run:
```sql
create table messages (
  id uuid primary key default gen_random_uuid(), user_id uuid not null, conversation_id uuid not null,
  role text not null, text text not null, input_tokens int default 0, output_tokens int default 0,
  cost numeric default 0, stages jsonb, category text, feedback text, feedback_source text,
  created_at timestamptz default now());
create index on messages (user_id, conversation_id, created_at);
alter table messages enable row level security;
```
4. `npm run embed` (only after changing `data/knowledge.txt`)
5. `npm run dev`. Dashboard: `/dashboard`, user `admin`.

## Design choices
- **Model:** Flash-Lite for every step, to keep cost low.
- **Retrieval:** the Knowledge Base is split by section and embedded with `gemini-embedding-2`. The top 6 sections are used (raised from 4 after testing missed program fees).
- **Vector store:** the design proposed pgvector. The index is small, so it is a JSON file searched in memory.
- **Safety:** keys stay on the server, phone numbers and emails are removed from resume text, resume files are not stored, and `post_job` is never called.

## Limitations
- History is tied to a browser cookie; there is no user login.
- No per-user rate limit.
- Embedding tokens are not counted in costs.
- Scanned (image) resumes are not supported.