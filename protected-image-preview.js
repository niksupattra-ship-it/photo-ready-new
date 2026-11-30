import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {PREVIEW_WATERMARK_STYLE as STYLE} from './src/preview-watermark-style.js';

export {PROTECTED_OUTPUT_VERSION as PROTECTED_PREVIEW_VERSION} from './src/protected-output-contract.js';
const cache=new Map(),MAX_BYTES=32*1024*1024;
let bytes=0;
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
 const hit=cache.get(key);if(hit){cache.delete(key);cache.set(key,hit);return hit.promise}
 const entry={size:0,promise:null};
 entry.promise=(async()=>{
  const {width,height}=await sharp(input,{limitInputPixels:33554432}).metadata();
  if(!width||!height)throw Error('invalid_preview_image');
  const svg=originalWatermark(width,height);
  const png=await sharp(input,{limitInputPixels:33554432}).ensureAlpha().composite([{input:svg,blend:'atop'}]).png().toBuffer();
  entry.size=png.length;
  if(cache.get(key)===entry){bytes+=entry.size;while(bytes>MAX_BYTES&&cache.size){const oldest=cache.keys().next().value,removed=cache.get(oldest);cache.delete(oldest);bytes-=removed.size}}
  return png;
 })().catch(error=>{if(cache.get(key)===entry)cache.delete(key);throw error});
 cache.set(key,entry);
 while(cache.size>32){const oldest=cache.keys().next().value,removed=cache.get(oldest);cache.delete(oldest);bytes-=removed.size}
 return entry.promise;
}
