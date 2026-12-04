import test from 'node:test';
import assert from 'node:assert/strict';
import {thaiAccountCreditQuantity} from '../package-rules.js';
import {readFile} from 'node:fs/promises';

const source=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
const start=source.indexOf(" const automaticCheckoutRecoveryRef=useRef('');"),end=source.indexOf(' const showHome=',start);
assert(start>0&&end>start);
function fixture(overrides={}){
 let callback,calls=0;
 const env={thaiAccountCreditQuantity,englishPreviewEnabled:()=>false,screen:'home',studioData:null,firstUploadedPhotoRef:{current:null},currentOutputJobRef:{current:''},qrPaymentRef:{current:null},checkoutBusyRef:{current:false},checkoutReturnRef:{current:null},authSubmitBusyRef:{current:false},checkoutRecovery:{walletId:'member',jobId:'job-a',paymentIntentId:'pi_fixture',status:'requires_action'},authToken:()=> 'token-a',currentWalletId:()=> 'member',walletScope:(token,wallet)=>JSON.stringify([token,wallet]),resumeStoredCheckout:()=>{calls++},useRef:current=>({current}),useEffect:fn=>{callback=fn},...overrides};
 Function('env','with(env){'+source.slice(start,end)+'}')(env);
 return {env,run:()=>callback(),count:()=>calls};
}
test('owned Thai checkout resumes once through the existing verified recovery handler',()=>{
 for(const status of ['requires_action','processing','succeeded','work_unlocked','canceled']){
  const f=fixture();f.env.checkoutRecovery.status=status;f.run();f.run();f.env.checkoutRecovery={...f.env.checkoutRecovery,status:'succeeded'};f.run();assert.equal(f.count(),1,status);
 }
});
test('normal homepage, English, unsigned, foreign and unknown checkouts never auto-resume',()=>{
 for(const change of [{checkoutRecovery:null},{englishPreviewEnabled:()=>true},{authToken:()=>''},{checkoutRecovery:{walletId:'foreign',jobId:'job-a',paymentIntentId:'pi_fixture',status:'succeeded'}},{checkoutRecovery:{walletId:'member',jobId:'job-a',paymentIntentId:'pi_fixture',status:'unknown'}},{checkoutRecovery:{walletId:'member',paymentIntentId:'pi_fixture',status:'succeeded'}}]){
  const f=fixture(change);f.run();assert.equal(f.count(),0,JSON.stringify(change));
 }
});
test('existing photo, editor, QR, login and checkout operations are never replaced',()=>{
 for(const change of [{screen:'studio'},{studioData:[{jobId:'another'}]},{firstUploadedPhotoRef:{current:{name:'new-photo'}}},{currentOutputJobRef:{current:'job-other'}},{qrPaymentRef:{current:{paymentIntentId:'pi_other'}}},{checkoutBusyRef:{current:true}},{checkoutReturnRef:{current:{sessionId:'cs_other'}}},{authSubmitBusyRef:{current:true}}]){
  const f=fixture(change);f.run();assert.equal(f.count(),0,JSON.stringify(change));
 }
});
test('a new authenticated session or different receipt can recover independently',()=>{
 const f=fixture();f.run();f.env.authToken=()=> 'token-b';f.run();assert.equal(f.count(),2);f.env.checkoutRecovery={...f.env.checkoutRecovery,paymentIntentId:'pi_second'};f.run();assert.equal(f.count(),3);
});

test('paid no-image account-credit checkout resumes without opening an image draft',()=>{
 const f=fixture({checkoutRecovery:{walletId:'member',jobId:'',paymentIntentId:'pi_credit',packageKey:'credits_159_auto5_v1',status:'succeeded'}});f.run();f.run();assert.equal(f.count(),1);
});
