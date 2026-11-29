import sharp from 'sharp';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const assets=new URL('../public/assets/',import.meta.url),hash=b=>createHash('sha256').update(b).digest('hex');
const manifestURL=new URL('catalogue-hair-guides/v1/manifest.json',assets);
const manifest=JSON.parse(await readFile(manifestURL,'utf8'));
// New uploads contain remnants of donor skin/background. Retain only the
// source hair region; do not transform its geometry or synthesize new hair.
// Normalized masks measured against the exact two newly uploaded images.
const masks={
 1:[[150,85],[865,85],[865,420],[840,510],[815,555],[799,650],[780,687],[778,540],[765,480],[729,420],[685,373],[630,337],[560,319],[500,311],[445,320],[373,335],[318,361],[286,410],[249,465],[236,520],[237,638],[225,680],[203,570],[174,500],[150,420]],
 5:[[190,55],[842,55],[842,365],[821,440],[789,490],[750,555],[735,609],[718,600],[742,464],[732,395],[706,349],[665,307],[620,282],[560,267],[520,267],[460,270],[405,263],[358,252],[322,272],[300,315],[280,376],[284,445],[300,511],[301,618],[277,618],[242,523],[220,460],[190,388]]
};
for(const number of [1,2,3,4,5,6]){
 const points=masks[number];
 const id=81+Number(number),source=await readFile(new URL('male-hairstyles/'+number+'.png',assets));
 const {data,info}=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h}=info;
 let mask=null,threshold=133;
 if(points){
  const polygon=points.map(([x,y])=>[x*w/1056,y*h/1408].join(',')).join(' ');
  const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><polygon points="'+polygon+'" fill="white"/></svg>');
  mask=await sharp(svg).ensureAlpha().extractChannel(3).raw().toBuffer();
 }else{
  // Identify the main dark hair region on the uploaded reference. The one-time
  // alpha cleanup only excludes donor skin/background, never changes x/y geometry.
  let l=w,r=-1,t=h,b=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>160){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
  const samples=[],upper=Math.min(b,t+Math.round((r-l)*.5));
  for(let y=t;y<=upper;y+=2)for(let x=Math.round(l+(r-l)*.2);x<=l+(r-l)*.8;x+=2){const i=(y*w+x)*4;if(data[i+3]>200)samples.push(Math.max(data[i],data[i+1],data[i+2]));}
  samples.sort((a,b)=>a-b);
  threshold=Math.min(155,Math.max(75,(samples[Math.floor(samples.length*.30)]||65)+45));
 }

 let count=0;
 for(let p=0;p<w*h;p++){
  const i=p*4,peak=Math.max(data[i],data[i+1],data[i+2]),low=Math.min(data[i],data[i+1],data[i+2]);
  // Exclude the light and colored donor skin/background within the edge band.
  const dark=Math.max(0,Math.min(1,((mask?168:threshold+30)-peak)/(mask?35:30)));
  const skin=Math.max(0,Math.min(1,(70-(peak-low))/25));
  data[i+3]=Math.round(data[i+3]*(mask?mask[p]/255:1)*dark*skin);
  if(data[i+3]>160)count++;
 }
 if(!mask){
  const labels=new Int32Array(w*h),queue=new Int32Array(w*h);
  let best=0,bestSize=0,label=0;
  for(let i=0;i<w*h;i++){
   if(labels[i]||data[i*4+3]===0)continue;
   label++;let start=0,end=1;queue[0]=i;labels[i]=label;
   while(start<end){
    const j=queue[start++],x=j%w;
    for(const n of [x>0?j-1:-1,x+1<w?j+1:-1,j-w,j+w]){
     if(n>=0&&n<w*h&&!labels[n]&&data[n*4+3]>0){labels[n]=label;queue[end++]=n;}
    }
   }
   if(end>bestSize){best=label;bestSize=end;}
  }
  if(bestSize<1000)throw Error('Missing connected hair in PNG '+number);
  count=0;for(let i=0;i<w*h;i++){if(labels[i]!==best)data[i*4+3]=0;if(data[i*4+3]>160)count++;}
 }
 if(count<1000)throw Error('Missing hair in new male PNG '+number);
 const png=await sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer();
 const key='seedream-'+id;
 await writeFile(new URL('seedream-hairstyles/references/'+id+'.png',assets),png);
 await writeFile(new URL('catalogue-hair-guides/v1/'+key+'.png',assets),png);
 manifest.entries[key]={...manifest.entries[key],guideSha256:hash(png),width:w,height:h};
 console.log('Prepared new male hair '+number+' -> '+key+' from '+hash(source).slice(0,12)+'; '+count+' hair pixels');
}
await writeFile(manifestURL,JSON.stringify(manifest,null,2)+'\n');
