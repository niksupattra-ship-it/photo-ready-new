# Native white-fringe cleanup — 2026-11-30

Status: rolled back at the owner’s request. The active background-removal stage again matches the pre-PR #331 code; this document records the earlier experiment. The original Thai watermark and other later changes remain in place.

The active MODNet path retained original RGB when attaching its predicted alpha. Boundary RGB can already contain a blend with the original white background, so putting that cutout onto blue or dark backgrounds reveals a pale fringe. Thai production/labs also restore original RGB after matting; fixing only the service's RGB would be undone there. The old lab defringe helper is outside the active output pipeline.

`portrait-white-edge.js` now performs the same conservative cleanup in native MODNet packing and after the original-RGB restoration. It requires nearby consistent opaque foreground and clear, bright neutral background samples, then checks the observed boundary against the foreground/background mixture. Only supported fractional boundary pixels have white contamination removed and excess coverage reduced. No blur, global sharpening, morphological erosion, portrait resize, AI generation or provider/model/prompt change is introduced.

Fully opaque and fully transparent pixels remain exact. White/low-contrast garments, already straight-alpha edges, detached strands and ambiguous/coloured backgrounds are left intact. This intentionally does not guess an opaque white object's silhouette on a white background. Previously stored results are not rewritten: the new stage applies when background removal or a new portrait is processed. Both current male/female production paths and their labs reach this shared stage.

Verification:

- `node --test tests/portrait-white-edge.test.js`: 5 cases covering analytic hair/skin coverage on white/blue/dark backgrounds, opaque interiors, white cloth, native transparency, fine strands, uncertain colours, native-size RGB restoration without undo/double application, and the actual MODNet packing function. The controlled mixture's composite error falls below 6% of its previous error.
- Current release suite: 203 cases; production build and syntax checks.
- `node scripts/check-portrait-white-edge.mjs`: real bundled offline MODNet/WASM and actual server packing on repository portrait/hair samples. It verifies exact original RGB at all opaque pixels and unchanged dimensions, writes before/after contact sheets under `/tmp/idprom-white-edge-evidence`, and forbids network access. Reviewed on blue, dark and white backgrounds. The portrait fixture corrected 3,794 boundary pixels while preserving 219,672 opaque pixels; the hair fixture corrected 258 and preserved 356,523.
- A 1536×2048 all-soft interior matte returns the input buffer unchanged, with no second full-size pixel buffer. Observed cleanup time was 304 ms on the test machine; timings depend on image and hardware.
- `/api/health` reports `backgroundEdgeVersion: native-white-defringe-v1`; `/api/remove-background` exposes the same revision in `X-Background-Edge` for deployment verification.

No customer account, payment, AI credit or stored photo is modified by these checks.
