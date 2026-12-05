import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {PREVIEW_WATERMARK_STYLE as STYLE} from './src/preview-watermark-style.js';

export {PROTECTED_OUTPUT_VERSION as PROTECTED_PREVIEW_VERSION} from './src/protected-output-contract.js';
const inFlight=new Map();
// Pre-shaped outlines of the original Thai wording: no runtime font dependency.
const word=readFileSync(new URL('./preview-watermark-text.svg',import.meta.url),'utf8');
const viewBox=word.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
const wordWidth=Number(viewBox[1]),wordHeight=Number(viewBox[2]);
const outlines=word.slice(word.indexOf('>',word.indexOf('<svg'))+1,word.lastIndexOf('</svg>'));
function originalWatermark(width,height){
 const cells=[];
 for(let row=0;row<STYLE.rows;row++)for(let col=0;col<STYLE.columns;col++){
  const x=(col+.5)*STYLE.width/STYLE.columns,y=(row+.5)*STYLE.height/STYLE.rows;
  cells.push(`<g transform="translate(${x} ${y}) rotate(${STYLE.angle}) translate(${-wordWidth/2} ${-wordHeight/2})"><use href="#original-watermark-word"/></g>`);
 }
 return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${STYLE.width} ${STYLE.height}"><defs><g id="original-watermark-word">${outlines}</g></defs><g opacity="${STYLE.opacity}">${cells.join('')}</g></svg>`);
}
// Never resize a protected preview: native alpha and dimensions are the editor's
// geometry contract. Clean results remain unchanged in storage and AI inputs.
export async function protectedImagePreview(input){
 const key=createHash('sha256').update(input).digest('hex');
 const pending=inFlight.get(key);if(pending)return pending;
 const render=(async()=>{
  const {width,height}=await sharp(input,{limitInputPixels:33554432}).metadata();
  if(!width||!height)throw Error('invalid_preview_image');
  const svg=originalWatermark(width,height);
  return sharp(input,{limitInputPixels:33554432}).ensureAlpha().composite([{input:svg,blend:'atop'}]).png().toBuffer();
 })().finally(()=>inFlight.delete(key));
 inFlight.set(key,render);
 return render;
}
