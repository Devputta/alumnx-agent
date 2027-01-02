<p align="center"><img src="public/logo-readme.png" alt="Alumnx AI Labs" width="340"></p>

<h1 align="center">Alumnx AI Labs Assistant</h1>
<p align="center"><a href="https://alumnx-agent-two.vercel.app"><b>Live app</b></a> · <a href="https://www.loom.com/share/47ac6e89e194495aa16dd94ce1b781c6"><b>Demo video</b></a></p> . <a href="docs/Alumnx_Project_Report.pdf"><b>Project report</b></a></p>

## Table of Contents
- [What it does](#what-it-does)
- [Stack](#stack)
- [Preview](#preview)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Setup](#setup)
- [Design choices and limits](#design-choices-and-limits)
- [Testing](#testing)
- [Status](#status)
- [AI use](#ai-use)

## What it does
Alumnx users need quick answers about programs and help finding jobs.

> **One chat** answers from the Knowledge Base and matches your resume to jobs on Alumnx Jobs.
> **One dashboard** shows what people ask, how they feel and what it costs.

| Area | Details |
|---|---|
| Chat | Knowledge Base answers, follow-ups, saved history per browser |
| Resume | PDF or DOCX, fit score, reason and missing skills |
| Feedback | Happy / Neutral / Not happy, plus AI sentiment |
| Dashboard | Question types, tokens, cost, PDF and CSV export |

## Stack
- **Next.js and React** for the chat, server routes and dashboard
- **Gemini 3.1 Flash-Lite** for answers, resume analysis, ranking and sentiment
- **gemini-embedding-2** for Knowledge Base search
- **Alumnx Jobs MCP** for job search
- **Supabase** for chats, feedback and costs
- **Vercel** for hosting

## Preview
| Chat on a phone | Dashboard on a phone |
|---|---|
| <img src="assets/mobile-chat.jpg" width="300" alt="Chat"> | <img src="assets/mobile-dashboard.jpg" width="300" alt="Dashboard"> |

## How it works
```mermaid
flowchart LR
  U[Chat UI] --> S[Next.js server]
  S --> G[Gemini]
  G --> K[Knowledge Base]
  G --> J[Alumnx Jobs MCP]
  S --> DB[(Supabase)]
  DB --> D[Dashboard]
```

```mermaid
flowchart LR
  A[PDF or DOCX] --> B[Extract text and mask contacts] --> C[Read profile] --> E[Search jobs] --> F[Rank and explain]
```

## Project structure
```text
app/
  api/chat, api/resume, api/history, api/feedback
  dashboard/        dashboard and exports
  page.js           chat screen
lib/                Gemini, database, jobs and logging
data/               Knowledge Base and search index
scripts/embed.mjs   builds the index
proxy.js            dashboard password
```

## Setup
1. `npm install`
2. Create `.env.local` with `GEMINI_FDE_TALENT_HUNT_KEY`, `ALUMNX_MCP_URL`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `ADMIN_PASSWORD`.
3. Create the table in the Supabase SQL editor:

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
5. `npm run dev`. The dashboard is at `/dashboard`.

## Design choices and limits
- The top **6** Knowledge Base sections are used; 4 missed program fees in one test.
- The approved design proposed pgvector. The data is small, so a JSON index in memory is used.
- Job scores are capped at 90, or 60 when requirements are marked not stated.
- Phone numbers and emails are masked, resume files are not stored and `post_job` is never called.
- No user login or per-user rate limit. Embedding tokens are not counted. Scanned resumes are not supported.

## Testing
Manual tests on the live app:

| Test | Result |
|---|---|
| iPhone: resume upload and cohort question | Worked |
| Android: success stories and dashboard | Worked |
| Laptop: chat, resume, feedback, dashboard login, exports | Worked |

## Status
- [x] Knowledge Base chat, resume matching and dashboard
- [x] Deployed on Vercel
- [x] [Project report](docs/Alumnx_Project_Report.pdf)

**Not mentioned in the participant guide, so not built:**
- User login and rate limits
- pgvector search (a simple index is used instead)
- Measured answer-accuracy test set
