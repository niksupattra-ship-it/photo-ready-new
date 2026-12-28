import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import sharp from 'sharp';
import {
 easyGovernmentReferencePreset,easyGovernmentPhotoFallback,easyGovernmentInsigniaFit,
 governmentInsigniaPreset,governmentPngTemplatePlacement,balanceEasyGovernmentBadgeSizes,GOVERNMENT_TEMPLATE_ANCHORS,governmentReferenceLandmarkFit,measureGovernmentShoulderGeometry,easyGovernmentNativeReferenceFit
} from '../src/government-insignia-fit.js';
import {changePoliceChestPin,changePoliceCollar,POLICE_CHEST_PINS,POLICE_COLLAR_LEFT,POLICE_COLLAR_RIGHT,POLICE_KHAKI_TEMPLATE,policeChestPinFrames,policeKhakiPhotoFit,selectedPoliceChestPinIds} from '../src/police-insignia.js';
import {findKhakiNameplate} from '../src/khaki-nameplate.js';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
test('police chest pins use the supplied names and ribbons show the new appointee first, then newest years',async()=>{
 assert.deepEqual(POLICE_CHEST_PINS.map(({name})=>name),['เข็มที่ระลึก','ตปส','พิทักษ์']);
 const main=await readFile(resolve(root,'src/main.jsx'),'utf8');
 const declaration=main.match(/const RIBBON_OPTIONS=(\[[\s\S]*?\n\]);/);
 assert.ok(declaration);
 const ribbons=Function('return '+declaration[1])();
 assert.equal(ribbons[0].name,'ทั่วไป-บรรจุใหม่');
 assert.deepEqual(ribbons.slice(1).map(({id})=>id),[
  '2548-2549','2543-2547','2540-2542','2536-2539','2532-2535','2531',
  '2528-2530','2526-2527','2521-2525','2516-2520','2515','2504-2514',
  'ทช-ทม','ทช','ตช','ทม','ตม','จม-ทช','ทม-ตช','บช-บม','จช-จม','ตช-ตม'
 ]);
 const thumbnails=JSON.parse(await readFile(resolve(root,'src/studio-thumbnail-map.json'),'utf8'));
 for(const {src} of [...POLICE_CHEST_PINS.slice(1),ribbons[0]]){
  const native=await sharp(resolve(root,'public'+src)).metadata();
  const thumbnail=await sharp(resolve(root,'public'+thumbnails[src])).metadata();
  assert.equal(native.format,'png');
  assert.equal(native.hasAlpha,true);
  assert.equal(thumbnail.format,'webp');
 }
});

test('police khaki keeps independent collar sides and projects the supplied insignia geometry',()=>{
 const region=changePoliceCollar(null,'policeRight',POLICE_COLLAR_RIGHT[0]);
 assert(region.left.endsWith('/region-3.png'));
 assert.equal(region.right,null);
 const pair=changePoliceCollar(region,'policeLeft',POLICE_COLLAR_LEFT[1]);
 assert.equal(pair.left,region.left);
 assert(pair.right.endsWith('/province-korat.png'));
 assert.equal(changePoliceCollar(pair,'policeRight',null).right,pair.right);
 const frame={x:0,y:0,w:1504,h:1285};
 const {preset}=easyGovernmentNativeReferenceFit({templatePath:POLICE_KHAKI_TEMPLATE,visible:true,sourceFrame:frame},'male');
 assert.equal(Math.round(preset.rank.top*frame.h),947);
 assert.equal(Math.round(preset.rank.width*frame.w),208);
 assert.deepEqual(
  [preset.collar.left*frame.w,preset.collar.y*frame.h,preset.collar.width*frame.w].map(Math.round),
  [568,510,80]
 );
 assert.deepEqual(
  [preset.collar.right*frame.w,preset.collar.rightY*frame.h,preset.collar.rightWidth*frame.w].map(Math.round),
  [934,505,66]
 );
 assert.deepEqual(
  [preset.ribbon.x*frame.w,preset.ribbon.centerY*frame.h,preset.ribbon.width*frame.w].map(Math.round),
  [1056,773,268]
 );
 const photo=policeKhakiPhotoFit(900,1200,{x:175.5,y:810,w:121});
 assert.deepEqual(photo.frame,{x:.5,y:425.5,w:752,h:642.5});
 assert.deepEqual(photo.preset.collar,preset.collar);
 assert.deepEqual(photo.preset.ribbon,preset.ribbon);
 assert.equal(Math.round(photo.preset.chest.width*photo.frame.w),87);
});

