import sharp from 'sharp';
import {cleanWhiteMatteEdgesRgba} from './portrait-white-edge.js';
// Decode the original at native resolution. Only verified white-matted edge
// pixels may change; the service never supplies resampled face/outfit RGB.
export async function preserveExactFemalePixels(original,matted){
 const {data,info}=await sharp(original).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const mask=await sharp(matted).ensureAlpha().extractChannel(3).resize(info.width,info.height,{fit:'fill'}).toColourspace('b-w').raw().toBuffer();
 if(mask.length!==info.width*info.height)throw Error('Invalid alpha mask dimensions');
 for(let i=0;i<mask.length;i++)data[i*4+3]=mask[i];
 const clean=cleanWhiteMatteEdgesRgba(data,info.width,info.height);
 let min=255,max=0;for(let i=3;i<clean.pixels.length;i+=4){min=Math.min(min,clean.pixels[i]);max=Math.max(max,clean.pixels[i]);}
 return {png:await sharp(clean.pixels,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer(),alpha:{min,max}};
}
