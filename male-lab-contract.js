// Browser-safe shared male composite contract. Both lab and live AI outfit use these exact prompts.
export const MALE_LAB_PROCESS_VERSION='male-composite55-flash50-guide95-v1';
export const MALE_LAB_PROMPT=`Edit the single supplied composite guide into one photorealistic male studio ID portrait. Preserve the person, clothing, background, and framing. Fit the selected hair to the person's actual head and restore the exposed neck.

1. FIT THE HAIR TO THE TEMPLES AND EARS
Use the person's forehead, temples, and visible ear contours in the guide to fit the hair. Preserve the original face and both ears at their exact positions and sizes.

Keep the selected hairstyle recognizable. Preserve its center part, swept fringe, wave direction, and natural asymmetry. Treat the hair placement in the guide as a starting point. Where the side hair flares outward or overlaps a visible ear, bring that section slightly inward and tuck it behind the upper ear rim. Keep the visible ear skin and earlobes exposed on both sides. Preserve natural differences between the two ears.

Make the side hair follow the contour of the head above the ears. Blend the temple hair into short, natural sideburns that sit just in front of each ear. Remove the long pointed pieces that extend down onto the cheek beside the ear. Keep the fringe clear of both eyes and preserve the original eyebrow shape. Limit these adjustments to the hair. Keep the person's facial geometry, ear shape, skull size, and head position fixed.

Blend the roots into the forehead and temples with a soft, irregular transition. Keep the crown's natural lift and show subtle depth at the center part. Render softly separated groups of strands with subdued highlights. Avoid bulky sides, hard cutout edges, duplicate hairlines, and glossy plastic texture.

2. RESTORE THE EXPOSED NECK
Fill the white or transparent cutout immediately beneath the jaw with continuous, visible neck skin. Confine the repair to the opening between the underside of the chin and the inner edges of the existing shirt collar. Match the skin tone, texture, and lighting of the face. Add a soft contact shadow directly beneath the chin and let the neck meet the original collar edge cleanly. Preserve the jawline, chin position, collar height, collar tips, and tie knot. Leave no white gap between the chin and the neck.

3. PRESERVE THE PERSON AND THE GARMENT
Preserve the original eyes, eyebrows, nose, lips, cheeks, jawline, chin, ears, mustache, beard, skin tone, expression, and gaze. Keep the original head scale and framing. Do not add makeup or reshape the face.

Treat the visible garment in the guide as fixed source artwork. Preserve the shoulder width and slope, torso length, collar, tie, lapels, seams, fabric texture, pockets, buttons, epaulettes, and all visible insignia in their original positions and sizes. Keep plain areas plain on both sides. Never infer rank or add matching pins, badges, ribbons, medals, nameplates, or other accessories.

Before returning the image, check that the hair follows the temples, the visible ear rims are clear, and the neck connects naturally from the chin to the original collar.

Return one finished photograph.`;
export const MALE_LAB_FLASH_PROMPT=`Transform the supplied portrait into exactly ONE authentic, professionally photographed and expertly retouched studio ID photograph.

Perform photographic retouching only, not facial regeneration.

LOCAL REAR HAIR CLEANUP — REQUIRED

Inspect both sides of the portrait from the bottom of each earlobe down to the original collar edge. Remove all visible scalp hair that protrudes from behind either ear into this area, including a continuous dark strip, pointed tip, or narrow sliver along the outer jaw or neck. Remove the full visible strip even if it is already present in the supplied portrait.

Where the removed hair covered the neck, restore matching skin within the original neck contour. Where it extended outside that contour, restore the adjacent background. Keep the original earlobes, jawline, neck width, and collar edge in place. Preserve the front hairline, forehead, temples, and hair above the earlobes. This cleanup is the only permitted change to scalp hair.

UNIFORM STUDIO FLASH LIGHTING — HIGHEST PRIORITY FOR SKIN LIGHTING

Illuminate the face, ears and neck with soft, even, front-facing studio flash lighting.

Treat the entire skin region — forehead, temples, eye area, cheeks, nose, mouth area, chin, jawline, ears and neck — as one continuous exposure zone.

Make the facial brightness uniform and balanced across all areas. Match the brightness and tonal value of all skin regions so no part of the face or neck appears noticeably whiter, darker, brighter or duller than another.

Eliminate uneven whitening, patchy brightness, hot spots and localized over-bright areas.

Do not create a brighter forehead, brighter cheeks, brighter nose bridge or a darker neck. Keep exposure consistent from forehead to chin and from face to neck.

Fill shadows gently and evenly around the eye sockets, under the eyes, beside the nose, around the mouth, beneath the jaw and across the neck.

Preserve soft natural depth only. Keep shading extremely subtle and smooth, without obvious contrast boundaries.

Maintain controlled highlights and natural colour balance. Avoid overexposure, blown highlights, washed-out skin, artificial glow or milky white patches.

Increase brightness only in a controlled photographic way, while preserving the original natural skin tone and undertone.

Do not whiten the complexion artificially. The goal is even illumination, not lighter skin colour.

HIGH-END PHOTOGRAPHIC RETOUCHING

Simulate professional Photoshop frequency separation and subtle micro dodge and burn.

Correct digital roughness, artificial grain, harsh microcontrast, compression artifacts and uneven texture introduced by previous image processing.

Refine colour and luminosity separately from texture.

Keep the skin texture soft, realistic and photographic, with subtle low-contrast pores. Do not invent extra pores, bumps, roughness or synthetic texture.

Avoid plastic skin, waxy smoothing, excessive sharpening and mask-like effects.

Remove visible moustache, beard and stubble while preserving the original lip shape and chin anatomy.

PRECISION EYEBROW CORRECTION

Preserve the original eyebrow shape, thickness, length, arch, position and natural colour.

Fill sparse, broken or missing eyebrow areas only where needed so the eyebrows appear even, neat and continuous within their original natural shape.

Restore missing eyebrow hairs with subtle, realistic, hair-like detail.

Match the original hair direction, density and colour.

Do not redraw, reshape, over-darken, enlarge or stylize the eyebrows.

PHOTOGRAPHIC DETAIL CONTROL

Maintain natural optical sharpness in the eyes, eyebrows, eyelashes, nostrils and lips.

Keep skin detail soft and photographic while preserving clarity in the facial features.

Avoid uniform sharpening across the whole face.

Use realistic camera-like tonal rendering, smooth highlight roll-off and neutral colour balance.

ABSOLUTE FACIAL IDENTITY LOCK

Preserve the exact original person, facial geometry, proportions, eyebrows, eyes, eyelids, nose, lips, cheeks, jawline, chin, apparent age, gaze and expression.

Do not regenerate, reconstruct, reshape, stretch, compress or reinterpret facial features.

Preserve natural facial asymmetry and individual characteristics.

ABSOLUTE HAIRSTYLE LOCK

Outside the rear hair cleanup area below the earlobes, keep the supplied hairstyle completely unchanged. Preserve the exact front hairline, its contact with the forehead, parting, hair volume, strand placement, and silhouette above and around the ears.

Do not add, remove, extend, relocate or regenerate scalp hair outside the specified cleanup area. Do not introduce bangs, wisps, flyaways or additional strands. Keep the original hairline-to-forehead transition intact.

ABSOLUTE NO-NEW-INSIGNIA RULE — HIGHEST PRIORITY FOR CLOTHING

The supplied portrait's garment is protected photographic content. Do not generate, enhance, complete, infer or reinterpret any garment region. Keep each undecorated collar side, lapel, pocket and chest area completely undecorated. Do not add matching collar pins or any badge, crest, emblem, medal, ribbon, nameplate, extra button or ornament, even when customary for the uniform. Existing shoulder boards and buttons do not authorize additions elsewhere. Preserve all existing garment pixels, seams, colour, embroidery and insignia without alteration.

ABSOLUTE GARMENT AND COMPOSITION LOCK

Preserve the original clothing, fabric, collar, seams, buttons, insignia, accessories, body proportions and framing exactly as supplied.

Apply lighting and photographic retouching only to the face, ears and neck skin, blending naturally and evenly. Preserve the background everywhere except where the removed hair must be replaced with matching background. Keep the entire garment outside the edit area.

FINAL PHOTOGRAPHIC QUALITY

The finished image must resemble a professionally photographed and professionally retouched DSLR studio ID portrait.

Prioritize uniform facial and neck illumination, even exposure, natural skin tone, smooth tonal consistency, neat eyebrow restoration and absolute identity preservation.

The result must not look patchy, unevenly whitened, overexposed, AI-generated, digitally painted or synthetically reconstructed.

Before returning the image, check both sides independently. No rear scalp hair may remain visible between the bottom of either earlobe and the collar. The original front hairline and garment details must match the supplied portrait.

Return exactly ONE finished photograph.`;
export const MALE_LAB_GUIDE_SCALE=1.027425;
// Leave a small opening above the face instead of lowering hair into the forehead.
// The shared .162 crown lift minus .142 raises only the hair by 2% of face height.
export const MALE_GUIDE_HAIR_DOWN=.142;
export const MALE_GUIDE_HAIR_SCALE=1.12;
export const MALE_GUIDE_NECK_RISE=.02;
export const usesMaleLabProcess=fields=>fields?.maleLabProcessVersion===MALE_LAB_PROCESS_VERSION&&fields?.portraitMode==='male'&&fields?.portraitComposition==='en-outfit-body-v1'&&(fields?.thaiOutfitAiVersion==='th-full-outfit-ai-v1'||fields?.interfaceLanguage==='en')&&fields?.keepCurrentHair!=='1'&&!fields?.preserveHairJobId;
export const MALE_GUIDE_REVISION='male-reference-png-ear-crown-coverage-v19';
export const maleLabCacheRevision=(enabled,gender)=>gender!=='male'?[]:enabled
 ?[MALE_LAB_PROCESS_VERSION,MALE_GUIDE_REVISION,'male-55-temples-ears-neck-v4','male-lab-live-parity-v4-flash-rear-hair']
 :[MALE_GUIDE_REVISION];
