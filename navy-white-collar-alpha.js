import sharp from 'sharp';

const template = '/assets/job-uniforms/female-job-navy-white-collar.png';
const opaque = 248;
const paleFabric = (data, offset) => {
 const r = data[offset], g = data[offset + 1], b = data[offset + 2];
 return Math.min(r, g, b) >= 155 && Math.max(r, g, b) - Math.min(r, g, b) <= 44;
};

export async function restoreNavyWhiteCollarAlpha(foreground, outfitPath) {
 if (outfitPath !== template) return foreground;
 const {data, info: {width, height}} = await sharp(foreground).ensureAlpha().raw().toBuffer({resolveWithObject: true});

 // Image-right collar in the production female portrait frame. Ignore other
 // garment areas and any opening connected to the silhouette or frame edge.
 const left = Math.floor(width * .54), right = Math.ceil(width * .88);
 const top = Math.floor(height * .39), bottom = Math.ceil(height * .70);
 const columns = right - left, rows = bottom - top;
 const visited = new Uint8Array(columns * rows);
 const component = new Int32Array(visited.length);
 const maximumArea = width * height * .025;
 let changed = false;
 const offset = (x, y) => ((top + y) * width + left + x) * 4;

 for (let y = 0; y < rows; y++) {
  for (let x = 0; x < columns; x++) {
   const start = y * columns + x;
   if (visited[start] || data[offset(x, y) + 3] >= opaque) continue;
   let size = 1, reachesEdge = false, pale = 0, deepest = 255;
   let whiteBorder = false, navyBorder = false;
   component[0] = start;
   visited[start] = 1;
   for (let cursor = 0; cursor < size; cursor++) {
    const point = component[cursor];
    const px = point % columns, py = Math.floor(point / columns);
    const pixel = offset(px, py);
    if (paleFabric(data, pixel)) pale++;
    deepest = Math.min(deepest, data[pixel + 3]);
    if (px === 0 || py === 0 || px === columns - 1 || py === rows - 1) reachesEdge = true;

    for (let ny = Math.max(0, py - 1); ny <= Math.min(rows - 1, py + 1); ny++) {
     for (let nx = Math.max(0, px - 1); nx <= Math.min(columns - 1, px + 1); nx++) {
      const neighbor = ny * columns + nx;
      if (visited[neighbor]) continue;
      const adjacent = offset(nx, ny);
      if (data[adjacent + 3] >= opaque) {
       whiteBorder ||= paleFabric(data, adjacent);
       navyBorder ||= Math.max(data[adjacent], data[adjacent + 1], data[adjacent + 2]) <= 120;
       continue;
      }
      visited[neighbor] = 1;
      component[size++] = neighbor;
     }
    }
   }
   if (reachesEdge || size > maximumArea || deepest > 180 || !whiteBorder || !navyBorder || pale < size * .92) continue;
   for (let i = 0; i < size; i++) {
    const point = component[i];
    const pixel = offset(point % columns, Math.floor(point / columns));
    // The original RGB already contains the fabric. Restore only its opacity.
    if (paleFabric(data, pixel)) data[pixel + 3] = 255;
   }
   changed = true;
  }
 }
 return changed ? sharp(data, {raw: {width, height, channels: 4}}).png().toBuffer() : foreground;
}
