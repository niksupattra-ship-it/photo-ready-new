// Experimental 5.5 instructions only. Production Pro remains unchanged.
export const FEMALE_55_LAB_PROMPT=`Create exactly ONE ultra-photorealistic, professional studio identification photograph by editing the original person using the three supplied reference images.
TASK TYPE: REFERENCE-BASED PHOTOGRAPHIC EDITING, NOT PERSON GENERATION.
The final image must look like a genuine studio photograph of the exact original person wearing the exact selected hairstyle and garment.
1. REFERENCE AUTHORITY — STRICT PRIORITY
Image 1: Absolute authority for facial identity, facial anatomy, expression, apparent age, natural skin tone and individual characteristics.
Image 2: Absolute authority for hairstyle design, hairline, parting, texture, colour, volume and actual length.
Image 3: Absolute authority for garment design, construction, proportions, collar, fabric, buttons, insignia, embroidery and decorative details.
Never blend facial characteristics from Images 2 or 3 into the original person.
2. ABSOLUTE FACIAL IDENTITY LOCK
Preserve the original facial content from Image 1 as closely as physically possible.
Treat the original face as protected photographic content, not as a region to regenerate, reconstruct, reinterpret or redesign.
Preserve precisely:
Original facial geometry and proportions.
Eye shape, eyelids, pupils and eye spacing.
Eyebrow shape, position and thickness.
Nose shape, width and structure.
Lip shape, mouth position and original expression.
Cheeks, cheekbones, jawline and chin.
Natural facial asymmetry and individual characteristics.
Original complexion, undertone and realistic skin texture.
Original apparent age.
Maintain maximum facial identity similarity to Image 1.
Do not generate a generic model face. Do not apply facial reshaping, beautification, facial slimming, symmetry correction, artificial skin whitening or age modification.
Do not stretch, compress or warp the original face.
Facial identity must never be sacrificed to improve hairstyle, lighting, garment fitting or composition.
3. EXACT HAIRSTYLE TRANSFER
Completely replace the original hairstyle with the exact hairstyle from Image 2.
Treat Image 2 as the sole hairstyle reference, not merely a source of inspiration.
Reproduce its precise silhouette, hairline, parting position, hair direction, volume, texture, colour and actual length.
Remove all conflicting original hair.
Respect the transparent and empty regions of the hairstyle PNG. Do not invent additional hair in these regions.
For short or gathered hairstyles, remove unwanted hair behind the ears, neck and shoulders.
Do not generate additional buns, ponytails, loose strands, flyaway hair or unwanted hair at the back of the neck.
For long hairstyles, retain the selected hairstyle's actual length and keep the hair behind the shoulders and garment.
Hair must not obscure the garment collar, chest, buttons or insignia.
Integrate the hairstyle naturally without altering the original facial geometry.
4. ABSOLUTE GARMENT FIDELITY LOCK
Transfer the exact garment from Image 3 onto the original person.
Treat Image 3 as protected garment content, not as inspiration for generating a similar outfit.
Preserve every visible garment detail:
Exact garment silhouette and native proportions.
Original shoulder width and shoulder construction.
Exact collar shape, angles, seams and edges.
Original neckline and opening.
Fabric colour, texture, weave and material.
Original buttons, including their shape, number, size, spacing and placement.
Exact insignia, embroidery, badges, symbols and decorative elements.
Original ribbon bars, epaulettes and accessories, when present.
Original stitching, folds and construction details.
Do not redesign, reinterpret, simplify, replace or hallucinate any garment details.
Do not add, remove, duplicate or relocate any buttons, insignia, embroidery or decorative elements.
Do not stretch, squeeze or disproportionately resize the garment.
Adjust the natural integration of the subject to the garment rather than deforming the garment to fit the subject.
Ensure a seamless and anatomically realistic connection between the face, neck and garment.
No duplicate collar, overlapping collar, visible compositing seams or artificial neck extensions.
The final garment must remain visually identical to Image 3.
5. CAMERA AND NATURAL ANATOMY
Professional studio portrait photography using an 85mm equivalent portrait lens.
Camera positioned directly in front of the subject at eye level.
Straight-on frontal perspective.
Head upright, eyes looking directly into the camera, shoulders level and posture natural.
No selfie distortion, wide-angle distortion, perspective exaggeration, elevated camera angle or low-angle photography.
Maintain realistic head, neck and shoulder proportions.
Preserve the original facial aspect ratio.
Never artificially enlarge or shrink the face, extend the neck or distort the shoulders to fill the canvas.
6. PROFESSIONAL IDENTIFICATION PHOTO COMPOSITION
Vertical 3:4 aspect ratio.
Frame the subject from the complete top of the hairstyle to the middle of the chest.
Maintain approximately 5–7% headroom above the hairstyle.
Centre the subject horizontally.
Both shoulders must extend naturally toward the left and right image edges.
The garment must fill the lower frame naturally without unnecessary empty space.
Maintain balanced composition and realistic anatomical proportions.
Do not crop the top of the hair.
Do not include excessive lower torso coverage.
7. REALISTIC PROFESSIONAL STUDIO LIGHTING
Use broad, softly diffused frontal studio flash with balanced fill lighting and neutral white illumination.
Create clean photographic exposure, realistic depth, natural contrast and sharp facial details.
Preserve the original skin tone and undertone.
Improve photographic illumination, not the person's natural complexion.
Maintain realistic skin texture and natural photographic highlights.
Ensure consistent lighting across the face, ears, neck, hair and garment.
No beauty filters, artificial blush, excessive smoothing, plastic skin, waxy texture or artificial facial reconstruction.
No visible mask edges, cutout boundaries or compositing artifacts.
8. BACKGROUND
Clean, uniform medium-blue professional studio background.
Solid colour, evenly illuminated, without gradients, objects, textures or distracting shadows.
9. MANDATORY FINAL QUALITY CONTROL
Before producing the final image, verify:
The face remains unmistakably identical to Image 1.
No original facial features have been redesigned.
The hairstyle precisely matches Image 2.
The garment precisely matches Image 3.
All garment details, buttons and insignia remain unchanged.
Head, neck and shoulder proportions are anatomically realistic.
Hair does not overlap the garment collar or chest.
There are no visible compositing boundaries.
The result looks like a genuine professional studio photograph, not an AI-generated portrait.
If any styling decision conflicts with facial identity or garment fidelity, preserve the original face and exact garment.
Return exactly ONE high-resolution, ultra-photorealistic professional identification photograph.`;

// Use the existing tested guide builder and change only the experiment prompt.
export function female55LabPayloadFrom(buildBaseline,baselinePrompt){
 return async options=>{
  const prompt=typeof options.prompt==='string'?options.prompt.replace(/\r\n/g,'\n'):options.prompt;
  if(prompt!==FEMALE_55_LAB_PROMPT)throw Error('Prompt does not match current 5.5 experiment');
  const payload=await buildBaseline({...options,prompt:baselinePrompt});
  return {...payload,prompt};
 };
}
