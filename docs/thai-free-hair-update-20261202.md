# Requested Thai free hairstyle update

Base: `aaaa1d28` including the owner's latest uploaded `references/80.png`. The screenshot examples were visually matched against the current catalogue: male `seedream-86` (`male-hair-05.webp`) and female `seedream-14` (`previews/14.webp`).

- Thai male free order is now `86,36`. Former first-free style `82` is omitted from Thai live/lab menus. Its native reference and historical lookup remain available for saved results and the unchanged English collection.
- Female `14` is added to the existing free IDs (`80,81,79` remain free). Its existing visible position is preserved and its duplicate premium-priority entry is removed. The already hidden `81` stays hidden.
- Remaining Thai male premium order is `83,84,85,87`; other female premium/free choices retain their prior order and rules. The shared free-ID configuration also controls server-side Basic/99 hairstyle eligibility and first-generation defaults.
- English retains its exact original male order `82,36,83,84,85,86,87` and original free/paid rules through the existing English ordering helper. English female policy is unchanged.

No prompt, model, image positioning, image file, watermark, payment amount or checkout route was changed. The newly uploaded 80 reference is inherited from the owner's base commit; the existing test's reference digest was refreshed to that exact upstream file rather than reverting it. Build-time lab catalogue generation reads the same Thai menus, so it cannot reintroduce 82 or duplicate 14.

Validation: 30 focused catalogue/eligibility/selection tests pass; exact native guide verification passes; local client build and 27 checkout-continuity scenarios pass. Four real App/Studio male browser cases (free/premium × 390/1280 pixels) verify the first two free tiles, removed 82, 16 controlled hairstyle replacements and unchanged premium gating. Two female browser cases verify one unbadged 14 tile, preserved existing free styles, selectable 14 without checkout, and the other premium tile still opening the existing package dialog. All browser API/provider responses are fixtures: no real AI, charge or customer data was used. Full release/build CI is required before merge.
