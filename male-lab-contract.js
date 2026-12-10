import {RUNWAY_MALE_FLASH_PROMPT} from './runway-portrait-prompts.js';
// Browser-safe shared male composite contract. Both lab and live AI outfit use these exact prompts.
export const MALE_LAB_PROCESS_VERSION='male-composite55-flash50-guide95-v1';
export const MALE_FEMALE_STYLE_GUIDE_REVISION='male-lab-female-layout-v1';
export const MALE_LAB_PROMPT=`Use the supplied composite portrait as the sole input. Return exactly ONE authentic, photorealistic studio ID portrait. Perform localized photographic compositing only. This is NOT a full-image regeneration task.

**ABSOLUTE GARMENT PROTECTION — HIGHEST PRIORITY**

Treat the entire clothing region as immutable, read-only source pixels. Copy the supplied garment directly without generating, interpreting, reconstructing or enhancing any part of it.

All clothing pixels below the skin-to-clothing boundary must remain unchanged.

Preserve every existing garment detail and every empty fabric area exactly as supplied. Empty areas must remain empty. Plain fabric must remain plain.

The absence of a detail in the source explicitly prohibits its creation.

ZERO additional symbols, decorations, patterns, accessories or markings are permitted anywhere on the garment.

Never complete, correct or improve any uniform according to learned knowledge, official conventions or expected appearance.

Do not infer any missing garment details from existing accessories.

Preserve the exact original number, shape, size, position, orientation, colors and appearance of all existing accessories.

Do not redraw, replace, duplicate, remove or modify any existing clothing detail.

These restrictions override all photographic realism and enhancement instructions.

**ABSOLUTE GARMENT GEOMETRY LOCK**

Preserve the exact garment silhouette, shoulder width, shoulder slope, torso width, sleeve width, collar shape, collar height, lapels, seams, buttons, pockets, pocket flaps, fabric colors, texture and shading.

Preserve all existing shoulder boards and accessories exactly as supplied.

Do not shift, resize, rotate, stretch, compress, warp, redraw, retailor or regenerate the garment.

Do not change the clothing position or proportions relative to the face or canvas.

**ABSOLUTE FACIAL IDENTITY LOCK**

Preserve the original facial identity, facial geometry, facial width, facial length, forehead, temples, cheeks, jawline, chin, eyes, eyelids, gaze, catchlights, eyebrows, nose, lips, ears, facial hair and expression exactly.

Preserve original complexion, natural facial asymmetry, skin texture and distinguishing characteristics.

Never beautify, reshape, reconstruct, slim, widen, stretch, compress or regenerate the face.

**NATURAL PHOTOREALISTIC HAIRSTYLE**

Faithfully reproduce the supplied hairstyle with natural photographic realism.

Preserve its exact silhouette, hairline, parting, crown height, volume, density, strand direction and side contours.

Treat the supplied hair outline as a fixed boundary.

Maintain soft, naturally flowing hair strands, realistic texture, subtle dimensional depth and controlled reflections.

Avoid stiff hair, helmet-like shapes, synthetic strands and artificial gloss.

Never change the hairstyle, increase its volume or extend its length.

**ABSOLUTE NO EXTRA HAIR**

Remove residual original hair outside the supplied hairstyle boundary.

Never generate additional scalp hair behind the ears, behind the jawline, behind the neck or along either side of the neck.

Keep the visible neck completely free of scalp hair.

No dangling strands, side extensions, baby hairs or flyaways outside the guide.

**RESTRICTED LOCAL EDITING AREA**

Edit only the necessary hair-to-skin transitions, missing forehead skin and flat neck placeholder.

Fill missing forehead skin by matching adjacent original skin without touching the eyebrows or changing facial geometry.

Complete the neck placeholder with natural anatomical shading and matching skin texture.

Remove white gaps, cutout edges, floating borders and hard composite seams.

Blend the skin-to-clothing boundary from the skin side only. Never modify garment pixels to achieve blending.

**ABSOLUTE COMPOSITION LOCK**

Preserve the original canvas, framing, head position, face scale, body proportions, clothing scale, background, lighting, exposure and colors.

Do not crop, zoom, reposition, tilt or rescale`;
export const MALE_LAB_FLASH_PREVIOUS_PROMPT=`Transform the supplied portrait into exactly ONE authentic, professionally photographed and expertly retouched studio ID photograph.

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
export const MALE_LAB_FLASH_PROMPT=RUNWAY_MALE_FLASH_PROMPT;
export const MALE_LAB_GUIDE_SCALE=1.027425;
// Leave a small opening above the face instead of lowering hair into the forehead.
// The shared .162 crown lift minus .142 raises only the hair by 2% of face height.
export const MALE_GUIDE_HAIR_DOWN=.142;
export const MALE_GUIDE_HAIR_SCALE=1.12;
export const MALE_GUIDE_NECK_RISE=.02;
export const usesMaleLabProcess=fields=>fields?.maleLabProcessVersion===MALE_LAB_PROCESS_VERSION&&fields?.portraitMode==='male'&&fields?.portraitComposition==='en-outfit-body-v1'&&(fields?.thaiOutfitAiVersion==='th-full-outfit-ai-v1'||fields?.interfaceLanguage==='en')&&fields?.keepCurrentHair!=='1'&&!fields?.preserveHairJobId;
export const MALE_GUIDE_REVISION='male-reference-png-ear-crown-coverage-v24-preserve-source-ears';
// Change result reuse when the prompt changes while preserving the lookup key
// of a submitted job that may still be finishing.
export const maleLabCacheRevision=(enabled,gender,{forSubmission=false}={})=>gender!=='male'?[]:enabled
 ?[MALE_LAB_PROCESS_VERSION,forSubmission?'male-reference-png-ear-crown-coverage-v23-selected-reference-only':MALE_FEMALE_STYLE_GUIDE_REVISION,'male-55-temples-ears-neck-v4','male-lab-live-parity-v4-flash-rear-hair',...(forSubmission?[]:['male-55-garment-protection-local-composite-v4','male-flash-soft-frontal-studio-v2'])]
 :[MALE_GUIDE_REVISION];
