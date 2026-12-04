# Account automatic editing credits

The current 159-baht offer (`credits_159_auto5_v1`) grants five account credits. Customers can buy before generating a result, change original photos, and use Easy or Studio. A completed selected image can still be unlocked with the purchase. The 99-baht selected-photo offer is unchanged.

Historical payment/code IDs retain their quantities, stored ledger and expiry. Remaining active five/ten-work grants can fund editing on another original without rewriting balances, extending expiry or reissuing benefits. Existing purchased-image retention/recovery remains unchanged.

Payment settlement uses the existing wallet lock and unique receipt ID. QR/hosted retries cannot grant twice. Empty Stripe job metadata is normalized, and no-image recovery does not require a local image draft. Generation reservations/refunds use the same ledger in both modes, including YouCam. Successful delivery unlocks the resulting image. Metered generated works cannot fall through to the historical unlimited-source path after exhaustion. Account ownership remains required.

Validation uses inert providers and isolated PostgreSQL WASM, not customer charges or production writes:

- `scripts/check-grouped-promptpay.mjs`: 57 scenarios, including no-image QR/hosted purchases, provider metadata stripping, repeated settlement, top-up, foreign accounts, historical grant quantities/expiry, and refunds.
- `scripts/check-payment-storage.mjs`: 21 actual payment/job SQL scenarios, including clean delivery from new credits and pooled historical grants, changed originals, cancellation and exactly-once refund.
- 74 targeted Node regression tests for paid delivery, recovery, policy and generation routing.
- `scripts/check-credit-balance-view.mjs`: seven balance race/failure cases.
- `tests/no-result-trial-offer.browser.py`: guest mobile, signed-in desktop, and signed-in mobile reload; no source layer or registration prerequisite; actual source replacement and process guards in Easy/Studio. Synthetic-image face assessment and AI/provider boundaries are stubbed.
- `tests/purchase-delivery.browser.py`: four mobile/desktop 99/159 cases, payment/login, exact paid PNG delivery and history recovery.
- Vite production bundle build and JavaScript syntax checks.

The isolated SQL engine does not reproduce native multi-process PostgreSQL scheduling. Browser fixtures do not place live payments or invoke paid AI providers.
