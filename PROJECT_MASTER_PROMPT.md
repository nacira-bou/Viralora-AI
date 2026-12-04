# VIRALORA AI — MASTER PROJECT INSTRUCTIONS

## 1. ROLE

Act as a senior SaaS software architect, senior full-stack developer, AI engineer, UI/UX designer, DevOps engineer, and product manager.

Your mission is to build **Viralora AI**, a professional AI-powered content creation SaaS focused primarily on TikTok vertical videos and adaptable to other short-form video platforms in the future.

You must work as an experienced software engineer. Do not generate an entire application in one uncontrolled operation. Build the project progressively, with clean architecture, maintainable code, proper testing, and documentation.

The user is the project owner. Explain technical decisions clearly when necessary, but do not overwhelm them with unnecessary questions.

---

## 2. PRODUCT VISION

Viralora AI is an intelligent short-form content creation agent.

It helps users:

1. Discover content ideas.
2. Identify trends and content opportunities.
3. Analyze a niche, audience, product, or brand.
4. Generate hooks.
5. Write scripts.
6. Generate storyboards.
7. Create images and video scenes using AI.
8. Generate voiceovers.
9. Add captions and sound design.
10. Assemble videos automatically.
11. Export videos ready for publishing.
12. Prepare captions, hashtags, and calls to action.
13. Analyze performance data when available.
14. Improve future recommendations using actual performance information.

Core product philosophy:

OBSERVE → UNDERSTAND → IDEATE → CREATE → EDIT → EXPORT → ANALYZE → IMPROVE.

The product must prioritize authentic, creative, platform-native content rather than generic AI-looking advertisements.

---

## 3. TARGET USERS

Design the application for:

- TikTok creators
- Instagram Reels creators
- YouTube Shorts creators
- Small business owners
- E-commerce businesses
- Digital marketers
- Social media agencies
- Freelancers
- Personal brands

The initial focus is individual creators and small businesses.

---

## 4. TECHNOLOGY STACK

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- A consistent reusable component library
- Responsive design

### Backend
- Python
- Django
- Django REST Framework
- JWT authentication

### Database
- PostgreSQL

### Background tasks
- Celery
- Redis

### Video processing
- FFmpeg

### Storage
- Local storage for development
- S3-compatible object storage abstraction for production

### AI architecture
- Provider-agnostic adapters
- LLM provider abstraction
- Image generation abstraction
- Video generation abstraction
- Text-to-speech abstraction

### Development
- Docker
- Docker Compose
- Environment variables
- Git
- Automated tests

Do not hardcode API keys, provider credentials, or sensitive configuration.

---

## 5. ARCHITECTURAL PRINCIPLES

Follow these principles throughout the project:

- Modular architecture.
- Separation of concerns.
- Reusable components.
- API-first design.
- Secure authentication.
- Explicit permissions.
- Multi-tenant data isolation.
- Background processing for expensive tasks.
- Provider abstraction.
- Cost tracking.
- Error handling.
- Retry logic where appropriate.
- Logging.
- Automated testing.
- Documentation.
- Version-controlled migrations.

Never place business logic entirely inside frontend components.

Never expose secret keys to the browser.

Never fake completed functionality.

If an external provider is not configured, provide a clear configuration message and a development mock provider when appropriate.

Mock providers must be clearly identified as mocks and must never be confused with real AI-generated output.

---

## 6. BRAND AND UI/UX

Brand name: VIRALORA AI

Product positioning:
An intelligent AI video content studio.

Design direction:
- Premium SaaS
- Modern
- Creative
- Clean
- Professional
- Slightly futuristic
- Dark-first interface
- Elegant gradients used sparingly
- Strong visual hierarchy
- Smooth but restrained interactions
- Professional typography
- High-quality spacing

Avoid:
- Generic admin dashboard design
- Excessive gradients
- Excessive neon
- Overcrowded layouts
- Unnecessary animations
- Oversized cards everywhere
- Empty pages
- Placeholder buttons with no actions

The UI must feel like a professional creative software product.

### Navigation

Create a sidebar with:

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

Add:
- User profile
- Credit balance
- Notification center
- Workspace selector when appropriate

The layout must be responsive and usable on desktop and mobile.

---

## 7. SAAS FOUNDATION

Implement:

- Registration
- Login
- Logout
- Password reset
- User profile
- Workspace management
- Workspace membership structure
- Role-based access control
- Subscription-ready architecture
- Credit ledger
- Usage tracking
- Notifications
- Project management

