import path from 'node:path';

export const VISION_ASSET_PREFIX='/assets/vision/mediapipe-1.0.1/';
export const VISION_ENCODING_DIRECTORY='.vision-gzip';
export const VISION_GZIP_TYPES=new Map([
 ['wasm/vision_wasm_internal.wasm','application/wasm'],
 ['wasm/vision_wasm_module_internal.wasm','application/wasm'],
 ['wasm/vision_wasm_nosimd_internal.wasm','application/wasm'],
 ['face_landmarker.task','application/octet-stream'],
 ['pose_landmarker_lite.task','application/octet-stream'],
 ['selfie_multiclass_256x256.tflite','application/octet-stream'],
]);
const visionCacheControl='public, max-age=86400, s-maxage=86400';

export function serveCompressedVisionAssets(dist){
 const root=path.join(dist,VISION_ENCODING_DIRECTORY);
 return (req,res,next)=>{
  if(!['GET','HEAD'].includes(req.method)||!req.path.startsWith(VISION_ASSET_PREFIX))return next();
  const asset=req.path.slice(VISION_ASSET_PREFIX.length),type=VISION_GZIP_TYPES.get(asset);
  if(!type)return next();
  res.vary('Accept-Encoding');
  // A byte range describes the raw asset. Keep the usual static-file path.
  if(req.headers.range||req.acceptsEncodings('gzip','identity')!=='gzip')return next();
  res.sendFile(asset+'.gz',{
   root,acceptRanges:false,
   headers:{'Content-Encoding':'gzip','Content-Type':type,'Cache-Control':visionCacheControl},
  },error=>{
   if(!error)return;
   if(error.code==='ENOENT'&&!res.headersSent)return next();
   next(error);
  });
 };
}

// Long-lived caching is restricted to versioned public files. This function is
// passed only to express.static, never to authenticated/API responses.
export function publicAssetHeaders(res,file){
 if(/(?:private|no-store)/i.test(String(res.getHeader?.('Cache-Control')||'')))return;
 if(/\.html?$/i.test(file)){res.setHeader('Cache-Control','no-cache');return}
 const normalized=file.replaceAll('\\','/');
 const visionPrefix=normalized.lastIndexOf(VISION_ASSET_PREFIX);
 if(visionPrefix>=0&&VISION_GZIP_TYPES.has(normalized.slice(visionPrefix+VISION_ASSET_PREFIX.length))){res.setHeader('Cache-Control',visionCacheControl);return}
 const built=/[\\/]assets[\\/][^\\/]+-[A-Za-z0-9_-]{8}\.(?:js|css)$/.test(file);
 const contentAddressedImage=/[\\/]assets[\\/](?:[^\\/]+[\\/])*[^\\/]+\.[a-f0-9]{12}\.(?:webp|png|jpg|avif)$/.test(file);
 if(built||contentAddressedImage){res.setHeader('Cache-Control','public, max-age=31536000, immutable');return}
 // Browser copies still revalidate. The edge can share only public catalogue
 // images and pinned vision binaries; all edge entries purge on each deploy.
 const image=/[\\/]assets[\\/].+\.(?:png|jpe?g|webp|avif|svg|ico)$/i.test(file);
 const vision=/[\\/]assets[\\/]vision[\\/]mediapipe-1\.0\.1[\\/].+\.(?:wasm|task|m?js)$/i.test(file);
 if(image||vision)res.setHeader('Cache-Control','public, max-age=0, s-maxage=3600, must-revalidate');
}

// Apply before any customer API or token-based receipt route.
export function privateResponseHeaders(_req,res,next){res.set('Cache-Control','private, no-store');res.vary('Authorization');res.vary('X-Wallet-Id');next()}
