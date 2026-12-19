<div align="center">

# CareerOS

**An AI-Powered Adaptive Career Operating System**

*Second brain · Adaptive roadmap · Hinglish & English journal · Honest senior-engineer mentor · Telemetry dashboard*

[**Live Demo → arijitshee1.github.io/careerOS**](https://arijitshee1.github.io/careerOS/)

![HTML/CSS/JS](https://img.shields.io/badge/Stack-ES_Modules_%2B_PWA-6366f1?style=flat-square)
![Live Demo](https://img.shields.io/badge/Demo-GitHub_Pages-10b981?style=flat-square&logo=github)
![Zero Build](https://img.shields.io/badge/Build-Zero_Dependencies-0ea5e9?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-a1a1aa?style=flat-square)

</div>

---

## Overview

**CareerOS** is a minimal, high-craft personal operating system designed for engineering students balancing **college (`7:00 AM – 7:00 PM`)**, **daily academic study (`B.Tech ECE`)**, **gym (`1.5h`)**, and **sleep (`7–8h`)** while working toward **Software Engineer internships & placements** in Java Full Stack, DSA, System Design, and Agentic AI.

Unlike static to-do lists or habit trackers, CareerOS acts like an **adaptive career coach**: write your day naturally in **English or Hinglish**, and it automatically updates your 8-phase roadmap, unlocks dependent topics, splits skipped items into micro-recovery blocks, checks off matching tasks, flags fatigue/distraction drift, and recalculates readiness metrics.

---

## Core Features

- **Command Center Dashboard** — Daily goal, synced task checklist, live **24-hour time allocation** (College, Academic Study, Gym, Sleep, Deep Work, Buffer), persistent **Deep Work Timer** (`25-5` / `50-10` / `90-20`), quick natural-language journal, streak/study/roadmap/readiness KPIs, and Senior Engineer Brief.
- **Complete 8-Phase Adaptive Roadmap (117 Topics)** — Prerequisite-linked DAG covering:
  1. **Programming Foundation** — Computer Fundamentals, Internet, Git, GitHub, Linux Basics, VS Code, IntelliJ IDEA
  2. **Java (Complete)** — Variables through OOP, Collections, Generics, Streams, Multithreading, File Handling, JDBC
  3. **DSA (Java)** — Arrays through Graphs, DP, Backtracking, Sliding Window, Bit Manipulation + LeetCode, CodeStudio, GfG & Company-Wise practice plans
  4. **Database** — SQL, PostgreSQL, Normalization, Joins, Indexing, Transactions, Stored Procedures, Views, Optimization, MongoDB Basics
  5. **Frontend** — HTML, CSS, JavaScript, TypeScript, React, Redux, Tailwind, shadcn/ui, Next.js Basics
  6. **Backend (Spring Ecosystem)** — Spring Boot, MVC, REST APIs, Security, JWT, OAuth, Hibernate, JPA, Redis, Payments, Testing, Swagger, Logging
  7. **System Design & Cloud** — LLD, HLD, SOLID, Design Patterns, Scalability, Caching, Load Balancers, DB Scaling, Rate Limiter, API Gateway, EDA, Microservices, Kafka, RabbitMQ, Docker, Kubernetes, AWS, CI/CD, Case Studies
  8. **Agentic AI Engineering** — OpenAI & Gemini APIs, Prompt Engineering, Function Calling, AI Agents, MCP, LangGraph, LangChain, RAG, Vector DBs, Embeddings, Memory, Multi-Agent Systems, AI-Integrated Java (Spring AI)
- **One-Click Roadmap Scenarios** — Simulate *Exam Week*, *3-Day Skip Recovery*, and *Fast-Track Early Week* to preview intelligent rescheduling with a full **AI Adjustment Audit Log**.
- **AI Adaptive Journal (English + Hinglish)** — Free-form daily logging for *today, yesterday, or any past date*. Generates a Git-diff **Proposed Roadmap Patch**, **auto-checks** Gym, Journal, DSA & matching topic tasks, unlocks downstream prerequisites, and persists locally across reloads.
- **AI Senior Engineer Mentor** — Direct, zero-fluff daily readout (strengths, blind spots, active warnings, top 3 priorities, daily challenge) plus context-aware Q&A chat.
- **Adaptive 24-Hour Routine Engine** — Realistic schedules across **6 modes** (`Weekday`, `Weekend`, `Exam Week`, `Vacation`, `Low Energy`, `High Energy`) with configurable **College**, **Academic Study**, **Gym**, and **Sleep** constraints and a Cognitive Load Guard.
- **Analytics & Career Telemetry** — `Daily` / `Weekly` / `Monthly` / `Yearly` metrics, radial gauges (*Projected Job*, *Internship*, *Placement Readiness*, *Burnout Risk*), study & DSA trend charts, 8-phase bar chart, donut mix, 160-day heatmap, and minimal engineering achievements.
- **Project Portfolio & Interview War Room** — Full CRUD project tracker plus Resume, LinkedIn, Portfolio, Contests, Mock Interviews, HR/STAR, Core CS checklist, and company-specific prep tracker.
- **Notes, Resources & Calendar** — Markdown notes with single-pass code syntax highlighting, folders, tags, live edit/preview, filterable resource hub, and interactive calendar with toggleable exam days.
- **Productivity UX** — Dark & Light themes, **`Ctrl+K` AI Search & Command Palette**, quiet smart reminders, keyboard shortcuts, and offline-first PWA install support.

---

## Journal Example (English or Hinglish)

```text
Aaj maine Git aur Linux Basics complete kiya.
3 DSA sawal solve kiye. SQL skip ho gaya.
Gym gaya. 1 ghanta YouTube dekha. Thoda thak gaya hu.
Kal Java Variables aur OOP padhna hai.
```

CareerOS automatically extracts:
- **Language:** `Hinglish`
- **Completed:** `Git`, `Linux Basics` → marked completed on Roadmap + unlocks `GitHub`
- **Skipped:** `SQL` → converted into a 20-min recovery micro-block (never naively delays the whole roadmap)
- **Telemetry:** `3 DSA Qs`, `Gym ✓` (auto-checks Gym task!), `YouTube: 60m`, `Energy: low` (activates Fatigue Guard)
- **Tomorrow:** `Variables`, `OOP` → scheduled & prerequisite-checked

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+K` / `Cmd+K` | Open AI Search & Command Palette |
| `T` | Start / Pause Deep Work Timer |
| `Shift+J` | Jump to Adaptive Journal |
| `G` then `D` / `R` / `J` / `M` / `U` | Dashboard / Roadmap / Journal / Mentor / Routine |
| `G` then `A` / `P` / `I` / `N` / `C` / `S` | Analytics / Projects / Interviews / Notes / Calendar / Settings |
| `Esc` | Close active modal, drawer, or command palette |

---

## Run Locally

Requires only Python 3 (zero `npm install` or build step):

```bash
git clone https://github.com/arijitshee1/careerOS.git
cd careerOS
python server.py
```

Open **`http://127.0.0.1:4173`**.

> All personal data (journals, roadmap progress, tasks, notes, projects, and any optional Gemini/OpenAI API key you add in Settings) is stored **100% locally in your browser** (`localStorage`). Use **Settings → Export JSON Backup** to back up or migrate data.

---

## Project Structure

```text
careeros/
├── index.html              # App shell & PWA entry
├── manifest.webmanifest    # Installable PWA manifest
├── sw.js                   # Network-first offline service worker
├── server.py               # Lightweight zero-dependency local server
├── css/                    # Design tokens (dark/light), layout, components
├── js/
│   ├── app.js              # Router, shortcuts, global Deep Work timer
│   ├── data/               # 8-phase 117-topic roadmap & clean Day-0 state
│   ├── engine/             # Adaptive Hinglish/English NLP, routine, mentor, analytics, store
│   ├── ui/                 # SVG charts, heatmap, icons, Markdown highlighter, Ctrl+K
│   └── views/              # All 11 interactive application screens
└── architecture/           # Production Spring Boot 3 + Spring AI + PostgreSQL + Redis blueprint
```

## Production Architecture Blueprint

See [`architecture/`](./architecture/README.md) for the enterprise migration starter matching the full target stack: **Next.js + Spring Boot 3 + Spring Security (JWT) + Spring AI + PostgreSQL (`pgvector`) + Redis + Qdrant + Prometheus + Grafana + Docker Compose**.

---

## License

MIT — built to learn, track honestly, and ship consistently.
