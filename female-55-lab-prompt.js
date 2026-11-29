import sharp from 'sharp';
// Shared 5.5 request contract for current Thai female production and labs.
export {FEMALE_55_LAB_PROMPT} from './female-composite-prompt.js';
import {FEMALE_55_LAB_PROMPT} from './female-composite-prompt.js';

// Send the complete composite as the sole provider reference.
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
  return {...payload,model:'dola-seedream-5-5-261028',prompt,image:[payload.image[0]],size:'1344x1792'};
 };
}
