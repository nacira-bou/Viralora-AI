# Docker Development Architecture

## Local Compose services

Initial Phase 1 plan:

- `frontend`: Next.js development server
- `backend`: Django DRF development server
- `postgres`: PostgreSQL
- `redis`: Celery broker and cache
- `celery_worker`: asynchronous AI and media jobs
- `celery_beat`: scheduled jobs
- `ffmpeg_worker` or dedicated rendering workers: separate FFmpeg capacity if worker resource isolation is needed

## Networks

Use one private Compose network. Only expose Next.js, Django, and optional admin ports to localhost. PostgreSQL and Redis should not be public-facing.

## Volumes

- PostgreSQL data volume
- Redis data volume only if persistence is required locally
- Backend media storage volume in development
- Node package caches only if desired

## Environment variables

Keep `.env.example` versioned and `.env` ignored. Development defaults must work, but real provider credentials remain optional. Mock providers keep tests deterministic.

## Worker isolation

At minimum, generation and rendering belong to Celery queues. Rendering can later move to dedicated workers with FFmpeg and larger temporary storage.

## Health checks

- PostgreSQL: `pg_isready`
- Redis: `redis-cli ping`
- Django: application health endpoint
- Next.js: HTTP root readiness

## Windows considerations

- Use Docker Desktop WSL 2 backend.
- Avoid bind-mounting large dependencies on incompatible filesystem locations.
- Use LF line endings for scripts and Docker files.
- Stop all Compose services after development to release resources.
