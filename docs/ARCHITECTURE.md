# System Architecture

## 1. Repository layout

```text
viralora/
├── frontend/
│   ├── src/
│   │   ├── app/                 # Next.js routes and layouts
│   │   ├── components/          # Reusable UI components
│   │   ├── features/            # Feature modules
│   │   ├── hooks/
│   │   ├── lib/                 # API client and utilities
│   │   └── types/
│   ├── public/
│   └── package.json
├── backend/
│   ├── config/                  # Django settings and URLs
│   ├── apps/
│   │   ├── accounts/
│   │   ├── workspaces/
│   │   ├── brands/
│   │   ├── projects/
│   │   ├── content/
│   │   ├── media/
│   │   ├── ai/
│   │   ├── rendering/
│   │   ├── trends/
│   │   ├── analytics/
│   │   ├── billing/
│   │   └── notifications/
│   ├── requirements/
│   └── manage.py
├── infrastructure/
│   ├── docker/
│   └── environments/
├── docs/
├── .env.example
├── docker-compose.yml
└── README.md
```

The top-level split keeps browser code, Python business logic, infrastructure, and documentation separate. The monorepo remains easy to develop locally while allowing independent Docker builds.

## 2. Runtime components

- **Next.js**: server-rendered or static-capable UI, route protection, API consumption, and interactive editing.
- **Django REST Framework**: validation, authentication, authorization, domain services, and API endpoints.
- **PostgreSQL**: source of truth for SaaS and project data.
- **Redis**: Celery broker, result backend, and optional cache/rate limiting.
- **Celery workers**: AI calls, media generation, TTS, trend collection, analytics, and FFmpeg rendering.
- **FFmpeg**: deterministic scene preparation and final MP4 assembly.
- **Object storage**: S3-compatible interface for production media; local storage only in development.

## 3. Django app boundaries

| App | Responsibility |
|---|---|
| `accounts` | Custom user model, profile, JWT integration, password flows |
| `workspaces` | Workspace, membership, roles, and active-workspace context |
| `brands` | Reusable brand profiles, references, identity, restrictions |
| `projects` | Project lifecycle, status, ownership, media association |
| `content` | Ideas, hooks, scripts, storyboards, scenes, captions, publishing text |
| `ai` | Provider registry, provider configuration, prompts, generation jobs, usage/cost records |
| `media` | Upload validation, media assets, storage, audio, thumbnails |
| `trends` | Trend records, sources, collection jobs, classifications |
| `rendering` | Render jobs, asset validation, timeline assembly, FFmpeg status/output |
| `analytics` | Measurements, scheduled metrics, derived metrics, interpretations |
| `billing` | Credit ledger, deductions/refunds, transaction history, future subscriptions |
| `notifications` | In-app notifications and future delivery channels |

Each app exposes domain services and serializers; endpoint modules should not contain large business workflows.

## 4. Frontend structure

```text
src/app/
├── (auth)/login|register|password-reset
├── dashboard/
├── content-director/
├── trend-radar/
├── script-studio/
├── video-studio/[projectId]/
├── projects/
├── planner/
├── analytics/
├── brands/
└── settings/
```

Route groups separate public authentication from the authenticated SaaS shell. Navigation includes Dashboard, AI Content Director, Trend Radar, Script Studio, Video Studio, My Projects, Content Planner, Analytics, Brand Profiles, and Settings.

## 5. Request flow

1. Next.js sends an authenticated API request.
2. Django validates JWT and workspace context.
3. A permission class verifies workspace membership and role.
4. A serializer validates input and creates or updates a workspace-owned object.
5. A domain service performs orchestration.
6. Expensive work creates an idempotent Celery task and a typed generation/render record.
7. Workers update state and storage references.
8. Frontend polls status endpoints; no WebSockets are required initially.

## 6. Provider abstraction

A registry maps capability and provider name to an adapter. Domain code requests `LLMProvider`, `ImageProvider`, `VideoProvider`, or `VoiceProvider` interfaces and never imports provider SDKs directly.

## 7. Beginner-friendly decisions

- **Monorepo:** one repository makes versioning, review, and local setup straightforward.
- **REST API:** it gives a stable contract between Next.js and Django.
- **Background workers:** AI and video work may take minutes, so it must not block web requests.
- **PostgreSQL:** relational constraints protect memberships, projects, jobs, and credit transactions.
- **Provider adapters:** swapping OpenAI, Anthropic, or another vendor must not require rewriting scripts or storyboards.