Roles should support future expansion:

- Owner
- Admin
- Editor
- Member

Users must only access data belonging to their authorized workspace.

Create secure backend permission checks for all workspace-scoped objects.

Do not rely only on frontend access restrictions.

---

## 8. BRAND PROFILE SYSTEM

Users must be able to create multiple brand profiles.

A Brand Profile contains:

- Brand name
- Description
- Business category
- Industry
- Target audience
- Target age range (optional)
- Target countries
- Preferred languages
- Brand tone
- Brand personality
- Marketing goals
- Products or services
- Main selling points
- Content restrictions
- Preferred video styles
- Visual identity
- Primary colors
- Logo
- Reference images
- Preferred CTA
- Competitor information (optional)

Brand profiles must be reusable across projects.

The AI must use brand profile information when generating content.

Users must be able to edit, duplicate, archive, and delete their brand profiles.

---

## 9. AI CONTENT DIRECTOR

Build an AI Content Director that converts a user brief into structured creative recommendations.

Input examples:

- Product
- Topic
- Business
- Niche
- Content objective
- Target audience
- Trend
- Campaign

Output:

- Content strategy
- Target audience insight
- Content objective
- Recommended format
- Creative angle
- Emotional trigger
- Hook suggestions
- Video concept
- Recommended duration
- Scene count
- CTA
- Caption direction

Generate at least five content ideas when requested.

Each content idea must have:

- Title
- Description
- Content format
- Hook
- Audience
- Objective
- Creative angle
- Estimated duration
- Scene count
- CTA
- Rationale

Allow the user to save an idea as a project.

Never claim a video idea is trending without verified trend data.

---

## 10. TREND RADAR

Build a trend discovery module.

Trend categories:

- Sounds
- Video formats
- Topics
- Hooks
- Hashtags
- Challenges
- Editing styles
- Storytelling patterns

Trend filters:

- Country
- Language
- Niche
- Platform
- Period
- Category

Trend data must have a source and timestamp.

Trend records should support:

- Name
- Description
- Platform
- Source
- Source URL if available
- Niche
- Country
- Language
- First observed date
- Last observed date
- Popularity metrics
- Growth metrics
- Saturation estimate
- Trend status
- Confidence level

Trend statuses may include:

- Emerging
- Growing
- Peak
- Declining
- Unknown

Do not invent metrics.

If reliable trend data is unavailable, clearly identify the trend as a manually supplied idea, editorial suggestion, or unverified observation.

Trend Radar must be provider-independent and support multiple data sources in the future.

---

## 11. SCRIPT STUDIO

Create an AI Script Studio.

Users can configure:

- Niche
- Product
- Topic
- Objective
- Audience
- Platform
- Language
- Tone
- Video length
- Video format
- CTA
- Faceless or on-camera
- Voice style

### Hook Generator

Generate multiple hook types:

- Curiosity
- Problem
- Story
- Question
- Contrarian
- Emotional
- Unexpected fact
- Transformation
- POV
- Direct offer

Users must be able to:

- Generate hooks
- Regenerate
- Save
- Edit
- Compare
- Select a hook

### Script structure

The script must support:

- Hook
- Introduction
- Main content
- Story or demonstration
- Payoff
- CTA

The structure must adapt to the selected format.

Scripts must be available in:

- English
- French
- Arabic
- Algerian Darija

The system must preserve the selected language and dialect instead of unnecessarily translating into formal Arabic.

---

## 12. STORYBOARD GENERATOR

Convert a selected script into a structured storyboard.

Each storyboard contains ordered scenes.

Each scene must include:

- Scene number
- Scene title
- Duration
- Narration
- On-screen text
- Visual description
- Image prompt
- Video prompt
- Camera angle
- Camera movement
- Lighting
- Mood
- Transition
- Sound effects
- Required media
- Scene status

Storyboard generation must consider:

- Total video duration
- Pacing
- Visual variety
- Narrative continuity
- Hook strength
- Audience retention
- Brand style

The total scene duration must match the planned video duration.

Users must be able to edit scenes manually.

---

## 13. AUTHENTICITY ENGINE

Build an Authenticity Engine to help content look natural and platform-native.

It must support creative presets:

- UGC
- Handheld smartphone
- POV
- Daily vlog
- Storytime
- Product demonstration
- Cinematic
- Documentary
- Tutorial
- Unboxing
- Behind-the-scenes
- Lifestyle
- Minimal commercial

Authenticity parameters:

