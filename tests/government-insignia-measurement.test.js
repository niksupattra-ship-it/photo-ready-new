import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {
 governmentReferenceLandmarkFit,measureGovernmentShoulderGeometry,
 easyGovernmentNativeReferenceFit,easyGovernmentPhotoFallback,
 governmentInsigniaPreset,fitKhakiPhotoInsignia
} from '../src/government-insignia-fit.js';
import {collarPinsForUniform} from '../src/khaki-insignia.js';
import {findKhakiNameplate,missingKhakiNameplateBox} from '../src/khaki-nameplate.js';

const asset=name=>new URL('../public/assets/government-uniforms/'+name,import.meta.url).pathname;
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const pixels=async image=>{
 const {data,info}=await image.ensureAlpha().raw().toBuffer({resolveWithObject:true});
 return {width:info.width,height:info.height,data};
};
const at=(fit,x,y)=>({x:fit.frame.x+fit.frame.w*x,y:fit.frame.y+fit.frame.h*y});
const near=(actual,expected,tolerance,label)=>assert(Math.abs(actual-expected)<=tolerance,
 `${label}: ${actual.toFixed(3)} instead of ${expected.toFixed(3)}`);
// Visible plate centers in the currently supplied native khaki artwork.
const khakiNameplateCenters={
 operational:{x:442.5/1504,y:781/1285},
 senior:{x:442.5/1504,y:778/1285},
 academic:{x:442.5/1504,y:779/1285},
 employee:{x:442.5/1504,y:768/1285},
};
const khakiCollarY={operational:515,senior:512,academic:513,employee:502};
const fixtures=[
 {file:'female-operational-example.jpg',gender:'female',template:'female-operational.png',
  left:{x:156,y:381},right:{x:343,y:379},ribbon:{x:384,y:466,width:100}},
 {file:'male-government-employee-example.jpg',gender:'male',template:'male-government-employee.png',
  left:{x:224,y:376},right:{x:277,y:377},ribbon:{x:355,y:458,width:100}}
];

test('khaki pins follow the photo reference and ribbons sit above the pocket level with the nameplate',async()=>{
 const frame={x:0,y:0,w:900,h:1200};
 for(const name of ['operational','senior','academic','employee'])for(const width of [650,900]){
  const height=Math.round(width*1285/1504),left=(frame.w-width)/2,top=frame.h-height;
  const filename='female-khaki-'+name+'.png';
  const templatePath='/assets/government-uniforms/'+filename;
  const garment=await sharp(asset(filename)).resize(width,height).png().toBuffer();
  const image=await pixels(sharp({create:{width:frame.w,height:frame.h,channels:4,background:'#3985ef'}})
   .composite([{input:garment,left,top}]));
  const fallback=easyGovernmentPhotoFallback(frame.w,frame.h,'female',templatePath);
  const fitted=fitKhakiPhotoInsignia(image,fallback,frame.w);
  const collar=fitted.preset.collar,expectedCollarY=khakiCollarY[name]/1285;
  const expectedChestY=(khakiCollarY[name]+167)/1285;
  near(collar.left*frame.w,left+490/1504*width,7,name+' left pin');
  near(collar.right*frame.w,left+1014/1504*width,7,name+' right pin');
  near(collar.y*frame.h,top+expectedCollarY*height,10,name+' collar height');
  near(collar.width*frame.w,.046*(1.05*1.05*1.10)*width,2,name+' visible pin width');
  near(fitted.preset.chest.x*frame.w,left+438/1504*width,7,name+' chest pin x');
  near(fitted.preset.chest.y*frame.h,top+expectedChestY*height,10,name+' chest pin y');
  const native={visible:true,sourceFrame:{x:left,y:top,w:width,h:height}};
  const khaki=easyGovernmentNativeReferenceFit({...native,templatePath});
  const white=easyGovernmentNativeReferenceFit({...native,templatePath:'/assets/government-uniforms/female-operational.png'});
  assert.equal(khaki.preset.collar.width,.046*(1.05*1.05*1.10));
  assert.equal(khaki.preset.chest.width,white.preset.chest.width*(.95*.95));
  assert.equal(khaki.preset.ribbon.width,white.preset.ribbon.width);
  near(khaki.preset.collar.y,expectedCollarY,.001,name+' native collar height');
  near(khaki.preset.ribbon.x,1061/1504,.001,name+' native pocket center');
  near(khaki.preset.ribbon.centerY,khakiNameplateCenters[name].y,.002,name+' native nameplate level');
  near(khaki.preset.chest.x,438/1504,.001,name+' native chest pin x');
  near(khaki.preset.chest.y,expectedChestY,.001,name+' native chest pin y');
  near(fitted.preset.chest.width*frame.w,white.preset.chest.width*width*.95*.95,3,name+' chest width');
  near(fitted.preset.ribbon.width*frame.w,white.preset.ribbon.width*width,9,name+' ribbon width');
  near(fitted.preset.ribbon.x*frame.w,left+1061/1504*width,7,name+' photo pocket center');
  near(fitted.preset.ribbon.centerY*frame.h,top+khakiNameplateCenters[name].y*height,3,name+' photo nameplate level');
 }
});

