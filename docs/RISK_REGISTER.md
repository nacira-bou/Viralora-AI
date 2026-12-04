# Major Technical Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| External AI provider instability or API changes | Generation failures and cost waste | Provider adapters, normalized errors, capability discovery, retries only for safe failures, mock providers |
| FFmpeg and video pipeline complexity | Corrupted exports and long render failures | Preflight validation, worker-only rendering, container/readability checks, bounded retries, integration fixtures |
| Arabic RTL rendering | Incorrect or unreadable subtitles | Use shaping-aware renderer, pre-rasterize when needed, test real Arabic strings visually |
| Workspace data leakage | Critical trust/security incident | Workspace-aware managers/querysets, object-level permissions, storage path scoping, isolation tests |
| Duplicate credit charges | Financial correctness failure | Atomic ledger transactions, idempotency keys, unique constraints, retry-safe task handlers |
| Provider cost overruns | Unexpected SaaS losses | Configurable credit costs, provider cost metadata, job limits, cancellation, concurrency limits |
| Slow or blocking HTTP requests | Poor UX and worker exhaustion | 202 Accepted job creation, Celery background tasks, polling, explicit timeouts |
| Predictable media/AI prompts | Generic-looking content | Scene diversity constraints, authenticity presets, brand context, prompt versions, manual creative control |
| Upload abuse or malicious files | Storage and server compromise | MIME/signature validation, size limits, safe generated filenames, quotas, storage isolation |
| Sensitive data in logs/prompts | Security/compliance incident | Secret redaction, structured logs, provider payload policies, test logs for secret absence |
| Python dependency incompatibility | Initial setup failure | Pin Python 3.12/3.13 after compatibility verification; separate backend requirements |
| Missing local tools | Development blocked | Document exact Windows installers and verification commands; Docker Desktop WSL 2 setup |
| Overbuilding too early | Slower delivery and unstable architecture | Enforce current-phase scope and stop after Phase 0 approval |
| Trend or analytics fabrications | Misleading product claims | Store source/timestamp, measured/derived/interpreted/predicted labels, never invent metrics |
| Video license or rights issues | Legal and platform problems | Track asset source/license and provider restrictions, prevent misleading testimonials |
