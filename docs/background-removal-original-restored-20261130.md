# Restore only the original background removal — 2026-11-30

The owner requested returning to the method before the latest background-removal change, while keeping all other updates. This selectively reverses PR #331's runtime changes on top of PR #332; it does not revert the website to an earlier release.

- Restore `modnetRemoveBackground` and the original-RGB/alpha restoration to their pre-PR #331 implementation from `4410da4`. The matting model predicts alpha; original native RGB is retained, including translucent boundary pixels. Keep the original guided-alpha option and production `refine:false` calls.
- Remove the added white-fringe unmixing helper, its diagnostic script/tests and its health/response revision fields.
- Keep the current original Thai watermark, duplicate-overlay suppression, paid clean delivery, payment rules, male collar-pin reduction, editor, generation prompts/models and framing code unchanged.

Verification checks byte equality of the active matting function and female restoration against the pre-PR #331 source, and byte equality of the watermark/editor files against the latest main. Two runtime tests exercise actual MODNet RGBA packing and original-RGB restoration with fractional-alpha fixtures: every original RGB sample and supplied alpha sample remains exact. The focused matting/watermark/protected-delivery suite passes 13 cases. The current release suite and production build remain the release gates.

No customer records, payments, AI credits or existing stored photographs are changed by the rollback. New background-removal operations use the restored method; previously generated files are not rewritten.
