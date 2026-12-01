# Membership and payment audit — 2026-12-01

Audited base and live commit: `e38ea2794960897a509534fc2ca36454d165e869`.
Service: `photo-ready-new` on Railway production; public site: `https://idpromth.com`.

## Reproduced issue and correction

Registration inserted the user before inserting the first session without a transaction. An injected session-storage failure left one user row even though registration failed; retry then returned `email_exists`. Registration now commits the user and first session on the same connection/transaction, and rolls back both on failure. The same injection now leaves zero rows and a retry succeeds.

Unique email/wallet races now return `email_exists` / `wallet_in_use` rather than a generic 500. Connection release is tested. New registration validates string passwords of 8–128 characters (matching password reset), rejects oversized email addresses, and disables response caching. Existing salted password hashes, session token hashing, login, session lifetime, wallet ownership, balances and reset behavior are preserved. The new validation message is localized into English.

No customer rows, balances, historical payments or entitlements were changed by the audit.

## Live read-only observations

- `/api/version` matched the latest GitHub commit; `/api/health` returned 200 with `ok: true`.
- Railway reported the main app and database services online, one running main replica, no crashed main replica, no failed deployments or warning/critical notifications in the preceding 24-hour window.
- Stripe key/webhook secret, database URL, Resend key, reset sender and app URL variable names were present. OAuth returned names only; this establishes presence, not the validity of hidden values or sender-domain verification.
- Eight safe negative requests returned expected 400/401 responses: unauthenticated account lookup, registration without a wallet, a nonexistent fixture login, invalid reset-email/token, unauthenticated PromptPay, empty payment confirmation and an unsigned webhook. No account/session/payment was created, no valid email was sent and no provider charge was requested.
- This Railway connector exposes deployment/health/configuration reads but no runtime-log read tool in this session; absence of internal application errors cannot be established from runtime logs.

## Validation

- 134 isolated payment/database cases passed: download policy 21, package unlock codes 14, payment storage 17, grouped PromptPay 50, premium download credits 13, settlement 19. Coverage includes wrong currency/amount/account/work, replayed webhooks/polls, expired/unpaid/processing receipts, overlap/refund recovery, preserved historic offers, current 99/159 packages and exactly-once grants.
- 12 actual auth SQL/crypto cases passed in isolated PGlite: registration/session rollback and retry, duplicate constraints, failed commit, credential validation, salted password/token hashes, normalized login, expired sessions, reset hashing/throttling/expiry, session revocation and preserved wallet credits.
- 11 actual submit-handler cases passed: login/register, duplicate clicks, failed/time-limited responses, ownership transfer before checkout, account download rights, missing/known guest wallet initialization and browser-autofilled input values.
- 20 account-location cases passed: home/Easy/Studio state retained across authentication and ownership transfer, recovery and failure.
- 27 checkout-continuity cases passed: account/photo isolation, pending/settled QR recovery, current 99 pricing plus frozen historical 89/119 receipts, exactly-once paid completion and a legitimate 159 upgrade.
- 7 bounded PromptPay transport cases passed; English delivery/reset-email localization fixture checks passed.
- 15 focused Node tests passed, including five new registration transaction/validation/cache regressions. The five new tests are included in the release gate.
- Browser: eight cases passed across Thai/English, phone/desktop and login/registration. All use actual current App controls and autofill without React input events. They verify one request despite duplicate clicks, a retry after an injected signup failure, one Thai 99/159 QR or one English USD checkout redirect, persisted member session and no page errors. Every API/Stripe navigation is intercepted locally.
- A local client build, syntax and diff checks passed. Full release/build CI runs on the PR before merge.

## Existing test-fixture maintenance

Account helper scripts were missing the DOM/mode dependencies introduced by the owner's recent autofill/two-button changes. One fixture still expected a pre-registration balance request despite the latest intentional removal. Checkout helpers omitted the existing pending-photo and protected-source helpers and expected new 89 pricing; these fixtures now match the current 99 flow while keeping frozen historical receipt checks.

The base main CI was already failing two Flash prompt assertions after the owner's latest prompt edit. Only the assertions were updated to the exact existing prompt/hash (`587fe14aa2d78ef2ad31fd71af2b97795ac64fd3ea0a54256d6c3825e4ec1b14`); no prompt, model, guide, framing, matting or image file was changed.

## Practical boundaries

Registration currently signs in with email/password directly; it has no mandatory email-verification/OTP step. Password reset uses an emailed one-time link. This audit tests those existing contracts and does not add a new verification workflow.

Database fixtures use a serialized PGlite adapter; they do not prove native PostgreSQL multi-process scheduling. No real card/PromptPay payment, bank settlement, receipt email, password-reset email delivery or customer account creation was performed. A successful real transaction and email arrival remain outside this audit's evidence. No production secrets were printed or changed.
