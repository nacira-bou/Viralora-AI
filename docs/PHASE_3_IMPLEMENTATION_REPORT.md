# Phase 3 AI Ideas and Script Implementation Report

## 1. Status

**Complete**

Phase 3 activates AI Ideas and Script Studio inside existing video projects. It provides safe generation, persistent idea selection, manual refinement, immutable script versioning, and approval.

This phase does **not** implement image/video generation, voiceovers, captions, storyboards, scenes, trend scraping, social publishing, or billing.

## 2. Architecture

A dedicated backend app, `apps.ai_content`, owns generated/project-linked creative content. All records inherit workspace authorization through their `ContentProject`.

The provider boundary is intentionally narrow:

- `generate_ideas(project_context, count, direction)`
- `generate_script(project_context, idea_context, direction)`

Implementations:

- `mock`: deterministic offline provider and safe default
- `openai-compatible`: optional server-side HTTP adapter

Provider credentials never enter frontend code, response bodies, project records, or browser storage.

Generation runs synchronously in Phase 3 for reliable, immediately observable results. Celery infrastructure remains available for later long-running media workflows.

## 3. Data Model

### `ContentIdea`

- Project
- Creator
- Title, hook, concept, rationale
- Keywords
- Status: suggested, selected, archived
- Favorite flag
- Optional generation-run provenance
- Timestamps

Only one idea is selected per project at a time. Selecting an idea returns previous selected ideas to suggested status.

### `Script`

- Project
- Optional source idea
- Creator
- Title
- Status: draft, generated, reviewed, approved
- Current immutable version
- Timestamps

### `ScriptVersion`

- Script
- Creator
- Monotonic version number
- Structured hook/body/CTA/notes content
- Rendered text
- Optional generation provenance
- Timestamp

Versions are immutable; revisions create new records.

### `GenerationRun`

- Project and requester
- Kind: ideas or script
- Running/succeeded/failed state
- Provider, model, prompt version
- Sanitized input context/output
- Error message, latency, timestamps

Migration:

- `backend/apps/ai_content/migrations/0001_initial.py`

## 4. Provider Configuration

Backend-only environment variables:

```text
AI_PROVIDER=mock
AI_API_KEY=
AI_BASE_URL=https://api.openai.com/v1/chat/completions
AI_MODEL=gpt-4o-mini
AI_TIMEOUT_SECONDS=30
AI_GENERATION_RATE=20/hour
AI_PROMPT_VERSION=2026-11-v1
```

Use `AI_PROVIDER=openai-compatible` only after configuring `AI_API_KEY` and a compatible endpoint. The mock provider requires no network or secret.

Provider timeouts, HTTP rejection, malformed payloads, and unknown providers are converted to safe API errors. Raw keys, authorization headers, provider traces, and exceptions are not returned.

## 5. Backend API

All routes are project-scoped:

| Method | Endpoint | Purpose |
|---|---|---|
| GET/POST | `/api/v1/projects/{project_id}/ideas/` | List/create ideas |
| POST | `/api/v1/projects/{project_id}/ideas/generate/` | Generate 1–10 persisted ideas |
| GET/PATCH/DELETE | `/api/v1/projects/{project_id}/ideas/{id}/` | Read/edit/archive/delete |
| POST | `/api/v1/projects/{project_id}/ideas/{id}/select/` | Select idea |
| GET/POST | `/api/v1/projects/{project_id}/scripts/` | List/create draft scripts |
| POST | `/api/v1/projects/{project_id}/scripts/generate/` | Generate a script and first version |
| GET/PATCH/DELETE | `/api/v1/projects/{project_id}/scripts/{id}/` | Script management |
| POST | `/api/v1/projects/{project_id}/scripts/{id}/approve/` | Approve selected/current version |
| GET/POST | `/api/v1/projects/{project_id}/scripts/{id}/versions/` | List/generate/manual-save versions |
| GET | `/api/v1/projects/{project_id}/scripts/{id}/versions/{version_id}/` | Version detail |
| GET | `/api/v1/projects/{project_id}/generations/` | Generation status/provenance |

Generation endpoints are throttled per authenticated user at `AI_GENERATION_RATE`.

## 6. Permissions and Isolation

The AI content permission layer resolves the project through the authenticated user's workspace membership.

- Viewer: read ideas, scripts, versions, and generation history.
- Editor: generate/create/edit/select/version/archive/approve.
- Admin/owner: editor abilities plus script/idea delete capability inherited from the model workflow.
- Cross-project child IDs and nonmember project IDs are rejected.
- A generation request cannot connect an idea from another project.
- A version cannot be approved from another script.
- Only one script may be approved per project.

## 7. Frontend

