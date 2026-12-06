import test from 'node:test';
import assert from 'node:assert/strict';
import {describePortraitFailure} from '../src/portrait-process-failure.js';
test('daily limits offer tomorrow while paid exhaustion and unavailable checks stay distinct',()=>{
 for(const code of ['daily_trial_limit','english_ai_daily_limit']){
  const notice=describePortraitFailure({code,status:402});
  assert.equal(notice.title,'ใช้สิทธิ์ทดลองใช้ฟรีวันนี้แล้ว กรุณาลองใหม่พรุ่งนี้');
  assert.equal(notice.message,'');
  assert.equal(notice.code,'daily_trial_limit');
  const english=describePortraitFailure({code,status:402},true);
  assert.equal(english.title,'Daily free trial used');
  assert.equal(english.message,'You have used your free trial for today. The allowance resets at midnight in Thailand.');
 }
 for(const code of ['thai_work_ai_exhausted','thai_work_ai_expired','thai_account_ai_exhausted','trial_unavailable','credit_required']){
  const notice=describePortraitFailure({code,status:402});
  assert.notEqual(notice.code,'daily_trial_limit');
  assert.notEqual(notice.message,'กรุณาลองใหม่พรุ่งนี้');
 }
});
