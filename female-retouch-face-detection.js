import {readFile} from 'node:fs/promises';
import sharp from 'sharp';

const SIZE=640;
// MIT-licensed OpenCV Zoo YuNet weights pinned to 48b10fa505aeb51fbd127fc60a5c660040e823b7.
const model=new URL('./models/yunet-2023mar/face_detection_yunet_2023mar.onnx',import.meta.url);
let runtime;

function faceRuntime(){
 if(!runtime)runtime=Promise.all([readFile(model),import('onnxruntime-web/wasm')]).then(async ([weights,ort])=>{
  ort.env.wasm.numThreads=1;
  ort.env.wasm.proxy=false;
  const session=await ort.InferenceSession.create(weights,{executionProviders:['wasm']});
  return {session,Tensor:ort.Tensor};
 }).catch(error=>{runtime=null;throw error});
 return runtime;
}

function overlap(a,b){
 const w=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x));
 const h=Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
 return w*h/(a.w*a.h+b.w*b.h-w*h);
}

function readFace(tensors){
 const candidates=[];
 for(const stride of [8,16,32]){
  const columns=SIZE/stride;
  const cls=tensors['cls_'+stride].data,objectness=tensors['obj_'+stride].data;
  const boxes=tensors['bbox_'+stride].data,points=tensors['kps_'+stride].data;
  for(let i=0;i<columns*columns;i++){
   const score=Math.sqrt(Math.max(0,cls[i])*Math.max(0,objectness[i]));
   if(!(score>=.72))continue;
   const col=i%columns,row=Math.floor(i/columns),offset=i*4;
   const w=Math.exp(boxes[offset+2])*stride,h=Math.exp(boxes[offset+3])*stride;
   if(!Number.isFinite(w+h)||w<32||h<32||w>SIZE||h>SIZE)continue;
   const x=(col+boxes[offset])*stride-w/2,y=(row+boxes[offset+1])*stride-h/2;
   candidates.push({score,x,y,w,h,stride,row,col,index:i,points});
  }
 }
 candidates.sort((a,b)=>b.score-a.score);
 const face=candidates[0];
 if(!face||face.score<.81||candidates.slice(1).some(other=>other.score>=.78&&other.w>=face.w*.4&&overlap(face,other)<.22))return null;
 const points=Array.from({length:5},(_,j)=>({
  x:(face.col+face.points[face.index*10+j*2])*face.stride,
  y:(face.row+face.points[face.index*10+j*2+1])*face.stride
 }));
 return {box:{x:face.x,y:face.y,w:face.w,h:face.h},points};
}

export async function detectPortraitRetouchFace(source,width,height){
 const {session,Tensor}=await faceRuntime();
 const {data,info}=await sharp(source,{raw:{width,height,channels:4}}).flatten({background:'#808080'})
  .toColourspace('srgb').resize(SIZE,SIZE,{fit:'inside'}).raw().toBuffer({resolveWithObject:true});
 const left=Math.floor((SIZE-info.width)/2),top=Math.floor((SIZE-info.height)/2),plane=SIZE*SIZE;
 const pixels=new Float32Array(3*plane).fill(128);
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
  const from=(y*info.width+x)*3,to=(y+top)*SIZE+x+left;
  pixels[to]=data[from+2];pixels[to+plane]=data[from+1];pixels[to+2*plane]=data[from];
 }
 const input=new Tensor('float32',pixels,[1,3,SIZE,SIZE]);
 let output;
 try{
  output=await session.run({input});
  const face=readFace(output);
  if(!face)return null;
  const sx=width/info.width,sy=height/info.height;
  return {
   box:{x:(face.box.x-left)*sx,y:(face.box.y-top)*sy,w:face.box.w*sx,h:face.box.h*sy},
   points:face.points.map(p=>({x:(p.x-left)*sx,y:(p.y-top)*sy}))
  };
 }finally{
  input.dispose();
  for(const value of Object.values(output||{}))value.dispose();
 }
}
