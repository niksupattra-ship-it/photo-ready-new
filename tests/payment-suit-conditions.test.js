import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {collarPinSizePreset} from '../src/male-collar-pin-size.js';
import {PROTECTED_PREVIEW_VERSION} from '../protected-image-preview.js';
import {PROTECTED_OUTPUT_VERSION,validateProtectedEdits} from '../src/protected-output-edits.js';

const source=await readFile(new URL('../server.js',import.meta.url),'utf8');
function route(){
 let handler;const calls=[];
 const a=source.indexOf("app.post('/api/images/:id/suits'"),b=source.indexOf("\napp.post('/api/images/:id/unlock'",a);assert(a>0&&b>a);
 Function('env','with(env){'+source.slice(a,b)+'}')({app:{post:(_path,fn)=>handler=fn},walletId:req=>req.accountUser?.wallet_id||req.get(),walletHasAccount:async()=>true,accountPolicy:()=>({suits:async(...args)=>{calls.push(args);return {limited:true,limit:3,choices:['/purchased.png']}}})});
 return {calls,async request(body,user={id:'member',wallet_id:'account-wallet'}){let status=200,data;const res={set(){return this},status(n){status=n;return this},json(d){data=d;return this}};await handler({params:{id:'owned-job'},body,accountUser:user,get:()=> 'forged-wallet'},res);return {status,data}}};
}
test('every locale, missing locale and forged premium flags use the account/work suit policy',async()=>{
 const f=route();for(const language of ['th','en','en-US',null]){
  const out=await f.request({templates:['/next.png'],interfaceLanguage:language,premiumHair:true,limit:999});assert.equal(out.status,200);assert.equal(out.data.limit,3);
  assert.deepEqual(f.calls.at(-1),['account-wallet','owned-job',['/next.png'],'forged-wallet','']);
 }
});
test('current editor outfit is forwarded without trusting client package flags',async()=>{
 const f=route();await f.request({templates:[],currentTemplate:'/worn.png',limit:999});assert.equal(f.calls[0][4],'/worn.png');
});
test('copied member wallet and oversized suit batch cannot consume any choice',async()=>{
 const f=route();assert.equal((await f.request({templates:['/a']},null)).status,401);assert.equal((await f.request({templates:['/a','/b','/c']})).status,400);assert.equal(f.calls.length,0);
});
test('male collar render factors preserve horizontal geometry and other categories',()=>{
 const p={collar:{left:.43,right:.56,width:.07,y:.05},chest:{width:.11},ribbon:{width:.29}};
 const z=collarPinSizePreset('collar',p,'male');assert.equal(z.collar.renderScale,.839325);assert.equal(z.collar.renderYScale,.9215);assert.equal(z.collar.left,p.collar.left);assert.equal(z.collar.right,p.collar.right);assert.equal(z.collar.width,p.collar.width);assert.equal(z.chest,p.chest);assert.equal(z.ribbon,p.ribbon);assert.equal(p.collar.renderScale,undefined);
 const f=collarPinSizePreset('collar',p,'female');assert.deepEqual(f,{...p,collar:{...p.collar,left:p.collar.left+(.5-p.collar.left)*.05}});assert.equal(collarPinSizePreset('chest',p,'male'),p);
});
test('protected preview version agrees across server and editor; malformed saved operations fail before allocation or clean reads',()=>{
 assert.equal(PROTECTED_PREVIEW_VERSION,PROTECTED_OUTPUT_VERSION);
 const valid={width:256,height:384,ops:[]};assert.equal(validateProtectedEdits(valid),valid);
 for(const e of [{...valid,width:99999},{...valid,ops:[{type:'unknown'}]},{...valid,ops:[{type:'expand',width:99999,height:100,oldWidth:256,oldHeight:384,left:0,top:0}]},{...valid,ops:[{type:'warp',center:{x:Infinity,y:1}}]},{...valid,alpha:'data:image/png;base64,not-a-png'}])assert.throws(()=>validateProtectedEdits(e));
});
