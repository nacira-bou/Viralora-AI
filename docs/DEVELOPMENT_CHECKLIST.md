# Phase 0 and Next-Phase Development Checklist

## Phase 0 — Inspect and plan

- [x] Read the master prompt completely
- [x] Verify repository contents
- [x] Verify Git, Node, npm, Docker, and Python availability
- [x] Document repository status
- [x] Propose monorepo structure
- [x] Define Django app boundaries
- [x] Define frontend page structure and navigation
- [x] Define database architecture
- [x] Define AI provider abstraction
- [x] Define video and rendering pipeline
- [x] Define workspace isolation and security
- [x] Define Docker development environment
- [x] Identify technical risks and mitigations
- [x] Create required documentation
- [ ] Owner reviews and approves Phase 0

## Phase 1 — Foundation preparation

- [ ] Install Git for Windows
- [ ] Install Node.js LTS and npm
- [ ] Install Docker Desktop and verify WSL 2
- [ ] Select and pin a compatible Python version
- [ ] Initialize Git and establish branch policy
- [ ] Add `.gitignore`, `.env.example`, and `.dockerignore`
- [ ] Create Next.js TypeScript/Tailwind frontend
- [ ] Create Django project and app packages
- [ ] Configure DRF and JWT dependencies
- [ ] Create PostgreSQL and Redis Docker services
- [ ] Create Celery app and worker service
- [ ] Add backend health and readiness endpoints
- [ ] Add frontend shell and sidebar navigation
- [ ] Implement custom user model
- [ ] Implement workspaces and memberships
- [ ] Implement role-based permission helpers
- [ ] Implement authentication and password reset flows
- [ ] Add migration and foundation test baseline
- [ ] Configure lint, formatting, and CI-ready scripts
- [ ] Run Docker, backend, frontend, migration, and test verification

## Definition of done for Phase 0

Phase 0 is complete only when the architecture documents exist, owner approvals are recorded, and no application feature code is being added. Stop before Phase 1 implementation until approval is given.