test('police chest pins can add and remove the commemorative row independently',()=>{
 const [commemorative,tps,phithak]=POLICE_CHEST_PINS;
 const pair=changePoliceChestPin(commemorative.id,tps);
 assert.deepEqual(selectedPoliceChestPinIds(pair.id),[commemorative.id,tps.id]);
 assert.equal(changePoliceChestPin(tps.id,commemorative),pair);
 assert.equal(changePoliceChestPin(pair.id,commemorative),tps);
 assert.equal(changePoliceChestPin(pair.id,tps),commemorative);
 assert.deepEqual(selectedPoliceChestPinIds(changePoliceChestPin(pair.id,phithak).id),[commemorative.id,phithak.id]);
 assert.equal(changePoliceChestPin(pair.id,null),null);
});

test('police chest pins match the reference widths and clear the plate and collar when stacked',()=>{
 const [commemorative,...otherPins]=POLICE_CHEST_PINS;
 const plate={x:152,y:463,w:90};
 const {frame,preset}=policeKhakiPhotoFit(483,644,plate);
 const commemorativeAspect=504/937;
 const [solo]=policeChestPinFrames(frame,preset.chest,commemorative,commemorativeAspect);
 assert.equal(Math.round(solo.w),65);
 assert.equal(Math.round(solo.h),35);
 assert.equal(Math.round(solo.x+solo.w/2),plate.x+plate.w/2);
 assert.equal(Math.round(plate.y-solo.y-solo.h),9);
 for(const [i,option] of otherPins.entries()){
  const aspect=[270/706,253/601][i];
  const [lower]=policeChestPinFrames(frame,preset.chest,option,aspect);
  const pair=changePoliceChestPin(commemorative.id,option);
  const [stackLower,upper]=policeChestPinFrames(frame,preset.chest,pair,aspect,commemorativeAspect);
  assert.equal(Math.round(lower.w),51);
  assert.equal(Math.round(lower.x+lower.w/2),plate.x+plate.w/2);
  assert.deepEqual(stackLower,lower);
  assert.equal(upper.w,solo.w);
  assert.equal(upper.h,solo.h);
  assert.equal(Math.round(lower.y-upper.y-upper.h),6);
  // The collar tip is around x=529 in the native template.
  assert(upper.x+upper.w<=frame.x+frame.w*515/1504);
 }
});

test('the current police shirt registers its tilted plate on the editing canvas and a finished portrait',async()=>{
 const path=resolve(root,'public'+POLICE_KHAKI_TEMPLATE);
 const pixels=async image=>{
  const {data,info}=await image.ensureAlpha().raw().toBuffer({resolveWithObject:true});
  return {data,width:info.width,height:info.height};
 };
 const thumbnail=await pixels(sharp(path).resize({width:600}));
 const nativePlate=findKhakiNameplate(thumbnail,true,POLICE_KHAKI_TEMPLATE);
 assert.ok(nativePlate);
 assert(Math.abs(nativePlate.x-140)<=2);
 assert(Math.abs(nativePlate.y-307)<=2);

 const shirt=await sharp(path).resize(900,769).png().toBuffer();
 const portrait=await pixels(sharp({create:{width:900,height:1200,channels:4,background:'#2a7deb'}})
  .composite([{input:shirt,left:0,top:431}]));
 const plate=findKhakiNameplate(portrait,false,POLICE_KHAKI_TEMPLATE);
 assert.ok(plate);
 const {frame,preset,needsReview}=policeKhakiPhotoFit(portrait.width,portrait.height,plate);
 assert.equal(needsReview,false);
 assert(Math.abs(frame.x)<=2);
 assert(Math.abs(frame.y-431)<=2);
 assert(Math.abs(frame.w-900)<=3);
 const ribbonCenter=frame.y+preset.ribbon.centerY*frame.h;
 const plateCenter=plate.y+plate.h/2;
 assert(Math.abs(plateCenter-ribbonCenter-16*frame.h/1285)<=2);
});

function syntheticJacket(left=135,right=465,shift=0){
 const width=600,height=800,data=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const index=(y*width+x)*4,z=Math.max(0,(y-height*.42)/(height*.58));
  const light=y>=height*.42&&x>left+shift-30*z&&x<right+shift+30*z;
  data[index]=light?241:44;data[index+1]=light?239:130;
  data[index+2]=light?238:220;data[index+3]=255;
 }
 return {width,height,data};
}