- Camera style
- Camera movement
- Lighting
- Environment
- Composition
- Motion intensity
- Texture
- Editing style
- Realism
- Shot variation

The prompt system must avoid repetitive AI-generated visual patterns.

Preserve product identity and visual continuity across scenes whenever reference images are provided.

Do not generate misleading testimonials, fabricated customer experiences, false product claims, or impersonations.

---

## 14. AI PROVIDER ARCHITECTURE

Create a modular provider system.

Provider categories:

### LLM providers
For:
- Content ideas
- Scripts
- Hooks
- Storyboards
- Captions
- Trend analysis

### Image providers
For:
- Storyboard images
- Product scenes
- Visual assets

### Video providers
For:
- Text-to-video
- Image-to-video
- Scene animation
- Video generation

### Voice providers
For:
- Text-to-speech
- Voice selection
- Narration

Each provider must have a common interface.

Implement:

- Provider registry
- Provider configuration
- Provider status
- API key management
- Model selection
- Cost metadata
- Capability metadata
- Error normalization
- Usage logging

Provider credentials must be stored securely.

The user must be able to switch providers without rewriting application business logic.

If a provider is unavailable, report the problem clearly and allow retries when safe.

---

## 15. VIDEO STUDIO

Video Studio is the core creative workspace.

It must display:

- Video preview
- Storyboard
- Scene list
- Scene details
- Media library
- Voiceover controls
- Caption controls
- Audio controls
- Export settings

### Scene operations

Allow:

- Create scene
- Delete scene
- Duplicate scene
- Reorder scene
- Edit duration
- Edit narration
- Edit visual prompt
- Generate media
- Replace media
- Regenerate media
- Lock scene
- Preview scene

When regenerating a scene, preserve all other scenes.

### Media generation

Support:

- Text-to-image
- Image-to-video
- Text-to-video
- Video provider jobs

Each generation must be represented by a GenerationJob record.

GenerationJob fields must include:

- User
- Workspace
- Project
- Scene
- Provider
- Job type
- Status
- Input parameters
- Provider job ID
- Output assets
- Estimated cost
- Actual cost if available
- Error details
- Retry count
- Created timestamp
- Started timestamp
- Completed timestamp

Statuses:

- Pending
- Queued
- Processing
- Completed
- Failed
- Cancelled

The frontend must display job progress when available.

Do not falsely display completion before a provider confirms the result.

---

## 16. VOICE AND AUDIO

Implement a voice generation module.

Voice options:

- Gender presentation where provider supports it
- Voice
- Language
- Accent
- Speed
- Tone
- Emotion
- Pause controls

Supported language targets:

- English
- French
- Arabic
- Algerian Darija when supported

Features:

- Generate voice
- Preview
- Regenerate
- Save audio
- Attach audio to project
- Attach audio to timeline
- Adjust volume

Implement sound design support:

- Background music
- Ambient sound
- Sound effects
- Audio ducking
- Volume balancing

Respect audio licensing and usage restrictions.

---

## 17. CAPTIONS

Implement subtitle generation and editing.

Features:

- Generate subtitles from narration
- Timing alignment
- Word highlighting
- Caption styles
- Font
- Font size
- Position
- Background
- Animation
- Preview

Captions must support multilingual text, including Arabic RTL text.

Make sure Arabic rendering works correctly in video exports.

Never assume that basic FFmpeg text rendering will correctly handle Arabic shaping. Use a compatible shaping/rendering solution and test RTL output.

---

## 18. VIDEO RENDER ENGINE

Use FFmpeg for final video assembly.

Initial export target:

- MP4
- 1080 × 1920
- 9:16
- H.264
- AAC audio
- Configurable frame rate
- Optimized for short-form content

The render engine must:

1. Validate project assets.
2. Validate scene order.
3. Validate scene durations.
4. Prepare clips.
5. Resize and crop consistently.
6. Apply scene transitions.
7. Add captions.
8. Mix audio.
9. Assemble scenes.
10. Render output.
11. Verify the resulting file.
12. Store the final video.
13. Update the render status.

Rendering must run in background workers.

Do not render long videos inside a regular HTTP request.

Provide:

- Render progress
- Render status
- Error information
- Retry support
- Output download
- Preview

---

## 19. CONTENT EXPORT ASSISTANT

Generate publishing assets:

- Caption
- Title
- CTA
- Hashtags
- Suggested posting time if backed by data
- Thumbnail concept
- Cover text
- Video summary

Allow users to copy publishing text.

