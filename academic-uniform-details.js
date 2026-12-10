import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {academicUniformTemplates} from './academic-uniform-templates.js';
import {createFemaleGarmentLayout} from './female-portrait-layout.js';
import {nativeGarmentRegistration,LAB_GUIDE_RENDER_SCALE} from './female-lab-fixed-guide.js';

const hash = input => createHash('sha256').update(input).digest('hex');
const templateByDigest = new Map([...academicUniformTemplates].map(([template,{sha256}])=>[sha256,template]));
const stock = new Map();

export function academicUniformTemplateForUpload(upload) {
 return upload?.buffer?.length ? templateByDigest.get(hash(upload.buffer)) ?? null : null;
}

export function academicUniformTemplateForLab({files,fields}={}) {
 // The preview posts a complete guide. Direct multipart callers can send the
 // outfit itself, in which case the garment bytes identify the template.
 if (files?.outfit?.[0]) return academicUniformTemplateForUpload(files.outfit[0]);
 return academicUniformTemplates.has(fields?.academicUniformTemplate) ? fields.academicUniformTemplate : null;
}

function detailTone(original,target,sourceWidth,targetWidth,left,top,{l,t,r,b},feather) {
 const differences = [[],[],[]];
 for (let y=t;y<b;y+=3) {
  for (let x=l;x<r;x+=3) {
   if (Math.min(x-l,r-1-x,y-t,b-1-y)>=feather) continue;
   const from=(y*sourceWidth+x)*4,to=((top+y)*targetWidth+left+x)*4;
   if (original[from+3]<240||target[to+3]<160) continue;
   const delta=differences.map((_,channel)=>target[to+channel]-original[from+channel]);
   if (delta.some(value=>Math.abs(value)>48)) continue;
   differences.forEach((samples,channel)=>samples.push(delta[channel]));
  }
 }
 // Match surrounding cloth exposure without flattening the relief or colour
 // contrasts within the genuine button or badge itself.
 return differences.map(samples=>{
  if (samples.length<10) return 0;
  samples.sort((a,b)=>a-b);
  return Math.max(-26,Math.min(26,samples[Math.floor(samples.length/2)]));
 });
}

async function registeredReference(template) {
 if (!stock.has(template)) {
  const task = (async()=>{
   const design = academicUniformTemplates.get(template);
   const outfit = await readFile(new URL('./public'+template,import.meta.url));
   if (hash(outfit)!==design.sha256) return null;
   const layout = await createFemaleGarmentLayout(outfit);
   return {outfit,regions:design.regions,location:await nativeGarmentRegistration(outfit,layout,LAB_GUIDE_RENDER_SCALE)};
  })().catch(error=>{ stock.delete(template); throw error; });
  stock.set(template,task);
 }
 return stock.get(template);
}

export async function restoreAcademicUniformDetails(foreground,template) {
 if (!academicUniformTemplates.has(template)) return foreground;
 const reference = await registeredReference(template);
 if (!reference) return foreground;
 const image = sharp(foreground,{limitInputPixels:33554432});
 const {width,height} = await image.metadata();
 // Both model outputs use the same 3:4 viewport as the composite guide.
 if (Math.abs(width/height-.75)>.025) return foreground;
 const sx=width/1536,sy=height/2048;
 const {x,y,width:garmentWidth,height:garmentHeight}=reference.location;
 const left=Math.round(x*sx),top=Math.round(y*sy);
 const registeredWidth=Math.round(garmentWidth*sx),registeredHeight=Math.round(garmentHeight*sy);
 const [original,target]=await Promise.all([
  sharp(reference.outfit).resize(registeredWidth,registeredHeight,{fit:'fill'}).toColourspace('srgb').ensureAlpha().raw().toBuffer(),
  image.toColourspace('srgb').ensureAlpha().raw().toBuffer()
 ]);
 const feather=Math.max(2,Math.round(width/150));
 for (const [x0,y0,x1,y1] of reference.regions) {
  const l=Math.max(-left,Math.floor(registeredWidth*x0/1000)),t=Math.max(-top,Math.floor(registeredHeight*y0/1000));
  const r=Math.min(width-left,Math.ceil(registeredWidth*x1/1000)),b=Math.min(height-top,Math.ceil(registeredHeight*y1/1000));
  const tone=detailTone(original,target,registeredWidth,width,left,top,{l,t,r,b},feather);
  for (let py=t;py<b;py++) {
   for (let px=l;px<r;px++) {
    const from=(py*registeredWidth+px)*4,to=((top+py)*width+left+px)*4;
    // Respect the generated matte and the original garment opening.
    if (original[from+3]<240||target[to+3]<160) continue;
    const opacity=Math.min(1,(px-l+1)/feather,(r-px)/feather,(py-t+1)/feather,(b-py)/feather);
    for (let channel=0;channel<3;channel++) {
     const restored=Math.max(0,Math.min(255,original[from+channel]+tone[channel]));
     target[to+channel]=Math.round(target[to+channel]*(1-opacity)+restored*opacity);
    }
   }
  }
 }
 return sharp(target,{raw:{width,height,channels:4}}).png().toBuffer();
}
