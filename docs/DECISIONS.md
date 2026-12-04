# Architectural Decisions

| ID | Decision | Rationale | Beginner-friendly explanation |
|---|---|---|---|
| ADR-001 | Use a monorepo | Keeps one product, shared versions, documentation, and coordinated releases in one repository | One folder for the website, API, workers, and setup documents is easier to understand and review |
| ADR-002 | Separate Next.js frontend and Django REST backend | Clear UI/API boundaries and independent scaling | The website handles presentation; Django handles data, permissions, and business rules |
| ADR-003 | PostgreSQL | Enforces relations and transactions needed for workspaces, projects, jobs, and credits | It is a reliable database for connected SaaS data |
| ADR-004 | Celery and Redis | Moves slow AI and video work outside web requests | A background team performs expensive work while the browser receives progress |
| ADR-005 | Provider adapter architecture | Vendor APIs change independently and providers have different capabilities | Viralora asks a standard interface for “generate image” instead of learning each vendor’s code directly |
| ADR-006 | FFmpeg rendering workers | Proven, scriptable processing and assembly engine | FFmpeg is the rendering tool, but only workers run it because it may take a long time |
| ADR-007 | Local development storage, S3 abstraction in production | Simplifies setup while avoiding vendor lock-in | Development uses local files; production uses one storage interface that can point to S3-compatible storage |
| ADR-008 | JWT API authentication | Stateless browser/API integration and future mobile or API clients | The API verifies a signed login token for each request |
| ADR-009 | Workspace as primary tenant boundary | Every content record belongs to an accessible workspace | Similar to a company folder: membership determines who can open or edit files |
| ADR-010 | UUID resource identifiers | Avoids predictable sequential IDs and makes distributed records safer | URLs use random-looking IDs instead of 1, 2, 3 |
| ADR-011 | Polling for initial job progress | Simpler and reliable for first release | The page asks “is it finished yet?” periodically instead of requiring a real-time connection |
| ADR-012 | Mock providers for tests | Tests must run without real credentials or network cost | Simulated providers provide predictable test responses and are clearly labeled mocks |
| ADR-013 | Credit ledger over stored balance only | Transactions provide auditability and prevent lost or duplicate charges | A statement of every credit charge/refund is safer than only storing one number |
| ADR-014 | Manual publishing initially | Platform publishing APIs require verified permissions and may introduce legal/review requirements | Viralora prepares posting text and a video, while the user publishes it manually |
| ADR-015 | Pin supported Python for Phase 1 | The detected Python 3.14 is newer than most common Django dependency combinations | Use a proven Python version so packages, Docker, and Celery agree |
| ADR-016 | Phase 1A runtime stack: Python 3.12 / Django 5.2 LTS / DRF / Node 22 / Next.js 16 | Django 5.2 is the current LTS line; Python 3.12 is broadly supported by the dependencies; Node 22 is an LTS release (host Node is not used in containers) | Pinned, long-supported versions avoid surprises; Docker makes everyone use the same ones |
| ADR-017 | One Compose file for development; multi-stage Dockerfiles with `development` and `production` targets | Avoids maintaining a speculative production Compose file before deployment is designed | Dev runs with hot reload; the same Dockerfiles can later produce slim production images |
| ADR-018 | Celery worker/beat defined under the `workers` Compose profile | No tasks exist yet; running idle services wastes resources, but the configuration is tested and ready | They are prepared, not started, until needed |
| ADR-019 | Split settings (`base`/`development`/`production`/`test`) configured only through environment variables; no `.env` library | Keeps dependencies minimal and secrets out of source; a missing `DJANGO_SECRET_KEY` or DB variable fails fast | Settings read values from the environment, and the app refuses to start without secrets |
| ADR-020 | Health endpoint `GET /api/v1/health/` checks PostgreSQL and Redis, returns 503 when degraded; frontend has `/api/health` liveness | Docker health checks and the UI can detect real dependency failures | One URL tells whether the backend and its dependencies work |
| ADR-021 | `django-cors-headers` and `CORS_ALLOWED_ORIGINS` | The browser calls the API on a different origin (port 3000 → 8000) | The API explicitly allows the website's address |
| ADR-022 | PostgreSQL and Redis are not published to host ports | Matches DOCKER_ARCHITECTURE.md (private network); avoids clashes with local installs | Databases are reachable only by other containers |
| ADR-023 | Test settings use in-memory SQLite and locmem cache | Fast tests without services; Postgres/Redis behavior is covered by the live health checks | Unit tests run anywhere; real services are checked by the running stack |