test('khaki pin pickers use the original previews and place the uploaded collar artwork',async()=>{
 const path='/assets/government-uniforms/female-khaki-operational.png';
 const pins=collarPinsForUniform(path,[]);
 const map=JSON.parse(await readFile(new URL('../src/studio-thumbnail-map.json',import.meta.url),'utf8'));
 const expected=[
  {name:'มหาดไทย',artwork:'khaki-interior',preview:'garuda'},
  {name:'ศธ.',artwork:'khaki-education',preview:'education'}
 ];
 const directory='/assets/government-insignia/';
 assert.deepEqual(pins.map(pin=>pin.name),expected.map(pin=>pin.name));
 for(const [index,pin] of pins.entries())for(const [side,preview] of [['left','previewLeft'],['right','previewRight']]){
  const artwork=pin[side],originalPreview=pin[preview];
  assert.equal(artwork,directory+expected[index].artwork+'-'+side+'.png');
  assert.equal(originalPreview,directory+expected[index].preview+'-'+side+'.png');
  assert.equal((await sharp(new URL('../public'+artwork,import.meta.url).pathname).metadata()).hasAlpha,true);
  const thumbnail=map[originalPreview];
  assert.ok(thumbnail,originalPreview);
  assert.equal((await sharp(new URL('../public'+thumbnail,import.meta.url).pathname).metadata()).format,'webp');
 }
});

test('the existing khaki nameplate is found on each native garment and on the finished photo',async()=>{
 for(const garment of ['operational','academic','senior','employee']){
  const file=asset('female-khaki-'+garment+'.png');
  const native=await pixels(sharp(file).resize({width:600}));
  const plate=findKhakiNameplate(native,true);
  assert.ok(plate,garment);
  const expected=khakiNameplateCenters[garment];
  near((plate.x+plate.w/2)/native.width,expected.x,.005,garment+' native center x');
  near((plate.y+plate.h/2)/native.height,expected.y,.004,garment+' native center y');
  const width=360,height=Math.round(width*1285/1504),left=105,top=420;
  const uniform=await sharp(file).resize(width,height).png().toBuffer();
  const photo=await pixels(sharp({create:{width:600,height:800,channels:4,background:'#3985ef'}})
   .composite([{input:uniform,left,top}]));
  const finished=findKhakiNameplate(photo);
  assert.ok(finished,garment);
  near(finished.x,left+plate.x/native.width*width,2,garment+' photo left');
  near(finished.y,top+plate.y/native.height*height,2,garment+' photo top');
 }
 const blank=await pixels(sharp({create:{width:600,height:800,channels:4,background:'#b49d85'}}));
 assert.equal(findKhakiNameplate(blank),null);
});

