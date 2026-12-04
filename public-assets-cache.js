// Long-lived caching is restricted to versioned public files. This function is
// passed only to express.static, never to authenticated/API responses.
export function publicAssetHeaders(res,file){
 if(/(?:private|no-store)/i.test(String(res.getHeader?.('Cache-Control')||'')))return;
 if(/\.html?$/i.test(file)){res.setHeader('Cache-Control','no-cache');return}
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