test('Thai Easy women reference matches uploaded photo collar, chest, ribbon positions and size',()=>{
 // Actual supplied 1504x2047 image: detected white jacket bounds from pixels.
 const frame={x:168,y:1085,w:1164,h:962};
 const p=easyGovernmentReferencePreset(frame,'female','/assets/government-uniforms/female-operational.png');
 const at=(x,y)=>({x:frame.x+frame.w*x,y:frame.y+frame.h*y});
 const near=(actual,expected,tolerance=15)=>assert(Math.abs(actual-expected)<=tolerance,
  'position '+actual+' expected '+expected);
 near(at(p.collar.left,p.collar.y).x,476);
 near(at(p.collar.right,p.collar.y).x,1032);
 near(at(p.collar.left,p.collar.y).y,1136);
 near(at(p.chest.x,p.chest.y).x,341);
 near(at(p.chest.x,p.chest.y).y,1440);
 near(at(p.ribbon.x,p.ribbon.top).x,1152);
 near(at(p.ribbon.x,p.ribbon.top).y,1400);
 near(p.ribbon.width*frame.w,303,12);
 near(p.collar.width*frame.w,85,12);
 assert(p.ribbon.width>=.25&&p.ribbon.width<=.275);
 assert.equal(governmentInsigniaPreset(frame,'female').ribbon.width,.235,
  'Studio native reference remains unchanged');
 const fallback=easyGovernmentPhotoFallback(900,1200,'female');
 assert.equal(fallback.needsReview,true);
 assert(fallback.preset.ribbon.width>=.20,'Fallback ribbon stays legible');
});

test('Thai Easy pins stay off visible diagonal lapel folds',()=>{
 const image=syntheticJacket();
 const original=easyGovernmentInsigniaFit(image,'female','/assets/government-uniforms/female-operational.png');
 assert(original);
 const x0=Math.round(original.frame.x+original.frame.w*original.preset.collar.left);
 const y0=Math.round(original.frame.y+original.frame.h*original.preset.collar.y);
 // Draw a seam through the original pin position.
 for(let dy=-15;dy<=15;dy++)for(let dx=-2;dx<=2;dx++){
  const x=x0+Math.round(dy*.15)+dx,y=y0+dy,i=(y*image.width+x)*4;
  image.data[i]=152;image.data[i+1]=152;image.data[i+2]=153;
 }
 const corrected=easyGovernmentInsigniaFit(image,'female','/assets/government-uniforms/female-operational.png');
 assert(corrected);
 const x1=Math.round(corrected.frame.x+corrected.frame.w*corrected.preset.collar.left);
 const y1=Math.round(corrected.frame.y+corrected.frame.h*corrected.preset.collar.y);
 assert(Math.hypot(x1-x0,y1-y0)>=6,'Seam must move the pin off the crease');
 assert(Math.hypot(x1-x0,y1-y0)<36,'Adjustment cannot jump off the lapel');
 assert.equal(corrected.preset.ribbon.width,original.preset.ribbon.width,
  'Moving collar pins cannot shrink a chest ribbon');
});

test('Thai Easy accommodates different torso sizes while never scaling the official PNG non-uniformly',async()=>{
 const examples=[
  [syntheticJacket(125,475),'female','/assets/government-uniforms/female-operational.png'],
  [syntheticJacket(205,399),'female','/assets/government-uniforms/female-senior.png'],
  [syntheticJacket(135,450,24),'female','/assets/government-uniforms/female-government-employee.png'],
  [syntheticJacket(145,465),'male','/assets/government-uniforms/male-government-employee.png'],
  [syntheticJacket(155,445),'male','/assets/government-uniforms/male-formal-tie-suit.png']
 ];
 const fitted=examples.map(([image,gender,path])=>easyGovernmentInsigniaFit(image,gender,path));
 assert(fitted.every(Boolean));
 for(const x of fitted){
  assert(x.preset.collar.width<=.073001);
  assert(x.preset.chest.width<=.086001);
  assert(x.preset.ribbon.width>=.235&&x.preset.ribbon.width<=.276);
  assert(x.preset.ribbon.x+x.preset.ribbon.width/2<.99,'No outer-edge overrun');
  assert(x.preset.ribbon.x-x.preset.ribbon.width/2>.52,'No placket overlap');
 }
 assert(fitted[1].frame.w*fitted[1].preset.ribbon.width<
  fitted[0].frame.w*fitted[0].preset.ribbon.width*.80,
  'Narrow torso ribbon pixels must be smaller than a broad torso');
 const assetSource=await readFile(resolve(root,'src/studio-source.js'),'utf8');
 assert(assetSource.includes('h=w*c.height/c.width'),
  'Pin and ribbon assets must retain intrinsic pixel aspect ratio');
 const editor=await readFile(resolve(root,'src/studio-editor.jsx'),'utf8');
 assert(editor.includes('const easyFit=autoInsignia&&resultInsigniaDirect?measureEasyGovernmentInsigniaFit():null'),
  'Easy placement only; Studio reference unchanged');
});

