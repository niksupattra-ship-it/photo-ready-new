import test from 'node:test';
import assert from 'node:assert/strict';
import {describePortraitFailure} from '../src/portrait-process-failure.js';
test('daily limits offer tomorrow while paid exhaustion and unavailable checks stay distinct',()=>{
 for(const code of ['daily_trial_limit','english_ai_daily_limit']){
  const notice=describePortraitFailure({code,status:402});
  assert.equal(notice.title,'ทดลองใช้ฟรี 2 ครั้ง ต่อวันครบแล้ว กรุณาลองใหม่พรุ่งนี้');
  assert.equal(notice.message,'');
  assert.equal(notice.code,'daily_trial_limit');
 }
 for(const code of ['thai_work_ai_exhausted','thai_work_ai_expired','thai_account_ai_exhausted','trial_unavailable','credit_required']){
  const notice=describePortraitFailure({code,status:402});
  assert.notEqual(notice.code,'daily_trial_limit');
  assert.notEqual(notice.message,'กรุณาลองใหม่พรุ่งนี้');
 }
});
