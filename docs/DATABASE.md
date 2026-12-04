# Database Architecture

## Database

PostgreSQL is the system of record. Django migrations must be committed for every model change.

## Initial model plan

The following domain names are required; implementation may combine tightly related models if justified.

- `accounts.User`
- `workspaces.Workspace`
- `workspaces.WorkspaceMembership`
- `brands.BrandProfile`
- `projects.Project`
- `content.ContentIdea`
- `trends.Trend`
- `content.Script`
- `content.Hook`
- `content.Storyboard`
- `content.Scene`
- `media.MediaAsset`
- `ai.GenerationJob`
- `rendering.VideoRender`
- `content.Caption`
- `projects.ContentSchedule`
- `analytics.PerformanceMetric`
- `ai.AIProviderConfiguration`
- `billing.CreditTransaction`
- `notifications.Notification`
- `accounts.SocialAccount` (future-ready social/provider account association)

## Workspace isolation

Every tenant-owned model includes `workspace` directly or through an immutable owned aggregate. Required rules:

- Querysets are workspace-scoped before object retrieval.
- Permission classes verify membership and role.
- Object-level policies verify workspace ownership.
- Storage keys include workspace and project identifiers.
- Unique and foreign-key constraints prevent cross-workspace association.

## Important relationships

```text
User ─< WorkspaceMembership >─ Workspace
Workspace ─< BrandProfile
Workspace ─< Project
Project ─< ContentIdea
Project ─< Script ─< Hook
Project ─< Storyboard ─< Scene
Project ─< MediaAsset
Scene ─< GenerationJob
Project ─< VideoRender
Project ─< Caption
Workspace ─< CreditTransaction
Workspace ─< GenerationJob
Workspace ─< AIProviderConfiguration
```

## Credits

`CreditTransaction` uses a unique idempotency key and a balance-affecting database transaction. Every deduction references the generation or render operation. Retries and duplicate tasks never create a second charge.

Recommended fields:

- workspace
- user
- amount
- direction: debit/credit/refund
- operation type
- idempotency key
- balance before/after
- provider cost metadata
- timestamps

## Common fields

Most models include:

- UUID primary key
- created_at
- updated_at
- soft-deleted timestamp or archived status where appropriate

## Indexes and constraints

Create indexes for workspace plus status, workspace plus created time, project plus scene order, and external provider job identifiers. Enforce scene ordering, status choices, and non-negative scene duration at the database or service boundary.

## Enums

Use Django `TextChoices` or database constraints for stable states such as project, generation, render, membership, trend, and credit states.

## Migrations

Generate migrations from model changes and include forward migration plus test fixtures. Never directly edit a production database without a migration.
