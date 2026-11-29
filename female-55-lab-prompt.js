import sharp from 'sharp';
// Experimental 5.5 instructions only. Production Pro remains unchanged.
export const FEMALE_55_LAB_PROMPT=`Create exactly ONE ultra-photorealistic professional studio identification photograph by refining the supplied composite reference image.
TASK TYPE: PHOTOGRAPHIC COMPOSITE REFINEMENT, NOT PERSON GENERATION.
1. REFERENCE AUTHORITY
The supplied composite image is the absolute reference for facial identity, eye appearance, gaze, expression, hairstyle and garment.
Transform the assembled reference into a genuine studio photograph while preserving its original photographic content.
2. FACIAL IDENTITY PRESERVATION
Preserve the exact original person, including facial geometry, facial proportions, eyebrows, eyes, nose, lips, cheeks, jawline, chin, apparent age, natural complexion and individual characteristics.
Treat the original face as protected photographic content.
Do not regenerate, reconstruct, beautify, reshape, stretch, compress or reinterpret the face.
Preserve natural facial asymmetry and the original expression.
3. EYE IDENTITY AND GAZE PRESERVATION — HIGHEST PRIORITY
Preserve the original eyes and their authentic expression exactly as shown in the reference image.
Maintain:
Original eye shape, size and spacing.
Original eyelid contours, folds and opening.
Original iris colour, texture and diameter.
Original pupil size and position.
Original gaze direction and focus.
Original inner and outer eye corners.
Original eyebrow shape and position.
Original natural eye asymmetry.
Original emotional expression and characteristic gaze.
Preserve the authentic character of the person's eyes.
Do not regenerate, enlarge, reshape, brighten or artificially enhance the eyes.
Do not modify the eyelids, iris patterns, pupil positions or original gaze.
Preserve natural eye reflections, with only subtle lighting adjustments necessary for consistent studio illumination.
The eyes must retain the same identity, expression and recognizable gaze as the original photograph.
4. EXACT HAIRSTYLE PRESERVATION — NO ADDITIONAL HAIR STRANDS
Preserve the exact hairstyle from the supplied reference, including its silhouette, hairline, parting, texture, colour, volume and actual length.
Naturally integrate the hair with the forehead, temples, ears and scalp.
Remove visible compositing edges without changing the hairstyle.
Keep hair behind the shoulders and garment.
Strictly preserve the original hairstyle boundaries and silhouette.
Do not generate any additional loose hair strands, baby hairs, flyaway hairs, wisps, side strands, face-framing strands or stray hairs.
Do not introduce any new hair around the forehead, temples, eyebrows, cheeks, ears, jawline or neck.
All hair must remain within the existing hairstyle silhouette. Preserve all original hair-free areas.
Do not create loose strands to make the hairstyle appear more natural. Achieve photographic realism through existing hair texture, lighting and natural boundary integration only.
Do not add unwanted hair, buns, ponytails or loose strands behind the neck.
Hair must not cover the garment collar, chest or insignia.
5. EXACT GARMENT PRESERVATION
Preserve the exact garment from the supplied reference image.
Maintain its original silhouette, native proportions, shoulder structure, collar construction, neckline, fabric texture, colour, seams, buttons, embroidery, insignia and decorative details.
Do not redesign, replace, simplify, stretch or distort the garment.
Do not add, remove, duplicate or relocate any garment details.
Preserve the original collar geometry and all visible construction details.
No duplicate collars or artificial fabric layers.
6. PHOTOREALISTIC COMPOSITE REFINEMENT
Convert artificial neck placeholders into realistic photographic skin with natural anatomy, skin texture and consistent complexion.
Create a seamless connection between the original face, neck, hair and garment.
Remove visible cutout boundaries, artificial gaps, hard edges and compositing artifacts.
Create natural contact shadows beneath the chin, around the hairline and along the garment collar.
Do not alter the original face or eyes while refining these surrounding regions.
7. CAMERA AND NATURAL ANATOMY
Professional studio photography using an 85mm equivalent portrait lens.
Camera directly in front of the subject at eye level.
Straight-on frontal perspective, upright head and level shoulders.
Preserve the original natural gaze.
No selfie distortion, wide-angle distortion or exaggerated perspective.
Maintain natural head, neck and shoulder proportions.
Preserve the original facial aspect ratio.
Never artificially enlarge or shrink the face, lengthen the neck or distort the garment.
8. PROFESSIONAL IDENTIFICATION PHOTO COMPOSITION
Vertical 3:4 aspect ratio.
Frame the subject from the complete top of the hairstyle to the middle of the chest.
Maintain approximately 5–7% headroom above the hairstyle.
Centre the subject horizontally.
Both shoulders extend naturally toward the left and right image edges.
The garment fills the lower frame naturally.
Remove excessive empty space through overall reframing rather than anatomical deformation.
Do not crop the top of the hairstyle.
9. PROFESSIONAL STUDIO LIGHTING
Use broad, softly diffused frontal studio flash with balanced fill lighting and neutral white illumination.
Maintain realistic photographic depth, natural contrast and sharp facial details.
Preserve the original natural skin tone, undertone and skin texture.
Maintain authentic eye reflections and the original expression.
Ensure consistent illumination across the face, eyes, ears, neck, hair and garment.
No artificial skin whitening, beauty filters, excessive smoothing, plastic skin or artificial facial reconstruction.
10. BACKGROUND
Clean, uniform medium-blue professional studio background.
Solid colour, evenly illuminated, without gradients, textures or distracting shadows.
11. FINAL QUALITY PRIORITY
Prioritize the following in order:
Exact facial identity and original eye expression.
Original gaze and individual facial characteristics.
Exact garment design and details.
Exact hairstyle.
Natural photographic integration.
Professional lighting and composition.
Preserve fine facial and eye details at 1.5K output resolution without artificial sharpening or invented textures.
The result must look like a genuine professional studio photograph of the original person, not an AI-generated replacement.
Return exactly ONE ultra-photorealistic professional identification photograph.`;

// Lab only: send the complete composite as the sole provider reference.
export function female55LabPayloadFrom(buildBaseline,baselinePrompt){
 return async options=>{
  const guide=options.files?.guide?.[0]?.buffer;
  if(guide){
   if(options.files.person?.length||options.files.hair?.length||options.files.outfit?.length)throw Error('Composite guide must be the only uploaded image');
   const meta=await sharp(guide,{limitInputPixels:33554432}).metadata();
   if(meta.format!=='png'||meta.width!==1536||meta.height!==2048)throw Error('Expected complete 1536×2048 PNG guide');
   return {model:'dola-seedream-5-5-261028',prompt:FEMALE_55_LAB_PROMPT,image:['data:image/png;base64,'+guide.toString('base64')],size:'1.5K',output_format:'png',response_format:'b64_json',watermark:false};
  }
  const prompt=typeof options.prompt==='string'?options.prompt.replace(/\r\n/g,'\n'):options.prompt;
  if(prompt!==FEMALE_55_LAB_PROMPT)throw Error('Prompt does not match current 5.5 experiment');
  const payload=await buildBaseline({...options,prompt:baselinePrompt});
  if(!Array.isArray(payload.image)||payload.image.length!==3)throw Error('Missing composite guide');
  return {...payload,prompt,image:[payload.image[0]],size:'1.5K'};
 };
}
