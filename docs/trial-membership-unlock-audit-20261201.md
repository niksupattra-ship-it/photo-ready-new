# Trial → membership → paid clean download audit

Audited production base: `d540beacfff26a43c12fa2a4154b48d9f4ac2ff5` (PR #338).
The requested scope is functional verification and bug fixes, preserving the current visible website, original watermark, prompts and image pipeline.

## Reproduced defect and repair

On the current Thai homepage, an authenticated customer with a valid local purchase draft and pending PromptPay receipt could reload and become stranded on the welcome page. The recovery banner exists inside the older information/English section, which the current Thai landing does not render. The draft and server purchase were retained, but the customer had no visible recovery action on this entry page. A browser regression reproduced this with the current App, IndexedDB draft, account and pending receipt: no editor was restored within 15 seconds and there were no page errors.

An effect now resumes an owned checkout through the **existing** `resumeStoredCheckout` handler when the Thai homepage has no current photo, editor, active QR or authentication/checkout operation. This handler rereads the stored draft and provider status through the existing API, checks account/work identity and restores the same editor/dialog. A paid receipt uses the existing rights verification and clean-output delivery; an unpaid receipt reuses its QR; canceled receipts restore the draft and existing package dialog. The effect deduplicates each authenticated-session/receipt pair. English retains its existing recovery button.

The change adds no JSX, styles, buttons, wording, watermark or image operations. Normal Thai homepage screenshots at 390 and 1440 pixels were compared with the same build after removing only the new recovery effect in the test response: both were pixel-identical. The account and active-work guards are covered by executable Node tests.

## Completed verification

- **16 integrated HTTP/SQL/PNG checks** using the production route bodies, actual auth/payment/job/download-policy SQL, salted password/session crypto and original server watermark renderer against an isolated PGlite database. For both 99/159: guest trial is marked and clean access denied; registration creates a working session; claiming the preview retains its unpaid state; duplicate registration is safe; unpaid QR polling does not grant rights; copied wallet/foreign account cannot read or settle; successful simulated provider settlement returns the exact original PNG bytes; a new login retains the purchase; repeated settlement stores one receipt; another original stays marked. Two local provider creations, zero real charges/accounts.
- **Six browser reload cases**: phone/desktop × pending/paid/canceled receipts restore the owned draft in the current Thai App without a new payment or AI request, and with zero page errors.
- **Eight browser account/checkout cases**: Thai/English × phone/desktop × login/register. Actual controls accept browser autofill, deduplicate clicks, recover a failed signup and create one local QR or inert USD redirect. No real provider contact.
- **Eight watermark browser configurations**: phone/desktop, Easy/Studio, protected server pixels/legacy DOM watermark. The original Thai watermark appears once, without the old additional English watermark.
- **Protected-output browser checks**: paid edited pixels match the clean control after erase, paint, warp, expansion and movement; saved edits, Undo/Redo and local skin strength/reset survive clean replacement; PNG/PDF match clean controls; one credit is redeemed; failed clean reads preserve edits and retry without repurchase; late previous-account responses are ignored.
- **Download-preview browser checks**: Thai/English, phone/desktop. Watermarked preview comes before payment, crop/zoom/size/PDF copies survive recovery, the final paid download is clean, repeated settlement emits no second download, credit redemption happens once at final confirmation, and archives receive PNG rather than PDF. The Thai fixture follows automatic recovery; English still clicks its existing recovery button.
- **19 focused Node regressions** passed, including four new automatic-recovery cases; **27 checkout-continuity scenarios** passed. The four new cases are part of the release gate.
- Local production-client build and diff checks passed. Full release/build CI is required before merge.
- Railway reported the live app online, one running replica, zero crashed replicas, warnings or failed deployments in the preceding 24-hour window at the start of this audit.

## Limits and scope

The integrated gateway and browser payment responses are local fixtures. This proves the application's validation, storage, permissions and delivered pixels under those responses; it does not verify an actual bank/card transaction or email arrival. No production customer account, payment, credit, entitlement, secret or image was created or changed for testing. The PGlite connection adapter serializes transactions and does not reproduce native multi-process PostgreSQL scheduling. Runtime-log reading is not available through the current Railway connector.
