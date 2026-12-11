import sharp from 'sharp';
import {FEMALE_PORTRAIT_MODEL,NATIVE_PORTRAIT_OUTPUT_SIZE} from './seedream-pro-payload.js';
// Shared 5.5 request contract for current Thai female production and labs.
export {SEEDREAM_55_COMPOSITE_PROMPT as FEMALE_55_LAB_PROMPT} from './seedream-composite-prompt.js';
import {SEEDREAM_55_COMPOSITE_PROMPT as FEMALE_55_LAB_PROMPT} from './seedream-composite-prompt.js';

// Send the complete composite as the sole provider reference.
export function female55LabPayloadFrom(buildBaseline,baselinePrompt,outputSize=NATIVE_PORTRAIT_OUTPUT_SIZE){
 return async options=>{
  const guide=options.files?.guide?.[0]?.buffer;
  if(guide){
   if(options.files.person?.length||options.files.hair?.length||options.files.outfit?.length)throw Error('Composite guide must be the only uploaded image');
   const meta=await sharp(guide,{limitInputPixels:33554432}).metadata();
   if(meta.format!=='png'||meta.width!==1536||meta.height!==2048)throw Error('Expected complete 1536×2048 PNG guide');
   return {model:FEMALE_PORTRAIT_MODEL,prompt:FEMALE_55_LAB_PROMPT,image:['data:image/png;base64,'+guide.toString('base64')],size:outputSize,output_format:'png',response_format:'b64_json',watermark:false};
  }
  const prompt=typeof options.prompt==='string'?options.prompt.replace(/\r\n/g,'\n'):options.prompt;
  if(prompt!==FEMALE_55_LAB_PROMPT)throw Error('Prompt does not match current 5.5 experiment');
  const payload=await buildBaseline({...options,prompt:baselinePrompt});
  if(!Array.isArray(payload.image)||payload.image.length!==3)throw Error('Missing composite guide');
  return {...payload,model:FEMALE_PORTRAIT_MODEL,prompt,image:[payload.image[0]],size:outputSize};
 };
}
