import {readFile,mkdir,copyFile,stat} from 'node:fs/promises';
import {createReadStream,createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {createGzip} from 'node:zlib';
import {VISION_ASSET_PREFIX,VISION_ENCODING_DIRECTORY,VISION_GZIP_TYPES} from '../public-assets-cache.js';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=fileURLToPath(new URL('..',import.meta.url));
if(process.argv.includes('--gzip-dist')){
 const dist=path.join(root,'dist');
 for(const asset of VISION_GZIP_TYPES.keys()){
  const source=path.join(dist,VISION_ASSET_PREFIX,asset);
  const encoded=path.join(dist,VISION_ENCODING_DIRECTORY,asset+'.gz');
  await mkdir(path.dirname(encoded),{recursive:true});
  await pipeline(createReadStream(source),createGzip(),createWriteStream(encoded));
  const [raw,gzip]=await Promise.all([stat(source),stat(encoded)]);
  console.info(asset,raw.size+' → '+gzip.size+' bytes');
 }
}else{
 const assets=path.join(root,'public',VISION_ASSET_PREFIX);
 const runtime=path.join(root,'node_modules/@mediapipe/tasks-vision');
 const pkg=JSON.parse(await readFile(path.join(runtime,'package.json'),'utf8'));
 if(pkg.version!=='1.0.1')throw Error('MediaPipe runtime must match the bundled 1.0.1 models');
 const manifest=JSON.parse(await readFile(path.join(assets,'models.json'),'utf8'));
 for(const [name,model] of Object.entries(manifest.models)){
  const bytes=await readFile(path.join(assets,name));
  if(bytes.length!==model.bytes||createHash('sha256').update(bytes).digest('hex')!==model.sha256)throw Error('Bundled vision model checksum mismatch: '+name);
 }
 await copyFile(path.join(runtime,'vision_bundle.mjs'),path.join(assets,'vision_bundle.mjs'));
 const wasm=path.join(assets,'wasm');await mkdir(wasm,{recursive:true});
 for(const variant of ['vision_wasm_internal','vision_wasm_module_internal','vision_wasm_nosimd_internal'])for(const extension of ['js','wasm']){
  const name=variant+'.'+extension;await copyFile(path.join(runtime,'wasm',name),path.join(wasm,name));
 }
 console.info('Pinned browser vision assets ready (same origin, no runtime downloads)');
}