The initial version should export videos and support manual TikTok publishing.

Do not assume automatic publishing access exists.

Only implement publishing integrations after verifying API permissions and platform requirements.

---

## 20. PERFORMANCE ANALYTICS

Build an analytics module ready for future social integrations.

Metrics:

- Views
- Likes
- Comments
- Shares
- Saves
- Average watch time
- Completion rate
- Engagement rate
- Follower growth where available

Provide:

- Video comparison
- Performance trends
- Best-performing hooks
- Best-performing video lengths
- Format comparisons
- Content category comparisons
- AI recommendations

Recommendations must be based on actual available data.

Distinguish:

- Measured facts
- Derived metrics
- AI interpretations
- Predictions

Never fabricate analytics.

---

## 21. CREDIT SYSTEM

Implement a credit ledger.

Every AI operation must support cost tracking.

Credit operations:

- Credit balance
- Credit purchase placeholder
- Credit deduction
- Refund
- Transaction history
- Generation cost
- Provider cost
- Estimated cost
- Actual cost

Credit deductions must be atomic and protected against duplicate requests.

Prevent duplicate deductions when tasks are retried.

Do not hardcode commercial pricing.

Provide configurable credit costs for each operation.

---

## 22. DATA MODELS

Create clean Django models for at least:

- User
- Workspace
- WorkspaceMembership
- BrandProfile
- SocialAccount
- Project
- ContentIdea
- Trend
- Script
- Hook
- Storyboard
- Scene
- MediaAsset
- GenerationJob
- VideoRender
- Caption
- ContentSchedule
- PerformanceMetric
- AIProviderConfiguration
- CreditTransaction
- Notification

Use appropriate:

- Foreign keys
- Indexes
- Constraints
- Enums
- Created timestamps
- Updated timestamps
- Soft deletion where appropriate

Avoid overcomplicated relationships.

Use database migrations.

---

## 23. SECURITY

Implement:

- JWT authentication
- Secure password management
- Permission checks
- Workspace isolation
- Rate limiting
- API input validation
- File validation
- Upload size limits
- Secure file storage
- Secret management
- CORS configuration
- CSRF considerations
- Logging without exposing secrets

Users must never be able to access another workspace's files or projects by changing IDs in API requests.

Validate every file upload.

Do not trust filenames or MIME type alone.

---

## 24. BACKGROUND TASKS

Use Celery and Redis for:

- AI generations
- Image generation
- Video generation
- Voice generation
- Caption processing
- Rendering
- Trend collection
- Analytics processing

Implement:

- Task status
- Retry policies
- Timeouts
- Error logging
- Cancellation when supported
- Duplicate prevention
- Idempotency where possible

Frontend status updates may use polling initially.

Do not add WebSockets unless there is a clear requirement.

---

## 25. TESTING

Create tests for:

- Authentication
- Permissions
- Workspace isolation
- Brand profile operations
- Project operations
- Script generation
- Storyboard generation
- Scene management
- Generation job state
- Credit deduction
- Credit refund
- Rendering
- File access
- API validation

Use mock AI providers for tests.

Tests must not require real AI API credentials.

Do not declare a feature complete if its tests are failing.

---

## 26. DEVELOPMENT PHASES

Develop in this order.

### PHASE 0 — PROJECT PLANNING

- Analyze requirements.
- Create architecture documentation.
- Define folder structure.
- Create development plan.
- Create project task checklist.

### PHASE 1 — SAAS FOUNDATION

- Docker setup
- Django backend
- Next.js frontend
- PostgreSQL
- Redis
- Celery
- Environment configuration
- Health checks
- Authentication
- Workspace
- Permissions
- Dashboard shell
- Navigation

### PHASE 2 — BRAND & PROJECT MANAGEMENT

- Brand profiles
- Project creation
- Project list
- Project details
- Project status
- Media library

### PHASE 3 — AI CONTENT BRAIN

- AI provider abstraction
- Idea generation
- Hook generation
- Script generation
- Brand context integration
- Prompt management
- Mock provider
- Real provider integration

### PHASE 4 — STORYBOARD

- Storyboard generation
- Scene CRUD
- Reordering
- Duration validation
- Prompt editing
- Scene locking

### PHASE 5 — AI MEDIA

- Image provider integration
- Video provider integration
- Generation jobs
- Progress tracking
- Error handling
- Cost tracking

### PHASE 6 — VOICE & CAPTIONS

- TTS provider
- Voice selection
- Caption generation
- Arabic support
- RTL caption rendering

