# Male hairstyle changes after restoring a Studio portrait

Audited live base: `05ae3b8c0b8d0aeadd1dbfed59ea1fa56a567e0d`.

## Reproduced cause

`changeStudioHair` rejected every request without `editCache.current`, before deciding whether the request uses the native full-portrait route. A restored Studio project can retain the immutable original upload and the current outfit on its head layer without retaining the legacy head-only edit cache. The male picker reaches this handler, so changing hair then stops with “เพิ่มรูปต้นฉบับและประมวลผลใน Studio ก่อนเปลี่ยนทรงผม” despite the original being available.

Two executable route regressions reproduced this for government/job outfits. A browser reproduction uses the actual App and Studio controls, an available original File, a native male head and no classic cache; clicking the second free hairstyle did not reach the generation boundary. Its page-error list was empty, confirming this was an application guard rather than a browser crash.

## Change

The handler still requires the original upload and blocks concurrent work. It now determines the full-portrait outfit from the current head's supplied reference or the optional cache, before requiring the legacy cache. Recognized native outfit requests can call the existing `processStudioPhoto` using that same original File and template. Legacy head-only operations still require their classic cache. Missing originals or outfit information still fail safely. Cached restore-only intent and existing request options are preserved.

No picker markup, catalogue, premium/free conditions, image positioning, prompts, model, watermark, payment or generation endpoint was changed.

## Verification

- Four new unit regressions: restored government/job male requests without a classic cache, cached restore-only behavior, and missing-source/legacy/concurrency rejection. Before the repair, both valid restored requests failed; after it, all four passed. These tests join the release gate.
- The 14 existing male selection tests pass for all seven current hairstyles with/without premium access.
- Four browser cases (1280/390 pixels × free/premium) passed with zero page errors. The real App/Studio click → `changeStudioHair` path made 18 controlled replacements: both free hairstyles without premium; all seven hairstyles with premium. Each replacement used the identical original File, male/natural mode, existing government outfit and hairstyle credit/source-job options. Existing decoration-layer data remained identical. A premium click without rights opened the existing package dialog without generating a replacement.
- Provider generation alone was replaced at the browser's network boundary with synthetic PNGs. No AI provider request, real charge, account or customer-data write occurred. This checks UI/routing/commit behavior, not a newly generated real photograph's visual quality.
- 31 focused Node tests passed, including the current prompt and male guide contracts; 27 checkout-continuity scenarios passed. Local production-client build and diff checks passed. Full release/build CI is required before merge.

The malformed-guide and regenerated asset files already present in the shared workspace are outside this change and were not staged.
