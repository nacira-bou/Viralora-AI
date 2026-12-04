# Frontend Page Structure and Navigation

## Auth routes

- `/login`
- `/register`
- `/password-reset`
- `/password-reset/confirm`

## Authenticated SaaS shell

- `/dashboard`
- `/content-director`
- `/trend-radar`
- `/script-studio`
- `/video-studio/:projectId`
- `/projects`
- `/projects/:projectId`
- `/planner`
- `/analytics`
- `/brands`
- `/brands/:brandId`
- `/settings`

## Sidebar navigation

- Dashboard
- AI Content Director
- Trend Radar
- Script Studio
- Video Studio
- My Projects
- Content Planner
- Analytics
- Brand Profiles
- Settings

## Persistent shell elements

- Workspace selector
- Active user menu
- Credit balance
- Notification center
- Compact mobile navigation

## Responsive behavior

Desktop uses a fixed or collapsible sidebar. Mobile uses a drawer or bottom navigation and keeps Studio actions accessible through compact toolbars.

## Component organization

Feature folders own their screens and API hooks. Shared components should remain generic: navigation, dialogs, forms, tables, status badges, media viewers, progress indicators, and layout primitives.

## State principles

Keep server data in API-backed hooks/store queries. Keep draft editor state local or explicit in autosave workflows. Never treat frontend-only state as an authoritative database record.