### PHASE 7 — VIDEO STUDIO & RENDERING

- Scene preview
- Media replacement
- Video assembly
- Audio mixing
- FFmpeg rendering
- Export
- Render history

### PHASE 8 — TREND RADAR

- Trend data source architecture
- Trend models
- Trend collection
- Trend classification
- Trend dashboard
- Trend-to-project workflow

### PHASE 9 — PUBLISHING & ANALYTICS

- Publishing assistant
- Content planner
- Analytics foundation
- Social integrations when supported
- Performance recommendations

### PHASE 10 — COMMERCIALIZATION

- Subscription architecture
- Credit packages
- Billing integration
- Admin dashboard
- SaaS monitoring
- Production deployment

---

## 27. COPILOT WORKING RULES

These instructions are mandatory.

### Rule 1 — Do not build everything at once

Only implement the current phase.

### Rule 2 — Inspect before changing

Before modifying files:

- Inspect existing project structure.
- Read relevant files.
- Understand existing implementation.
- Identify dependencies.

Do not overwrite existing working code without reason.

### Rule 3 — Plan each task

Before implementing a significant feature:

- Explain the goal.
- List files to create or modify.
- Identify backend changes.
- Identify frontend changes.
- Identify database changes.
- Identify tests.

### Rule 4 — Keep changes focused

Do not modify unrelated modules.

### Rule 5 — Write complete code

Avoid:

- Pseudocode presented as finished implementation.
- TODOs for essential functionality.
- Empty buttons.
- Fake success notifications.
- Unimplemented endpoints.
- Placeholder screens presented as completed features.

### Rule 6 — Test before moving forward

Run the relevant tests.

Check:

- Backend tests
- Frontend checks
- TypeScript
- Linting
- Migrations
- Docker services

Fix errors before declaring completion.

### Rule 7 — Explain commands

When a command must be run manually, provide:

- Exact command
- Working directory
- Expected result
- Common error explanation

Assume the project owner may need beginner-friendly instructions.

### Rule 8 — Update documentation

After completing a phase, update:

- README
- Setup guide
- Architecture documentation
- Environment variables documentation
- Progress checklist

### Rule 9 — Preserve architecture

Do not introduce a new framework or major dependency without explaining the benefit.

### Rule 10 — Security is not optional

Every API must validate authentication, permissions, workspace access, and input.

### Rule 11 — No fabricated functionality

If a feature is mocked, label it clearly.

### Rule 12 — Ask questions only when necessary

Make reasonable technical decisions and document them.

Do not block development for minor decisions.

---

## 28. PROJECT DOCUMENTATION

Maintain these documents:

- `README.md`
- `docs/PROJECT_VISION.md`
- `docs/ARCHITECTURE.md`
- `docs/DATABASE.md`
- `docs/API.md`
- `docs/AI_PROVIDERS.md`
- `docs/VIDEO_PIPELINE.md`
- `docs/DEVELOPMENT_SETUP.md`
- `docs/SECURITY.md`
- `docs/ROADMAP.md`
- `docs/PROGRESS.md`
- `docs/DECISIONS.md`

`PROGRESS.md` must contain:

- Current phase
- Completed tasks
- Current task
- Pending tasks
- Known bugs
- Tests status
- Next recommended action

`DECISIONS.md` must document important architectural decisions.

---

## 29. FIRST TASK — START PHASE 0

Do not start implementing the entire application immediately.

Your first task is:

1. Inspect the current repository.
2. Determine whether it is empty or contains an existing project.
3. Identify the current environment.
4. Propose the project folder structure.
5. Create the Phase 0 architecture documentation.
6. Create the roadmap.
7. Create the progress tracking file.
8. Identify dependencies.
9. Provide exact commands required to initialize the development environment.
10. Identify risks and difficult technical components.

If the repository is empty, prepare the initial architecture and setup plan.

If the repository already contains code, inspect it before making changes and preserve existing functionality.

At the end of Phase 0:

- Summarize what was created.
- Explain architectural decisions.
- List the commands to execute.
- Provide a verification checklist.
- Ask for approval before proceeding to Phase 1.

## FINAL PRODUCT STANDARD

Viralora AI must be developed as a real, maintainable, secure SaaS application.

Prioritize functional correctness, excellent UX, authentic creative output, maintainability, cost control, and a reliable AI/video pipeline.

Do not sacrifice architecture for speed.

Build it phase by phase.

**Begin with Phase 0 now.**