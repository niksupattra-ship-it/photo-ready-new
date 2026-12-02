import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {protectedImagePreview} from '../protected-image-preview.js';
import {PREVIEW_WATERMARK_TEXT,PREVIEW_WATERMARK_STYLE as style} from '../src/preview-watermark-style.js';

test('protected preview uses only the original Thai wording and font-independent outlines',async()=>{
 assert.equal(PREVIEW_WATERMARK_TEXT,'ตัวอย่าง IDพร้อม');assert.deepEqual(style,{width:900,height:1200,columns:3,rows:9,fontSize:34,angle:-27,opacity:.6048*.28});
 const svg=await readFile(new URL('../preview-watermark-text.svg',import.meta.url),'utf8'),renderer=await readFile(new URL('../protected-image-preview.js',import.meta.url),'utf8');
 assert(svg.includes('<title>'+PREVIEW_WATERMARK_TEXT+'</title>'));assert(svg.includes('<path'));assert(!/<text\b|font-family|https?:\/\/fonts|@font-face/.test(svg));assert(!/IDPROM PREVIEW|watermarkPath|glyphs=/.test(renderer));
});
test('original faint 3 by 9 watermark is baked once at its previous opacity with exact dimensions and alpha',async()=>{
 const width=900,height=1200,colour=[25,110,220],input=await sharp({create:{width,height,channels:4,background:{r:colour[0],g:colour[1],b:colour[2],alpha:1}}}).png().toBuffer();
 const {data,info}=await sharp(await protectedImagePreview(input)).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(info.width,width);assert.equal(info.height,height);
 const tiles=new Uint32Array(27);let maxDelta=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=(y*width+x)*4;assert.equal(data[i+3],255);let changed=false;
  for(let c=0;c<3;c++){const delta=data[i+c]-colour[c];assert(delta>=0);assert(delta<=Math.ceil((255-colour[c])*style.opacity)+1);maxDelta=Math.max(maxDelta,delta);if(delta>4)changed=true}
  if(changed)tiles[Math.min(8,Math.floor(y/(height/9)))*3+Math.min(2,Math.floor(x/300))]++;
 }
 assert(maxDelta>20);assert([...tiles].every(n=>n>1000),'all 27 original grid positions contain the faint Thai word');
});
