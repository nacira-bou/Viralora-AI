# AI Provider Architecture

## Goal

Domain workflows must not know which external vendor generated an idea, image, voice, or video.

## Common layers

1. Capability interface
2. Provider adapter
3. Provider registry
4. Provider configuration
5. Normalized error and usage types
6. Celery orchestration
7. GenerationJob audit record
8. Credit deduction/refund service

## Interfaces

### LLM

Operations: generate structured content ideas, hooks, scripts, captions, storyboards, trend interpretations, and publishing text.

### Image

Operations: text-to-image and optional image editing or variations.

### Video

Operations: text-to-video and image-to-video. Providers may expose asynchronous provider job IDs.

### Voice

Operations: list voices and synthesize speech by text, language, accent, and speed.

## Configuration model

Store provider name, capability, model, status, capability metadata, base configuration, cost metadata, and encrypted secret references. Secrets must not be stored in frontend environment variables or returned by normal API serializers.

Provider credentials should use environment variables in development and a secret manager in production.

## Provider registry

The registry receives a capability and optional preferred provider/model and returns an adapter. Unknown, disabled, or unconfigured providers return a clear configuration error.

## Mock providers

Mock providers are required for deterministic tests and local development. Every mock response must be visually or textually identified as synthetic in the UI/log metadata. Mocks must not be returned from production configuration accidentally.

## Error normalization

Normalize provider failures into:

- configuration error
- authentication error
- input rejected
- rate limited
- timeout
- provider unavailable
- provider content policy rejection
- insufficient credits
- unknown provider error

Normalized errors support safe retries and user-readable messages.

## Usage and cost

A GenerationJob must retain estimated cost, actual cost where available, provider usage details, provider job ID, attempts, timestamps, and output asset identifiers. Provider cost and user credit cost are separate concepts.

## Retry policy

Retry only transient failures. Never retry content charges blindly; use idempotency keys and credit transaction uniqueness.
