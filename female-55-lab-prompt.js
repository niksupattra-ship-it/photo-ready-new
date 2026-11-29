import sharp from 'sharp';
// Experimental 5.5 instructions only. Production Pro remains unchanged.
export const FEMALE_55_LAB_PROMPT=`Use the single supplied composite guide to produce one realistic ID photograph. Preserve the original lighting, exposure, colors, and highlights throughout the image.Copy the hairstyle exactly as shown. Treat its existing outline as a fixed boundary. Keep every visible strand in its original position. Do not generate any new hair outside that boundary: no flyaways against the background, no baby hairs across the forehead or temples, and no wisps around the ears, cheeks, neck, or shoulders. Preserve the original hairline, part, crown height, volume, and texture.Fill any white cutout gap beneath the hairline with adjacent forehead skin up to the existing hair edge. Fill missing skin around the ears only within the cutout gaps. Preserve the original face, eyebrows, eyes, gaze, catchlights, expression, and jawline.Complete any flat neck patch using the adjacent skin as reference. Make the existing neckline sit naturally against the neck while preserving its exact opening, shape, and layer order. Retain every visible garment detail, the original proportions, framing, and background. Return one finished photograph.`;

// Lab only: send the complete composite as the sole provider reference.
export function female55LabPayloadFrom(buildBaseline,baselinePrompt){
 return async options=>{
  const guide=options.files?.guide?.[0]?.buffer;
  if(guide){
   if(options.files.person?.length||options.files.hair?.length||options.files.outfit?.length)throw Error('Composite guide must be the only uploaded image');
   const meta=await sharp(guide,{limitInputPixels:33554432}).metadata();
   if(meta.format!=='png'||meta.width!==1536||meta.height!==2048)throw Error('Expected complete 1536×2048 PNG guide');
   return {model:'dola-seedream-5-5-261028',prompt:FEMALE_55_LAB_PROMPT,image:['data:image/png;base64,'+guide.toString('base64')],size:'1344x1792',output_format:'png',response_format:'b64_json',watermark:false};
  }
  const prompt=typeof options.prompt==='string'?options.prompt.replace(/\r\n/g,'\n'):options.prompt;
  if(prompt!==FEMALE_55_LAB_PROMPT)throw Error('Prompt does not match current 5.5 experiment');
  const payload=await buildBaseline({...options,prompt:baselinePrompt});
  if(!Array.isArray(payload.image)||payload.image.length!==3)throw Error('Missing composite guide');
  return {...payload,prompt,image:[payload.image[0]],size:'1344x1792'};
 };
}
