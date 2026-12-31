# Alumnx AI Labs Assistant

A chat agent that answers questions from the Alumnx Knowledge Base, matches resumes to jobs on Alumnx Jobs, and shows usage on an admin dashboard.

## Features
- Knowledge Base answers, with a clear reply when the information is not there
- Saved chats per browser, with follow-up questions
- PDF/DOCX resume upload, job search, re-ranking with fit score and missing skills
- Happy / Neutral / Not happy feedback, with AI sentiment when none is given
- Token and cost tracking by stage, query and conversation
- Password-protected dashboard with PDF and CSV export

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