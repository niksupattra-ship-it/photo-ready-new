// Experimental 5.5 instructions only. Production Pro remains unchanged.
export const FEMALE_55_LAB_PROMPT=`Create exactly ONE photorealistic, professional studio identification portrait using the three supplied reference images.

REFERENCE AUTHORITY
Image 1: The original person and the master guide. Preserve this person’s exact facial identity, facial anatomy, expression, apparent age, natural complexion, head size, chin position, neck length, shoulder width, garment placement and overall framing.
Image 2: The selected hairstyle PNG. Use only its hairstyle design, hairline, parting, texture, colour, volume and actual length.
Image 3: The selected garment PNG. Use only the exact garment shown in this image, including all plain and undecorated areas.

STRICT FACIAL IDENTITY LOCK
Treat the face in Image 1 as existing photographic content to preserve, not a face to redesign or recreate.
Preserve the original eyes, eyelids, eye spacing, eyebrows, nose, lips, cheeks, jawline, chin, ears and natural facial asymmetry.
Do not beautify, idealize, reconstruct, slim, stretch, compress or replace the face.
Do not substitute a generic model face.
Facial identity takes priority over hairstyle, garment, lighting and composition.

CAMERA AND POSTURE
Use a professional studio camera with an 85mm equivalent portrait lens.
Camera position: directly in front of the subject at eye level.
No selfie perspective, no wide-angle distortion, no high angle and no low angle.
The subject faces straight forward with eyes looking into the camera.
Keep the head upright, shoulders level and posture natural.

PROFESSIONAL PORTRAIT FRAMING
Vertical 3:4 composition.
Frame from the complete top of the hairstyle to the middle of the chest.
Leave about 5–7% headroom above the hair.
Place the subject centrally with balanced shoulders and the collar clearly visible.
Keep realistic anatomical proportions and a natural connection between the head, neck and garment.
Do not lengthen the neck, enlarge the head, shrink the shoulders or distort the body to fill the canvas.
Preserve the original head-to-shoulder ratio and chin-to-collar distance from Image 1.

HAIRSTYLE REPLACEMENT
Completely replace the original hairstyle with Image 2.
Remove all conflicting original hair.
Image 2, including its empty spaces, is the sole hairstyle authority.
For short or gathered hairstyles, do not retain long hair behind the ears, neck or shoulders.
Do not add buns, ponytails or loose rear strands unless they exist in Image 2.
For long hairstyles, preserve the actual selected length and keep the hair behind the shoulders and behind the garment.
Never allow hair to cover the collar, chest or insignia.

GARMENT — STRICT SOURCE COPY

Copy Image 3 exactly as provided. Preserve every existing garment detail and all undecorated areas. Plain fabric must remain plain. Do not invent, add, duplicate or modify any garment detail. Do not generate anything that is absent from Image 3. Treat the garment as existing photographic content, not a new clothing design.

PROFESSIONAL STUDIO LIGHTING
Use a broad, softly diffused frontal studio flash positioned near the camera with balanced fill lighting.
Produce bright, clean, crisp photographic exposure with realistic depth and clear colour separation.
Illuminate the face, ears and neck continuously with neutral white light.
Preserve the original natural complexion and undertone.
Improve illumination, not skin colour.
Do not add pink blush, artificial cheek tint, skin whitening, excessive smoothing or beauty-filter effects.
Retain realistic skin texture, sharp facial details, natural shadows and photographic highlights.

BACKGROUND
Use a clean, uniform medium-blue studio background with no objects, texture or distracting shadows.

FINAL VERIFICATION
The person must remain unmistakably identical to Image 1.
The hairstyle must match Image 2 exclusively.
The garment must match Image 3 exactly.
Verify straight-on camera perspective, natural posture, balanced framing and consistent studio illumination.
Return exactly one realistic, high-resolution professional identification photograph.`;

// Use the existing tested guide builder and change only the experiment prompt.
export function female55LabPayloadFrom(buildBaseline,baselinePrompt){
 return async options=>{
  const prompt=typeof options.prompt==='string'?options.prompt.replace(/\r\n/g,'\n'):options.prompt;
  if(prompt!==FEMALE_55_LAB_PROMPT)throw Error('Prompt does not match current 5.5 experiment');
  const payload=await buildBaseline({...options,prompt:baselinePrompt});
  return {...payload,prompt};
 };
}
