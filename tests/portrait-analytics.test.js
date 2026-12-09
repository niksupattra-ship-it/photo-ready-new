import assert from 'node:assert/strict';
import test from 'node:test';
import {analyticsProcessFailure,analyticsTagError} from '../src/analytics.js';

test('portrait failures keep their actual stage and only carry a valid server request ID',async t=>{
 const events=[];
 t.mock.method(globalThis,'queueMicrotask',callback=>callback());
 const originalWindow=globalThis.window,originalStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 globalThis.window={gtag:(_,name,params)=>events.push({name,...params})};
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null}});
 t.after(()=>{
  if(originalWindow===undefined)delete globalThis.window;else globalThis.window=originalWindow;
  if(originalStorage)Object.defineProperty(globalThis,'localStorage',originalStorage);else delete globalThis.localStorage;
 });

 const model=Object.assign(Error('เตรียมเครื่องมือตรวจใบหน้าไม่สำเร็จ'),{stage:'prepare_model',code:'PORTRAIT_MODEL_UNAVAILABLE',component:'guide_browser_fallback'});
 const upload=Object.assign(Error('upload rejected'),{stage:'submit_job',status:503});
 analyticsTagError(upload,{error_stage:'submit_job',request_id:'1234abcd5678ef90'});
 analyticsTagError(upload,{http_status:503});
 const blocked=Object.assign(Error('เครดิตหมด'),{status:402,code:'daily_trial_limit'});
 const invalid=analyticsTagError(Error('invalid'),{request_id:'email@example.com'});
 analyticsProcessFailure(model,'prepare_or_submit');
 analyticsProcessFailure(upload,'prepare_input');
 analyticsProcessFailure(blocked,'prepare_input');
 analyticsProcessFailure(invalid,'prepare_input');
 analyticsProcessFailure(analyticsTagError(Error('could not prepare guide'),{error_stage:'prepare_guide'}),'prepare_input');
 analyticsProcessFailure(Error('decode failed'),'local_finish');

 assert.deepEqual(events,[
  {name:'idprom_process_error',error_stage:'prepare_model',failure_reason:'model_initialization_failed',error_code:'PORTRAIT_MODEL_UNAVAILABLE',error_component:'guide_browser_fallback'},
  {name:'idprom_process_error',error_stage:'submit_job',failure_reason:'server_response_error',http_status:503,request_id:'1234abcd5678ef90'},
  {name:'idprom_process_blocked',error_stage:'submit_job',failure_reason:'trial_or_credit_required',http_status:402,error_code:'daily_trial_limit'},
  {name:'idprom_process_error',error_stage:'prepare_input',failure_reason:'input_preparation_failed'},
  {name:'idprom_process_error',error_stage:'prepare_guide',failure_reason:'guide_preparation_failed'},
  {name:'idprom_process_error',error_stage:'local_finish',failure_reason:'local_finish_failed'}
 ]);
});
