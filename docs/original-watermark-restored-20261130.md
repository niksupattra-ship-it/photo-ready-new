# Restore the original Thai watermark — 2026-11-30

The owner requested keeping the existing watermark instead of the added English mark. Protected delivery now uses the original `ตัวอย่าง IDพร้อม` wording, 3 columns × 9 rows, 34 logical px, −27° rotation and `.576 × .28` opacity from the existing preview design. The `IDPROM PREVIEW` block-letter renderer is removed.

The Thai lettering is supplied as pre-shaped vector outlines so deployment fonts cannot change the wording or produce missing Thai glyphs. The DOM renderer and server share the original text/layout constants. Native image dimensions and alpha are retained. Existing owned-job/paid-entitlement checks and exact clean delivery are unchanged.

Easy Mode, Studio, classic preview and crop/download previews do not add a second watermark when the image already has the protected preview. Legacy inputs without that server protection still show the original Thai overlay. The inactive Studio behind Easy Mode no longer renders a redundant overlay. The protected-output proof/journal format remains compatible, and paid PNG/PDF export continues to load clean stored pixels and preserve edits.

Validation:

- Current release suite: 205 passed, including the new original-style/pixel tests and existing protected endpoint/auth/paid-delivery checks.
- Browser checks at 390/1280 px: Easy and Studio, protected and legacy sources, with a single active Thai watermark and no additional crop-preview watermark on protected pixels.
- Paid-source browser regression: erasing, painting, warp/expansion/position, Undo/Redo, saved-project reopen, PNG/PDF/crop/copies, credit redemption, local skin replay, failed reads/retry and account changes pass against clean controls.
- Reviewed the rendered Thai stamp at preview size; production client build and syntax checks pass.

No generation prompts, models, payment quantities or customer records are changed. Previously saved projects containing old baked preview pixels are not rewritten; new result reads use the restored Thai renderer, and authorized downloads still fetch the original clean result.