test('Native government PNG anchors are stable across photos and do not scan background pixels',()=>{
 const makeSuit=(path)=>({templatePath:path,visible:true,sourceFrame:{x:104,y:450,w:700,h:690},x:12,y:-6,scale:1.1,rotation:0});
 const suit=makeSuit('/assets/government-uniforms/female-operational.png');
 const p=governmentPngTemplatePlacement(suit,'female');
 assert(p);
 assert.equal(p.confidence,'png-template-anchor');
 assert.equal(p.needsReview,true,'Unapproved source templates must not claim pixel-perfect fit');
 assert.equal(p.frame.x,104);
 assert(p.preset.ribbon.x+p.preset.ribbon.width/2<=.981);
 assert.equal(governmentPngTemplatePlacement({...suit,visible:false},'female'),null);
 assert.equal(governmentPngTemplatePlacement({...suit,warpSource:'edited'},'female'),null);
 assert.equal(governmentPngTemplatePlacement(makeSuit('/assets/job-uniforms/female-formal-suit.png'),'female'),null);
 const male=governmentPngTemplatePlacement(makeSuit('/assets/government-uniforms/male-government-employee.png'),'male');
 assert(male.preset.collar.right-male.preset.collar.left<.2);
});

test('Thai Easy selected accessory scales independently and remains inside chest bounds',()=>{
 const source=easyGovernmentPhotoFallback(900,1200,'female');
 const p=balanceEasyGovernmentBadgeSizes(source).preset;
 assert(p.collar.width<source.preset.collar.width);
 assert(p.chest.width>source.preset.chest.width);
 assert(p.ribbon.width>source.preset.ribbon.width);
 assert(p.ribbon.x+p.ribbon.width/2<=.985001);
 assert(p.chest.x+p.chest.width/2<=.460001);
 assert(balanceEasyGovernmentBadgeSizes(source).needsReview);
});

test('Every native Thai government garment has an explicit template coordinate profile',()=>{
 const required=[
  'female-operational','female-senior','female-academic',
  'female-government-employee','male-government-employee',
  'interior-01','interior-02','interior-03'
 ];
 for(const name of required){
  const path='/assets/government-uniforms/'+name+'.png';
  assert(GOVERNMENT_TEMPLATE_ANCHORS[path],name+' missing registered anchors');
  const fitted=governmentPngTemplatePlacement({
   templatePath:path,visible:true,sourceFrame:{x:150,y:310,w:570,h:810}
  },name.startsWith('female')?'female':'male');
  assert(fitted,'failed registered template '+name);
  assert(fitted.preset.collar.y>=.27 && fitted.preset.collar.y<=.31,
   'Collar pin must use actual PNG coordinates, not old 0.105 photo-frame value');
  assert(fitted.preset.ribbon.width>=.28,'Ribbon must remain full-sized');
  assert(fitted.preset.chest.width>=.105,'Chest badge must remain legible');
  assert(fitted.preset.collar.width<=.05,'Collar pin must not be oversized');
  assert.deepEqual(balanceEasyGovernmentBadgeSizes(fitted).preset,fitted.preset,
   'Registered source must never get a second percentage-size adjustment');
 }
});

test('Reference ratios are mapped from each new photo shoulder width rather than full canvas width',()=>{
 const broad=syntheticJacket(85,515);
 const narrow=syntheticJacket(190,410);
 const a=governmentReferenceLandmarkFit(broad,'female','/assets/government-uniforms/female-operational.png');
 const b=governmentReferenceLandmarkFit(narrow,'female','/assets/government-uniforms/female-operational.png');
 assert(a&&b,'shoulders are detected in both images');
 assert(a.measuredShoulder.width>b.measuredShoulder.width*1.45);
 const size=fit=>fit.frame.w*fit.preset.ribbon.width;
 assert(size(a)>size(b)*1.45,'larger shoulders must receive proportionally larger ribbon');
 const chest=fit=>fit.frame.x+fit.frame.w*fit.preset.chest.x;
 assert(chest(a)!==chest(b),'chest location is recomputed rather than copied');
 assert(Math.abs(a.preset.collar.width-b.preset.collar.width)<1e-9,
  'normalized collar reference width stays identical');
 assert(a.preset.ribbon.top>a.preset.collar.y);
 assert.equal(a.referenceGeometryVersion,'reference-shoulder-v1');
});
test('Avoid guessed reference geometry on blank or unsupported photos',()=>{
 const blank={width:600,height:800,data:new Uint8ClampedArray(600*800*4)};
 assert.equal(measureGovernmentShoulderGeometry(blank),null);
 assert.equal(governmentReferenceLandmarkFit(blank),null);
});
