# Easy hairstyle changes retain the finished photo's outfit

On a completed native portrait, the garment belongs to the head's `generatedOutfitTemplate`/existing placement rather than a separate suit layer. `confirmThaiHair` accepted that existing garment for male portraits but required `currentSuit` for females, blocking the Easy “สร้างรูปทรงนี้” button with an unnecessary suit-selection message.

The confirmation guard now accepts an existing completed head's `hairOutfitReference` for both genders. Processing already resolves the same current garment through `currentGuideOutfit`; no generation request, prompt, model, payment/eligibility rule, picker markup or first-upload workflow changes are needed. New uploads without an existing garment still require selecting a suit.

Verification: the new female regression failed before the one-line correction. All four new guard cases pass afterward (female retained outfit, male path, missing/new garment, and original/in-flight checks). Four browser cases at 1280/390 pixels use the actual App → Easy Mode → hair tile → Create controls, with no separate suit selected. Female/male each reach one synthetic generation boundary with the same original File, garment and hairstyle/source-job request options, with no page errors. No real AI, account or charge is used. The focused suite passes 27 tests; 27 checkout-continuity cases pass; four new guards join the release gate. Full release/build CI is required before merge.

The owner uploaded reference 80 again in base commit `cfc9d2f9` while this fix was in progress. That latest file is preserved; only its existing test digest was reconciled. No image file is included in this change.
