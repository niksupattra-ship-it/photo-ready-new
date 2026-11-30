# Latest updates and package conditions audit — 2026-11-30

Audited owner update: `90c7d3333f0727dea1edd24e202d03cc44cda003`.

## Bugs fixed

- Thai Easy mode discarded the server PNG suit policy. Pass the actual policy through, reject a new manual PNG suit before modifying the draft when the 99 THB / 159 THB allowance reaches 3 / 5 distinct suits, and show the same disabled state in Studio. Existing choices remain selectable; legacy unlimited rights remain unlimited. The server continues to authorize selections and downloads.
- An AI outfit guide could register as a manual PNG selection during preparation. Skip PNG registration only for the existing explicit AI setup path and its transient guide; preserve the separate server AI entitlement checks and requests.
- The male result gallery still capped its display at six after the owner added a seventh style. Show all current male options, including the final style, using the existing selection callback.
- Picker thumbnails could retain old preview compositions after native hairstyle uploads. Build the nine current native female/male tiles from their corresponding hair-only references, keep full aspect ratio/alpha, use content-hashed URLs and contain rendering. Catalogue IDs, original catalogue URLs, native files and AI input selection remain unchanged. Development now prepares these display thumbnails after the existing reference preparation step.

## Regression coverage repaired

Release tests now prepare derived references/catalogues before checking them, matching existing production asset preparation. Add the recently introduced owner regression tests to the release gate. Update the test expectation for the uploaded female 80 asset, two missing fixture dependencies, and the latest existing female Flash lighting contract. No prompt was changed to satisfy a test.

## Preserved scope

The current Seedream/Flash prompts, model routing, face identity and proportions, framing/headroom, guide generation, hair placement, insignia size/position/contact lighting, original background removal, watermark, server billing/credit/settlement logic and package terms are unchanged. The current free male styles remain 82 and 36; 86 remains paid. No original uploaded hairstyle PNG is included in this change.

Byte comparisons against the audited base confirmed 25 prompt, pipeline, composite, matting, billing, terms and insignia source files remain identical. Generated guide/reference/catalogue artifacts produced locally by the unchanged asset-preparation scripts are intentionally excluded from this patch.

## Validation

- `npm run test:release`: **252 passed, 0 failed**.
- Six isolated database/payment fixture checks: **134 passed** across download policy (21), package unlock codes (14), payment storage (17), grouped PromptPay (50), premium download credits (13), and settlement (19).
- Browser package checks: **11 scenarios** covering Studio and Thai Easy mode at desktop/mobile sizes, 3/5/unlimited suit policies, existing-choice reselection, and all seven male result styles.
- Browser thumbnail checks: **8 locale/gender/viewport combinations plus fallback**, under throttled loading; native tiles contain their complete hair image and do not request full previews.
- Protected-output browser checks: **7 scenarios** covering erase/paint/warp/expansion/pose, paid Undo/Redo, saved edit reopening, matching clean PNG/PDF exports, exactly-once credit redemption, local skin settings, failed-source retry, and stale-account response rejection.
- `npm run check:assets`, syntax/diff checks, and a local production-client build passed. The local Vite build omitted public-directory copying only to avoid duplicating the large asset library; CI performs the full production build.

Payment checks use isolated PGlite fixtures; they do not charge a card, redeem a real code, alter customer balances, or prove live bank settlement/concurrent multi-process scheduling. Browser checks abort API requests. No live image-generation request was used.
