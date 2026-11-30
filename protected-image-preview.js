import sharp from 'sharp';
import {createHash} from 'node:crypto';

export {PROTECTED_OUTPUT_VERSION as PROTECTED_PREVIEW_VERSION} from './src/protected-output-contract.js';
const cache=new Map(),MAX_BYTES=32*1024*1024;
let bytes=0;
// Vector glyphs avoid relying on fonts installed in a deployment image. Opaque
// letter centres replace preview pixels instead of exposing a reversible blend.
const glyphs={I:['11111','00100','00100','00100','00100','00100','11111'],D:['11110','10001','10001','10001','10001','10001','11110'],P:['11110','10001','10001','11110','10000','10000','10000'],R:['11110','10001','10001','11110','10100','10010','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],M:['10001','11011','10101','10101','10001','10001','10001'],E:['11111','10000','10000','11110','10000','10000','11111'],V:['10001','10001','10001','10001','10001','01010','00100'],W:['10001','10001','10001','10101','10101','11011','10001']};
function watermarkPath(size){
 const cell=size/7;let offset=0,path='';
 for(const letter of 'IDPROM PREVIEW'){
  const glyph=glyphs[letter];if(!glyph){offset+=cell*3;continue}
  for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(glyph[y][x]==='1')path+=`M${offset+x*cell},${size*.6+y*cell}h${cell}v${cell}h${-cell}z`;
  offset+=cell*6;
 }
 return path;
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
  const size=Math.max(14,Math.round(width*.035)),tileW=Math.round(size*12),tileH=Math.round(size*4.5);
  // A tiled, baked-in preview; no original PNG chunks or reversible clean copy.
  const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><pattern id="p" width="${tileW}" height="${tileH}" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><path d="${watermarkPath(size)}" fill="white" stroke="#423879" stroke-opacity=".65" stroke-width="${size*.015}"/></pattern></defs><rect width="100%" height="100%" fill="url(#p)"/></svg>`);
  const png=await sharp(input,{limitInputPixels:33554432}).ensureAlpha().composite([{input:svg,blend:'atop'}]).png().toBuffer();
  entry.size=png.length;
  if(cache.get(key)===entry){bytes+=entry.size;while(bytes>MAX_BYTES&&cache.size){const oldest=cache.keys().next().value,removed=cache.get(oldest);cache.delete(oldest);bytes-=removed.size}}
  return png;
 })().catch(error=>{if(cache.get(key)===entry)cache.delete(key);throw error});
 cache.set(key,entry);
 while(cache.size>32){const oldest=cache.keys().next().value,removed=cache.get(oldest);cache.delete(oldest);bytes-=removed.size}
 return entry.promise;
}
