# Proportional full-frame placement — 2026-11-30

Base: `6086459bf21d4e3142aca354eb344907e03170f5`.

The final framing previously extracted a source rectangle and resized it back to the provider canvas. Keeping the whole person's vertical span could leave garment gaps at the lower corners; a non-3:4 source could also be squeezed by that resize.

Production now retains the complete native matted image. The browser calculates one scale and x/y translation for the whole portrait, stores that placement in the existing Studio source frame, leaves approximately 7% above the hair crown, and lets the lower torso extend beyond the viewport. No head, neck, garment or insignia is resized separately. Overflow remains in the source and can be dragged back into view, with Undo/Redo.

The existing lab frame planner is shared as a pure browser/server module with explicit viewport dimensions. Lab preview/download flattening renders the same proportional placement. It does not add another generation, matting pass or lighting adjustment. Incomplete masks retain the existing safe fallback rather than inventing body pixels or changing anatomy.

Prompts, provider request bodies/models, guide PNGs, guide face/neck placement, original matting, hair example thumbnails, watermark, payment rules and insignia handling remain unchanged. Existing saved scene transforms are retained; newly composed current female/male output receives the proportional placement.

Validation:

- Release suite: 254 passed, zero failures.
- Actual female and male compose/render functions retain the original native source and complete source frame.
- Production matting test compares every RGBA pixel, including a marker below the visible viewport; exactly one matting call.
- Portrait, square and wide input geometry uses a single scale, 7% crown clearance and retained bottom overflow. Government, business and gown silhouettes cover the lower corners in rendered lab output.
- Browser Studio test moves an initially hidden lower marker into view, checks source/frame/scale preservation, and verifies Undo/Redo.
- Seven protected-output browser scenarios preserve edited previews, clean PNG/PDF exports, credit redemption, local skin settings, retries and account isolation.
- Local client build, syntax and diff checks passed. CI runs the full release suite and production build before merge.

All generation, payment and account inputs in tests are inert fixtures. No real provider generation, charge or customer entitlement mutation is used for validation.