test('only a missing plate on khaki fabric is registered from the selected garment',async()=>{
 for(const garment of ['operational','academic','senior','employee']){
  const template='/assets/government-uniforms/female-khaki-'+garment+'.png';
  const source=sharp(asset('female-khaki-'+garment+'.png'));
  const native=await pixels(source.clone());
  const stock={...findKhakiNameplate(native,true),width:native.width,height:native.height};
  for(const width of [600,430]){
   const uniform=await source.clone().resize(width).png().toBuffer(),{height}=await sharp(uniform).metadata();
   const foreground=await pixels(sharp({create:{width:600,height:800,channels:4,background:'#3985ef'}})
    .composite([{input:uniform,left:(600-width)/2,top:800-height}]));
   const existing=findKhakiNameplate(foreground);
   assert(existing,garment);
   assert.equal(missingKhakiNameplateBox(foreground,template,stock),null,'already visible');
   const erased={...foreground,data:Buffer.from(foreground.data)};
   for(let y=existing.y-8;y<existing.y+existing.h+8;y++)
    for(let x=existing.x-8;x<existing.x+existing.w+8;x++)
     erased.data.set([177,158,140,255],(y*erased.width+x)*4);
   const box=missingKhakiNameplateBox(erased,template,stock);
   assert(box,garment+' '+width);
   near(box.x,existing.x,10,garment+' left chest');
   near(box.y,existing.y,12,garment+' above pocket');
   near(box.w,existing.w,10,garment+' across both photo widths');
   assert.equal(missingKhakiNameplateBox(erased,'/assets/government-uniforms/female-operational.png',stock),null);
   assert.equal(missingKhakiNameplateBox({...erased,data:Buffer.alloc(erased.data.length)},template,stock),null);
  }
 }
});

test('a narrow placement frame cannot shrink khaki chest pins and ribbons when fabric is unmeasurable',()=>{
 const fallback=easyGovernmentPhotoFallback(900,1200,'female','/assets/government-uniforms/female-khaki-operational.png');
 const fit={...fallback,frame:{x:306,y:650,w:288,h:550}};
 const fitted=fitKhakiPhotoInsignia(null,fit,900);
 const white=easyGovernmentNativeReferenceFit({visible:true,sourceFrame:fallback.frame,
  templatePath:'/assets/government-uniforms/female-operational.png'});
 near(fitted.preset.ribbon.x,1061/1504,.001,'fallback pocket center');
 near(fitted.preset.ribbon.width*fit.frame.w,white.preset.ribbon.width*white.frame.w,.01,'ribbon width');
 near(fitted.preset.chest.width*fit.frame.w,white.preset.chest.width*white.frame.w*.95*.95,.01,'chest width');
 assert.equal(fitted.preset.collar,fit.preset.collar);
});

test('real supplied government portraits use shoulder spans and match their photographed collar/ribbon landmarks',async()=>{
 for(const fixture of fixtures)for(const size of [{width:500,height:681},{width:900,height:1200}]){
  const image=await pixels(sharp(asset(fixture.file)).resize(size.width,size.height,{fit:'fill'}));
  const before=digest(image.data);
  const fit=governmentReferenceLandmarkFit(image,fixture.gender,'/assets/government-uniforms/'+fixture.template);
  assert(fit,fixture.file);
  assert(fit.frame.w>size.width*.82,'The white collar/neck region is not the shoulder span');
  const collar=fit.preset.collar;
  const left=at(fit,collar.left,collar.y),right=at(fit,collar.right,collar.y);
  const ribbon=at(fit,fit.preset.ribbon.x,fit.preset.ribbon.top);
  const sx=size.width/500,sy=size.height/681;
  for(const [name,actual,expected] of [['left',left,fixture.left],['right',right,fixture.right],['ribbon',ribbon,fixture.ribbon]]){
   near(actual.x,expected.x*sx,12*sx,fixture.file+' '+name+' x');
   near(actual.y,expected.y*sy,12*sy,fixture.file+' '+name+' y');
  }
  near(fit.frame.w*fit.preset.ribbon.width,fixture.ribbon.width*sx,14*sx,'Ribbon width');
  assert.equal(fit.collarType,fixture.gender==='male'?'stand':'lapel');
  assert.equal(fit.referenceGeometryVersion,'reference-shoulder-v1','Existing result path must not apply a second size adjustment');
  assert.equal(digest(image.data),before,'Measuring cannot modify the finished portrait pixels');
 }
});

