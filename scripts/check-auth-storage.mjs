import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {promisify} from 'node:util';
import {readFile} from 'node:fs/promises';
// In-memory SQL only. No production credentials, email, account or payment writes.
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite(),cases=[];let tail=Promise.resolve(),injected=null,connections=0,releases=0;
const lock=async()=>{let release;const previous=tail;tail=new Promise(r=>release=r);await previous;return release};
const query=async(sql,args=[])=>{if(injected&&sql.includes(injected.match)){const error=injected.error;injected=null;throw error}const r=await db.query(sql,args);return {...r,rowCount:r.rowCount??r.affectedRows??r.rows.length}};
const pool={async query(sql,args){const release=await lock();try{return await query(sql,args)}finally{release()}},async connect(){const release=await lock();connections++;return {query,release(){releases++;release()}}}};
const pg={Pool:class{constructor(){return pool}}},source=await readFile(new URL('../auth-store.js',import.meta.url),'utf8');
const store=Function('crypto','pg','promisify','process',source.replace(/^import .*;\n/gm,'').replace(/export /g,'')+';return {registerUser,loginUser,authUser,walletHasAccount,createPasswordReset,resetPassword};')(crypto,pg,promisify,{env:{DATABASE_URL:'postgres://isolated-auth-fixture'}});
const check=async(name,fn)=>{await fn();cases.push(name);console.log('PASS '+name)},request=token=>({get:()=>token?'Bearer '+token:''}),row=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
let account,password='fixture-password-123';
try{
 await db.exec('CREATE TABLE wallets(id text PRIMARY KEY,credits integer DEFAULT 7);');
 for(const id of ['w1','w2','w3','w4','w5','w6','w7','w8'])await db.query('INSERT INTO wallets(id) VALUES($1)',[id]);
 await check('registration normalizes email and stores only salted password and token hashes',async()=>{
  account=await store.registerUser(' Audit@Example.Invalid ',password,'w1');assert(account.ok);assert.equal(account.email,'audit@example.invalid');assert.match(account.token,/^[a-f0-9]{64}$/);
  const u=await row('SELECT * FROM users WHERE wallet_id=$1',['w1']),s=await row('SELECT * FROM user_sessions WHERE user_id=$1',[u.id]);assert.match(u.password_hash,/^[a-f0-9]{32}:[a-f0-9]{128}$/);assert(!u.password_hash.includes(password));assert.equal(s.token_hash,crypto.createHash('sha256').update(account.token).digest('hex'));assert.notEqual(s.token_hash,account.token);
 });
 await check('login and bearer authentication preserve the member wallet and reject wrong credentials',async()=>{
  const login=await store.loginUser('AUDIT@example.invalid',password);assert(login.ok);assert.equal(login.walletId,'w1');assert.equal((await store.authUser(request(login.token))).wallet_id,'w1');assert.equal(await store.authUser(request('invalid-token')),null);assert.equal(await store.authUser(request('')),null);assert.equal((await store.loginUser(account.email,'wrong-password')).error,'invalid_login');assert(await store.walletHasAccount('w1'));
 });
 await check('session write failure rolls the account back and permits a clean retry',async()=>{
  injected={match:'INSERT INTO user_sessions',error:Object.assign(Error('fixture-session-outage'),{code:'08006'})};await assert.rejects(store.registerUser('retry@example.invalid',password,'w2'),/fixture-session-outage/);assert.equal((await row('SELECT count(*)::int AS n FROM users WHERE wallet_id=$1',['w2'])).n,0);assert.equal(connections,releases);assert((await store.registerUser('retry@example.invalid',password,'w2')).ok);
 });
 await check('duplicate email and duplicate wallet return ordinary retryable validation results',async()=>{
  assert.equal((await store.registerUser('AUDIT@EXAMPLE.INVALID',password,'w3')).error,'email_exists');assert.equal((await store.registerUser('different@example.invalid',password,'w1')).error,'wallet_in_use');assert.equal((await row('SELECT count(*)::int AS n FROM users')).n,2);
 });
 await check('unique-index races map to correct errors and roll back without ghost accounts',async()=>{
  for(const [constraint,error] of [['users_email_key','email_exists'],['users_wallet_id_key','wallet_in_use']]){injected={match:'INSERT INTO users',error:Object.assign(Error('fixture-unique-conflict'),{code:'23505',constraint})};assert.equal((await store.registerUser('race@example.invalid',password,'w3')).error,error);assert.equal((await row('SELECT count(*)::int AS n FROM users WHERE wallet_id=$1',['w3'])).n,0);}
 });
 await check('failed commit leaves no member or session and releases its connection',async()=>{
  injected={match:'COMMIT',error:Error('fixture-commit-outage')};await assert.rejects(store.registerUser('commit@example.invalid',password,'w3'),/fixture-commit-outage/);assert.equal((await row('SELECT count(*)::int AS n FROM users WHERE wallet_id=$1',['w3'])).n,0);assert.equal(connections,releases);
 });
 await check('invalid and oversized credentials are rejected before opening a transaction',async()=>{
  const before=connections;for(const value of ['',null,{},'short','x'.repeat(129)])assert.equal((await store.registerUser('valid@example.invalid',value,'w3')).error,'weak_password');for(const email of ['bad',('a'.repeat(250))+'@example.invalid'])assert.equal((await store.registerUser(email,password,'w3')).error,'invalid_email');assert.equal(connections,before);assert((await store.registerUser('max@example.invalid','x'.repeat(128),'w3')).ok);assert((await store.loginUser('max@example.invalid','x'.repeat(128))).ok);
 });
 await check('expired sessions are denied without affecting an active login',async()=>{
  await db.query("UPDATE user_sessions SET expires_at=now()-interval '1 second' WHERE token_hash=$1",[crypto.createHash('sha256').update(account.token).digest('hex')]);assert.equal(await store.authUser(request(account.token)),null);assert((await store.loginUser(account.email,password)).ok);
 });
 await check('reset links are hashed, bounded and throttled; unknown emails create no link',async()=>{
  assert.equal(await store.createPasswordReset('unknown@example.invalid'),null);const reset=await store.createPasswordReset(account.email);assert.match(reset.token,/^[a-f0-9]{64}$/);assert.equal(await store.createPasswordReset(account.email),null);const r=await row('SELECT * FROM password_resets');assert.notEqual(r.token_hash,reset.token);assert.equal(r.token_hash,crypto.createHash('sha256').update(reset.token).digest('hex'));assert(new Date(r.expires_at)-new Date(r.created_at)<=30*60*1000+100);account.reset=reset;
 });
 await check('successful reset revokes old sessions and sibling links while preserving wallet credits',async()=>{
  const old=await store.loginUser(account.email,password),credits=await row('SELECT * FROM wallets WHERE id=$1',['w1']);await db.query("UPDATE password_resets SET created_at=now()-interval '2 minutes'");const sibling=await store.createPasswordReset(account.email);
  assert((await store.resetPassword(account.reset.token,'new-fixture-password')).ok);assert.equal(await store.authUser(request(old.token)),null);assert.equal((await store.loginUser(account.email,password)).ok,false);assert((await store.loginUser(account.email,'new-fixture-password')).ok);assert.equal((await store.resetPassword(account.reset.token,'other-fixture-password')).error,'invalid_reset');assert.equal((await store.resetPassword(sibling.token,'other-fixture-password')).error,'invalid_reset');assert.deepEqual(await row('SELECT * FROM wallets WHERE id=$1',['w1']),credits);
 });
 await check('malformed, expired and weak-password reset requests do not change a password',async()=>{
  assert.equal((await store.resetPassword('not-a-token','new-password')).error,'invalid_reset');assert.equal((await store.resetPassword('a'.repeat(64),'tiny')).error,'weak_password');const r=await store.createPasswordReset('retry@example.invalid');await db.query("UPDATE password_resets SET expires_at=now()-interval '1 second' WHERE token_hash=$1",[crypto.createHash('sha256').update(r.token).digest('hex')]);assert.equal((await store.resetPassword(r.token,'new-password')).error,'invalid_reset');assert((await store.loginUser('retry@example.invalid',password)).ok);
 });
 await check('simultaneous duplicate signup creates one account and session only',async()=>{
  const out=await Promise.all([store.registerUser('parallel@example.invalid',password,'w4'),store.registerUser('parallel@example.invalid',password,'w5')]);assert.equal(out.filter(x=>x.ok).length,1);assert.equal(out.filter(x=>x.error==='email_exists').length,1);assert.equal((await row('SELECT count(*)::int AS n FROM users WHERE email=$1',['parallel@example.invalid'])).n,1);assert.equal(connections,releases);
 });
 console.log(JSON.stringify({passed:cases.length,cases,scope:'Actual auth SQL and crypto against isolated PGlite; no real account, session, email or payment changes',limits:'The serialized connection adapter does not reproduce native PostgreSQL multi-process scheduling; unique-index failure branches are injected explicitly.'}));
}finally{await db.close()}
