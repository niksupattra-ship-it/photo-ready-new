# Payment conditions and male collar pins — 2026-11-30

The owner requested enforcing the published payment conditions and reducing male collar pins by another 7%. This resolves the two findings in `payment-unlock-audit-20261130.md` without changing generation prompts, models, historical package prices or payment grants.

## Behavior

- Thai and English requests use the same owned-work PNG outfit policy: basic 3 distinct outfits, premium 5. Changing the request locale cannot bypass it. The currently worn outfit counts first, including a PNG placed before payment; merely trying outfits before payment does not consume slots. Older clients without current-editor context fall back to the purchased AI job's outfit. Existing choices survive reopening, hairstyle jobs and upgrades. Historical unrestricted purchases and verified owner/USD-premium exemptions remain intact.
- Unpaid job-result responses contain an actual rasterized preview watermark at native dimensions and alpha, rather than clean pixels behind a browser overlay. Clean delivery requires the server's existing paid entitlement. Member-wallet reads and suit writes require the owning authenticated account. Responses are private/no-store; rendering failure never falls back to clean output.
- Payment upgrades the existing result by reading its authorized stored bytes, with no extra AI generation or credit reservation. Studio replays erasing, painting, liquify, native expansion and local skin edits against those clean bytes. Layer geometry, insignia and the user's crop/export settings are retained. Account changes, failed reads and concurrent pixel edits reject stale upgrades without replacing the current work. Undo, Redo, saved projects and checkout recovery retain the protected-edit proof.
- PNG/PDF export prepares a fresh authorized render after rights verification, including final-click credit redemption. An older crop-preview blob cannot become the paid export.
- Obsolete synchronous AI transports return 410 with a refresh instruction before uploads, provider calls or credit use. Active queued generation and internal worker handlers remain operational. BYOK labs retain caller-funded behavior.
- Male collar-pin width and height are multiplied by 0.93 after anatomy and collar-band constraints. Pair centres, chest pins, ribbons and female insignia are unchanged. Existing saved hand-scaled overlays are not automatically resized.

## Verification

- Current Node release suite: 198/198 passed, including the new delivery/route/validation tests.
- Actual result handler with Sharp: unpaid/paid bytes, native alpha, account isolation, forged flags, failures and old transport guards.
- Isolated PGlite: 21 download-policy cases, 14 package-code cases, 17 payment-storage cases, 50 grouped PromptPay cases and 13 premium-download-credit cases. Settlement route/signature checks: 19 cases.
- Browser comparison of actual protected-preview editing against the same edits on clean source: erase, brush, warp, native expansion, move, paid Undo/Redo and saved-project reopen match native pixels and geometry. Clean PNG and PDF outputs match the independent clean-editor control with retained crop/copies. Failed reads, retry, account switching and local skin replay are covered without provider calls.
- Browser comparison against the previous deployed source at 390 and 1280 px: male collar dimensions are exactly 93%; pair centres and other insignia are unchanged. Female dimensions remain unchanged.
- Production client build and syntax checks.

All financial verification uses inert provider fixtures and isolated databases. No real charges, refunds, issued-code redemption or customer-entitlement changes are performed. PGlite has one connection and does not prove native PostgreSQL multi-process lock scheduling or real bank settlement.
