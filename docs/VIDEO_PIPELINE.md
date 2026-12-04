# Video Generation and Rendering Architecture

## Media lifecycle

```text
Storyboard scene
  -> media generation job (optional)
  -> MediaAsset
  -> timeline scene reference
  -> VideoRender
  -> prepared clips
  -> audio/captions
  -> FFmpeg render
  -> verified MP4
  -> signed/download URL
```

## Media provider jobs

Image, video, and voice generation use `GenerationJob` records. Provider-neutral statuses are Pending, Queued, Processing, Completed, Failed, and Cancelled. The backend polls or receives provider callbacks only through validated adapters.

## Render model

A `VideoRender` belongs to a workspace and project and stores export settings, status, progress, error details, output asset, and retry count.

## Preflight validation

Before rendering:

- project belongs to the active workspace
- scene order is complete and unique
- scene durations are positive and sum to the target duration
- required media assets exist and belong to the workspace/project
- image/video dimensions are acceptable
- audio and subtitle assets exist if selected
- export settings are within limits

## FFmpeg pipeline

1. Download or stage workspace assets in a worker temporary directory.
2. Normalize clips to the target frame rate and codec settings.
3. Resize and crop with 9:16 framing.
4. Apply transitions through explicitly validated scene boundaries.
5. Generate narration/subtitle assets.
6. Mix voice, music, and effects with ducking.
7. Assemble clips and overlays.
8. Encode H.264 + AAC MP4.
9. Verify container, duration, dimensions, codec, and file readability.
10. Upload to object storage and persist the final asset.

## Initial output

- Container: MP4
- Resolution: 1080×1920
- Aspect ratio: 9:16
- Video codec: H.264
- Audio codec: AAC
- Configurable frame rate

## Arabic and RTL captions

Do not assume basic FFmpeg text rendering correctly handles Arabic. Use a renderer that performs glyph shaping and RTL layout or pre-rasterize caption frames. Test visually under CI where feasible.

## Long-running work

All provider jobs and rendering run in Celery workers. HTTP endpoints create jobs and return status only. No endpoint performs an end-to-end render synchronously.

## Failure and retry

A render or media job can be retried only after failed-state validation. Retries must use a new attempt number and preserve the original scene data. Temporary storage is cleaned after completion or expiry.
