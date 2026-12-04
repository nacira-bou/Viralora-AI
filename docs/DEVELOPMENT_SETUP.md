# Windows 10/11 Development Setup

## Prerequisites

Install the following before project initialization:

1. 64-bit Windows 10 or 11
2. Visual Studio Code
3. Git for Windows
4. Node.js LTS
5. Python 3.12 or 3.13 (recommended for Django ecosystem compatibility)
6. Docker Desktop with WSL 2 backend

As of Phase 1A, Docker, Node.js and a host Python are installed on the development machine. The backend runs inside Docker on Python 3.12 (ADR-015/ADR-016), so the host Python version does not matter; a host Python or venv is optional.

## Install missing tools

Open PowerShell as Administrator when running installers that require it.

```powershell
winget install --id Git.Git -e
winget install --id OpenJS.NodeJS.LTS -e
winget install --id Docker.DockerDesktop -e
```

Optional VS Code Git credentials can be configured after Git is installed:

```powershell
git --version
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

Close and reopen VS Code and PowerShell after installation so `PATH` is refreshed.

## Verify tools

```powershell
cd "C:\Users\CONFORT TECH\Desktop\viralora"
git --version
node --version
npm --version
docker --version
docker compose version
python --version
code --version
```

Expected: every command prints a version. Git, Node, and Docker must be available. If Docker reports daemon issues, start Docker Desktop and enable the WSL 2 backend.

## VS Code setup

Open the repository:

```powershell
cd "C:\Users\CONFORT TECH\Desktop\viralora"
code .
```

Recommended extensions:

- Python
- Pylance
- ESLint
- Prettier
- Docker
- Tailwind CSS IntelliSense
- Django (optional)

## Run the development environment (Phase 1A)

Start Docker Desktop first and wait until it reports "Engine running".

```powershell
cd "C:\Users\CONFORT TECH\Desktop\viralora"
Copy-Item .env.example .env
```

Open `.env` and replace every `change-me` value. `.env` is git-ignored; never commit it. Then:

```powershell
docker compose up --build        # foreground, Ctrl+C to stop
docker compose up -d --build     # background
docker compose ps                # all four services should be "healthy"
```

Services: `postgres`, `redis`, `backend` (Django, runs migrations on start), `frontend` (Next.js dev server). `celery_worker` and `celery_beat` are defined behind the `workers` profile and start only on request:

```powershell
docker compose --profile workers up -d celery_worker celery_beat
docker compose --profile workers stop celery_worker celery_beat
```

Source folders are bind-mounted, so code edits hot-reload. PostgreSQL and Redis are not published to the host; use `docker compose exec`.

## Verify

```powershell
curl.exe http://localhost:8000/api/v1/health/    # {"status":"ok","services":{"database":"ok","redis":"ok"}}
curl.exe http://localhost:3000/api/health        # {"status":"ok"}
docker compose exec redis redis-cli ping         # PONG
docker compose exec postgres pg_isready          # accepting connections
```

The health endpoint returns HTTP 503 with `"status":"degraded"` when PostgreSQL or Redis is unreachable.

## Tests and checks

```powershell
docker compose exec backend python manage.py check
docker compose exec backend python manage.py test --settings=config.settings.test
docker compose exec frontend npm run typecheck
docker compose exec frontend npm run lint
docker compose exec frontend npm run build
docker compose config -q          # validate docker-compose.yml
```

The `config.settings.test` module uses in-memory SQLite and a local-memory cache so tests need no external services.

## Settings modules

| Module | Use |
|---|---|
| `config.settings.development` | default for `manage.py` and Compose |
| `config.settings.production` | default for WSGI/ASGI; secure cookies, SSL redirect, HSTS |
| `config.settings.test` | automated tests |

The Dockerfiles in `backend/` and `frontend/` have `development` and `production` build targets (`docker build --target production`).

## Useful commands

```powershell
docker compose logs -f backend
docker compose exec backend python manage.py createsuperuser
docker compose down              # stop, keep data
docker compose down -v           # stop and delete database volume
```

## Troubleshooting

- `The system cannot find the file specified ... dockerDesktopLinuxEngine`: Docker Desktop is not running yet.
- Port already in use: change `BACKEND_PORT` / `FRONTEND_PORT` in `.env`.
- Frontend shows API "unavailable": check `docker compose ps` and that `NEXT_PUBLIC_API_URL` matches the backend URL reachable from your browser, and is listed in `CORS_ALLOWED_ORIGINS`.
