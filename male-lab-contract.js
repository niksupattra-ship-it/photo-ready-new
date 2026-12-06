import {RUNWAY_MALE_FLASH_PROMPT} from './runway-portrait-prompts.js';
// Browser-safe shared male composite contract. Both lab and live AI outfit use these exact prompts.
export const MALE_LAB_PROCESS_VERSION='male-composite55-flash50-guide95-v1';
export const MALE_LAB_PROMPT=`Use the single supplied composite guide to produce one realistic ID photograph. Preserve the original lighting, exposure, colors, and highlights throughout the image.
Preserve the original garment exactly as shown in the supplied composite guide. Treat the existing garment as fixed source artwork. Do not regenerate, redesign, complete, or modify any garment region.
Preserve the selected hairstyle, original parting, crown height, volume, strand direction, and hairstyle structure.
Use the person's forehead, temples, and visible ear contours to fit the selected hairstyle naturally to the existing head.
Where the side hair flares outward or overlaps a visible ear, bring only that section slightly inward and tuck it naturally behind the upper ear rim.
Keep both visible ears and earlobes exposed. Preserve their original shape, size, and position.
Blend the temple hair into short, natural sideburns positioned just in front of each ear.
Remove long pointed hair pieces extending onto the cheeks beside the ears.
Keep the fringe clear of both eyes and preserve the original eyebrow shape.
Preserve the exact original hair characteristics. Straight hair must remain straight. Curved or wavy hair must retain its existing curvature and wave pattern. Do not introduce new curves, waves, curls, or changes in strand direction.
Refine only the internal photographic texture of the existing hair. Render fine, delicate, realistic individual hair strands with soft tonal transitions, subtle strand separation, natural highlights, and realistic photographic depth.
Make the hair appear naturally soft and smooth without creating additional volume or changing the selected hairstyle design.
Avoid stiff, rigid, artificial, plastic-like, overly sharp, clumped, or wig-like hair textures.
Do not generate additional hair strands, baby hairs, fine hairline hairs, flyaways, stray hairs, loose strands, or wisps anywhere.
Do not create additional hair behind either ear, below the earlobes, across the neck, shoulders, garment, or background.
Fill any white cutout gap beneath the hairline with adjacent forehead skin up to the existing hair edge.
Fill missing skin around the ears only within the cutout gaps.
Preserve the original face, eyebrows, eyes, nose, lips, gaze, catchlights, expression, jawline, ears, mustache, and beard.
Complete any flat neck patch using the adjacent skin as reference.
Make the existing neckline sit naturally against the neck while preserving its exact opening, shape, and layer order.
Retain every visible garment detail, the original proportions, framing, and background.
ABSOLUTE GARMENT SOURCE LOCK: Only the currently selected garment visible in the supplied guide is authorized. Preserve its exact original design, geometry, color, lighting, fabric texture, and all existing details. Never carry over any collar pin, badge, ribbon bar, medal, nameplate, shoulder insignia, embroidery, button or other accessory from an earlier outfit. Preserve the exact number, shape, size and position of existing garment details. Keep every undecorated collar, lapel, pocket and chest area undecorated. Never infer or complete uniform decorations based on convention. Do not add, remove, redraw, or modify any part of the supplied garment.
Return one finished photograph.`;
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
export const MALE_GUIDE_REVISION='male-reference-png-ear-crown-coverage-v22-extended-neck';
// Change result reuse when the prompt changes while preserving the lookup key
// of a submitted job that may still be finishing.
export const maleLabCacheRevision=(enabled,gender,{forSubmission=false}={})=>gender!=='male'?[]:enabled
 ?[MALE_LAB_PROCESS_VERSION,MALE_GUIDE_REVISION,'male-55-temples-ears-neck-v4','male-lab-live-parity-v4-flash-rear-hair',...(forSubmission?[]:['male-55-garment-source-lock-v1','male-flash-high-key-v1'])]
 :[MALE_GUIDE_REVISION];
