# Supplied female 5.0 Flash finishing prompt

The complete uploaded `ข้อความที่วาง.txt` is now the exact value of `PRODUCTION_LAB_FLASH_PROMPT`, without shortening, added instructions, whitespace normalization or paragraph rewriting. UTF-8 length: 5,944 bytes. SHA-256: `6986d27c81161aab1f90e879509c96d813f89f27c014cf047b6b99bdb0fe5e5b`.

Current female live generation and hair changes (including Easy/Studio), the shared Flash finisher and the production experiment now use the same value. The separate outdated `FEMALE_EXPERIMENT_FLASH_PROMPT` copy was removed; the experiment imports the canonical constant. The experiment's `/api/female-production-lab/flash-prompt` endpoint and the outgoing second provider request are checked against that constant.

No 5.5 prompt, model, image count, output size, garment/framing calculation, UI, payment rule or male prompt was changed. Existing female finishing still sends only the completed 5.5 portrait to `dola-seedream-5-0-flash-260915`. Male generation retains its explicit `MALE_LAB_FLASH_PROMPT`. Routes without a Flash finishing pass do not acquire an extra generation or cost.

The cache fingerprint already derives from the actual Flash text. It changed from `female-prompt-4685021441c27773` to `female-prompt-6b74d43b44a085dc`; new generation/submission/history keys therefore cannot reuse the previous prompt's pixels. Existing stored photographs are not retroactively modified.

Validation: exact string comparison against the uploaded file and its hash passed; 37 focused prompt/provider-route/guide/cache tests passed; eight prompt/cache tests and 27 checkout-continuity scenarios passed; local client build passed. Provider requests are fixture responses, with no real AI, charges or customer writes. Full release/build CI runs before merge.