Activated routes:

| Route | Experience |
|---|---|
| `/dashboard/projects/{id}/ideas` | Generate/manual-edit/favorite/select/archive ideas |
| `/dashboard/projects/{id}/scripts` | Generate versions, manual revisions, review, approve, delete scripts |

Project details now link AI Ideas and Script Studio. The remaining storyboard, scenes, assets, video, and publishing modules remain clearly labeled Coming Soon.

UI states include:

- Loading and unavailable project states
- Generation progress and disabled duplicate submit
- API/provider error messages
- Empty ideas/scripts
- Selected/favorite/status badges
- Version list and provenance
- Destructive-action confirmation for scripts
- Viewer read-only behavior
- Responsive cards and forms

## 8. Stale Cookie Recovery Fix

Live Phase 3 validation exposed that an invalid access cookie could block public CSRF bootstrap before refresh. The cookie authenticator now:

- validates only access cookies itself,
- treats an invalid/expired cookie as unauthenticated,
- leaves configured bearer authentication to DRF SimpleJWT,
- permits CSRF bootstrap and refresh to restore the session.

Regression tests verify invalid cookies do not block the CSRF endpoint and do not grant protected access.

## 9. Testing

Executed on 2026-11-22.

### Backend

- Full Django suite: **90 passed, 0 failed**
- AI-content tests: **10 passed**
- Stale-cookie regression tests: **2 passed**
- Django system check: **0 issues**
- Migration check: **No changes detected**

Backend coverage includes:

- Auth and outsider denial
- Viewer/editor role behavior
- Idea generation/list/manual creation/edit/favorite/select
- Script generation and immutable versions
- Manual revisions
- Unique approval per project
- Cross-project idea/version rejection
- Provider failure recording
- Invalid cookie bootstrap/recovery

### Frontend

- Vitest: **40 passed, 0 failed** across 14 files
- ESLint: **passed**
- TypeScript: **passed**
- Next.js production build: **passed**
- Production npm audit: **0 vulnerabilities**

Frontend Phase 3 tests cover:

- Project-scoped AI API paths
- Version and approval requests
- Persisted idea display
- Viewer action restrictions
- Generation request submission
- Selected-idea script generation

### Docker

- Compose configuration: passed
- Backend/frontend images built
- Services started healthy
- Live API workflow: registration 201, idea generation persisted 3 ideas, selection 200, script generation persisted, approval 200, generation history count 2

### Browser

Production frontend browser validation confirmed:

- Login with stale-cookie recovery
- Project dashboard
- Five mock idea generation
- Idea selection
- Selected-idea script generation
- Script version display/provenance
- Script approval state

Screenshots were captured for the AI Idea workspace and approved Script Studio.

## 10. Files

### Backend

- `backend/apps/ai_content/models.py`
- `backend/apps/ai_content/serializers.py`
- `backend/apps/ai_content/services.py`
- `backend/apps/ai_content/permissions.py`
- `backend/apps/ai_content/throttles.py`
- `backend/apps/ai_content/views.py`
- `backend/apps/ai_content/urls.py`
- `backend/apps/ai_content/providers/`
- `backend/apps/ai_content/migrations/0001_initial.py`
- `backend/apps/ai_content/tests/test_api.py`
- `backend/apps/accounts/auth.py`
- `backend/apps/accounts/tests.py`

### Frontend

- `frontend/src/types/ai-content.ts`
- `frontend/src/lib/api/ai-content.ts`
- `frontend/src/app/(dashboard)/dashboard/projects/[id]/ideas/page.tsx`
- `frontend/src/app/(dashboard)/dashboard/projects/[id]/scripts/page.tsx`
- `frontend/src/app/(dashboard)/dashboard/projects/[id]/page.tsx`

## 11. Known Limitations

- Generation is synchronous.
- The provider is mock by default.
- The OpenAI-compatible adapter expects a JSON chat-completions-style response; provider-specific production tuning may be required.
- No token/cost billing ledger exists yet.
- No background job recovery/resume UI.
- No automatic storyboard generation.
- No media, voice, caption, publishing, or analytics features.

## 12. Manual Verification

```powershell
Copy-Item .env.example .env
docker compose up --build
```

Create an account, workspace, and project, then open:

- Project → **AI Ideas**
- Select an idea
- Project → **Script Studio**
- Generate and approve a version

Automated checks:

```powershell
docker compose run --rm backend python manage.py test
cd frontend
npm test
npm run lint
npm run typecheck
npm run build
```

## 13. Recommended Next Phase

Add research/storyboard/scene persistence on top of the approved script. A later phase can convert approved scenes into asset-generation jobs and media versions without changing the workspace/project authorization model.
