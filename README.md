# VIRALORA AI

Viralora AI is a professional AI-powered short-form video creation SaaS. It turns a creative brief into ideas, scripts, storyboards, generated media, voiceovers, captions, and export-ready 9:16 videos.

> **Current status: Phase 3 — Ideas and scripts complete.** Workspace members can generate and manage project ideas, create immutable script versions, edit/revise scripts, and approve a production-ready version. The safe default provider is a deterministic mock; an optional server-only OpenAI-compatible provider is available through environment configuration. Video, voice, image, publishing, social, trend, and billing modules are not implemented.

## Repository layout

```text
viralora/
├── backend/           # Django + DRF API (config/, apps/core, requirements/)
├── frontend/          # Next.js (App Router, TypeScript, Tailwind CSS)
├── docs/              # Architecture and operating documentation
├── .env.example       # Environment template (copy to .env)
└── docker-compose.yml # Development services
```

## Quick start (Windows PowerShell)

Requires Docker Desktop (WSL 2 backend) running.

```powershell
cd "C:\Users\CONFORT TECH\Desktop\viralora"
Copy-Item .env.example .env
# Edit .env: replace every "change-me" (DJANGO_SECRET_KEY, POSTGRES_PASSWORD)
docker compose up --build
```

| URL | Purpose |
|---|---|
| http://localhost:3000 | Frontend landing page (shows backend status) |
| http://localhost:3000/login | Sign in |
| http://localhost:3000/register | Create an account |
| http://localhost:3000/dashboard | Protected dashboard |
| http://localhost:8000/api/v1/health/ | API, PostgreSQL and Redis health |
| http://localhost:3000/api/health | Frontend liveness |

Stop with `docker compose down` (add `-v` to also delete the database volume).

Celery worker and beat are configured but not started by default:

```powershell
docker compose --profile workers up -d celery_worker celery_beat
```

See [docs/DEVELOPMENT_SETUP.md](docs/DEVELOPMENT_SETUP.md) for tests and more commands.

## Phase Status & Reports

- **Phase 1A Status:** Complete — See [`PHASE_1A_COMPLETION_REPORT.md`](PHASE_1A_COMPLETION_REPORT.md)
- **Phase 1B Status:** Complete — See [`docs/PHASE_1B_COMPLETION_REPORT.md`](docs/PHASE_1B_COMPLETION_REPORT.md)
- **Phase 1C Status:** Complete — See [`docs/PHASE_1C_IMPLEMENTATION_REPORT.md`](docs/PHASE_1C_IMPLEMENTATION_REPORT.md)
- **Phase 2 Status:** Complete — See [`docs/PHASE_2_IMPLEMENTATION_REPORT.md`](docs/PHASE_2_IMPLEMENTATION_REPORT.md)
- **Phase 3 Status:** Complete — See [`docs/PHASE_3_IMPLEMENTATION_REPORT.md`](docs/PHASE_3_IMPLEMENTATION_REPORT.md)

## Documentation

- Setup: `docs/DEVELOPMENT_SETUP.md`
- Architecture: `docs/ARCHITECTURE.md`
- Database: `docs/DATABASE.md`
- API: `docs/API.md`
- Roadmap: `docs/ROADMAP.md`
- Decisions: `docs/DECISIONS.md`
- Progress: `docs/PROGRESS.md`
- AI providers: `docs/AI_PROVIDERS.md`
- Video pipeline: `docs/VIDEO_PIPELINE.md`
- Security: `docs/SECURITY.md`
- Roadmap: `docs/ROADMAP.md`
- Progress: `docs/PROGRESS.md`
- Decisions: `docs/DECISIONS.md`