test('one supplied portrait keeps its own placement after wider and narrower scene composition',async()=>{
 const fixture=fixtures[0],template='/assets/government-uniforms/'+fixture.template;
 for(const composition of [{width:700,height:953,left:100,top:100},{width:540,height:735,left:180,top:200}]){
  const portrait=await sharp(asset(fixture.file)).resize(composition.width,composition.height,{fit:'fill'}).png().toBuffer();
  const image=await pixels(sharp({create:{width:900,height:1200,channels:4,background:'#3985ef'}})
   .composite([{input:portrait,left:composition.left,top:composition.top}]));
  const fit=governmentReferenceLandmarkFit(image,'female',template);
  assert(fit,'A visible narrower finished portrait still has measurable shoulders');
  const left=at(fit,fit.preset.collar.left,fit.preset.collar.y);
  const ribbon=at(fit,fit.preset.ribbon.x,fit.preset.ribbon.top);
  const sx=composition.width/500,sy=composition.height/681;
  near(left.x,composition.left+fixture.left.x*sx,14*sx,'Composed collar x');
  near(left.y,composition.top+fixture.left.y*sy,14*sy,'Composed collar y');
  near(ribbon.x,composition.left+fixture.ribbon.x*sx,14*sx,'Composed ribbon x');
  near(ribbon.y,composition.top+fixture.ribbon.y*sy,14*sy,'Composed ribbon y');
 }
});

const jacket=()=>{
 const width=600,height=800,data=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const light=y>=336&&x>=125&&x<=475,k=(y*width+x)*4;
  data[k]=light?241:44;data[k+1]=light?239:130;data[k+2]=light?238:220;data[k+3]=255;
 }
 return {width,height,data};
};

test('known stable fabric can be ready but unknown or obstructed garment positions require review',()=>{
 const image=jacket(),template='/assets/government-uniforms/female-operational.png';
 const fit=governmentReferenceLandmarkFit(image,'female',template);
 assert(fit);assert.equal(fit.needsReview,false,'Every badge footprint is supported by clear known uniform fabric');
 const unknown=governmentReferenceLandmarkFit(image,'female','/assets/government-uniforms/unregistered.png');
 assert(unknown);assert.equal(unknown.needsReview,true);
 const chest=at(fit,fit.preset.chest.x,fit.preset.chest.y);
 for(let y=Math.round(chest.y-24);y<chest.y+24;y++)for(let x=Math.round(chest.x-24);x<chest.x+24;x++){
  const k=(y*image.width+x)*4;image.data[k]=60;image.data[k+1]=60;image.data[k+2]=65;
 }
 const obstructed=governmentReferenceLandmarkFit(image,'female',template);
 assert(obstructed);assert.equal(obstructed.needsReview,true,'Dark/occluded chest fabric is never declared ready');
});

test('flat white backgrounds and unmeasurable small garments do not invent a shoulder fit',async()=>{
 const white=await pixels(sharp({create:{width:600,height:800,channels:4,background:'#fff'}}));
 assert.equal(measureGovernmentShoulderGeometry(white),null);
 assert.equal(governmentReferenceLandmarkFit(white),null);
 const small=await sharp(asset(fixtures[0].file)).resize(260,354,{fit:'fill'}).png().toBuffer();
 const image=await pixels(sharp({create:{width:900,height:1200,channels:4,background:'#3985ef'}}).composite([{input:small,left:320,top:320}]));
 assert.equal(governmentReferenceLandmarkFit(image),null,'A tiny torso remains in the existing editable fallback');
 assert.deepEqual(governmentInsigniaPreset({w:600},'male'),{
  collar:{left:.418,right:.582,y:.285,width:.071},chest:{x:.27,y:.52,width:.083},ribbon:{x:.76,top:.51,width:.235}
 },'Studio preset is unchanged');
});
