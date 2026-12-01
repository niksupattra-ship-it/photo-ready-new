import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {promisify} from 'node:util';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../auth-store.js',import.meta.url),'utf8');
function fixture(){
 const state={users:[],sessions:[],queries:[],connected:0,released:0,failSession:false,insertError:null};let backup;
 const result=rows=>({rows,rowCount:rows.length});
 const query=async(sql,args=[],channel='pool')=>{
  state.queries.push({sql,channel});
  if(sql==='BEGIN'){backup={users:[...state.users],sessions:[...state.sessions]};return result([])}
  if(sql==='ROLLBACK'){state.users=backup.users;state.sessions=backup.sessions;return result([])}
  if(sql==='COMMIT'||sql.startsWith('CREATE TABLE'))return result([]);
  if(sql.startsWith('SELECT id FROM users WHERE email'))return result(state.users.filter(u=>u.email===args[0]));
  if(sql.startsWith('SELECT id FROM users WHERE wallet_id'))return result(state.users.filter(u=>u.wallet_id===args[0]));
  if(sql.startsWith('SELECT id,email,password_hash,wallet_id'))return result(state.users.filter(u=>u.email===args[0]));
  if(sql.startsWith('INSERT INTO users')){if(state.insertError)throw state.insertError;state.users.push({id:args[0],email:args[1],password_hash:args[2],wallet_id:args[3]});return result([])}
  if(sql.startsWith('INSERT INTO user_sessions')){if(state.failSession)throw Error('fixture session unavailable');state.sessions.push({token_hash:args[0],user_id:args[1]});return result([])}
  throw Error('Unexpected auth SQL in fixture: '+sql);
 };
 const pool={query:(sql,args)=>query(sql,args),async connect(){state.connected++;return {query:(sql,args)=>query(sql,args,'transaction'),release(){state.released++}}}};
 const pg={Pool:class{constructor(){return pool}}},store=Function('crypto','pg','promisify','process',source.replace(/^import .*;\n/gm,'').replace(/export /g,'')+';return {registerUser,loginUser};')(crypto,pg,promisify,{env:{DATABASE_URL:'postgres://inert-test'}});
 return {state,...store};
}
test('failed initial session rolls registration back and leaves the same email and wallet retryable',async()=>{
 const f=fixture();f.state.failSession=true;await assert.rejects(f.registerUser('retry@example.invalid','fixture-password','wallet'),/session unavailable/);assert.equal(f.state.users.length,0);assert.equal(f.state.sessions.length,0);assert.equal(f.state.connected,f.state.released);
 f.state.failSession=false;const out=await f.registerUser('retry@example.invalid','fixture-password','wallet');assert(out.ok);assert.equal(f.state.users.length,1);assert.equal(f.state.sessions.length,1);assert.equal(f.state.connected,f.state.released);
 const writes=f.state.queries.filter(q=>q.sql.startsWith('INSERT INTO'));assert(writes.every(q=>q.channel==='transaction'),'Member and first session must share one transaction');
});
test('registration returns ordinary validation errors after a unique-index race and releases the connection',async()=>{
 for(const [constraint,error] of [['users_email_key','email_exists'],['users_wallet_id_key','wallet_in_use']]){const f=fixture();f.state.insertError=Object.assign(Error('inert conflict'),{code:'23505',constraint});assert.deepEqual(await f.registerUser('race@example.invalid','fixture-password','wallet'),{ok:false,error});assert.equal(f.state.users.length,0);assert.equal(f.state.sessions.length,0);assert.equal(f.state.released,1);assert.equal(f.state.queries.at(-1).sql,'ROLLBACK');}
});
test('registration validates unsupported credentials before touching storage',async()=>{
 const f=fixture();for(const password of [null,{},'', 'short','x'.repeat(129)])assert.equal((await f.registerUser('valid@example.invalid',password,'wallet')).error,'weak_password');for(const email of ['bad','a'.repeat(250)+'@example.invalid'])assert.equal((await f.registerUser(email,'fixture-password','wallet')).error,'invalid_email');assert.equal(f.state.queries.length,0);assert.equal(f.state.connected,0);
});
test('registration preserves salted password and hashed session contracts used by existing login',async()=>{
 const f=fixture(),out=await f.registerUser(' User@Example.Invalid ','fixture-password','wallet');assert.equal(out.email,'user@example.invalid');assert.match(f.state.users[0].password_hash,/^[a-f0-9]{32}:[a-f0-9]{128}$/);assert.equal(f.state.sessions[0].token_hash,crypto.createHash('sha256').update(out.token).digest('hex'));assert((await f.loginUser('USER@example.invalid','fixture-password')).ok);assert.equal((await f.loginUser(out.email,'wrong-password')).error,'invalid_login');assert.equal(f.state.users.length,1);
});
test('registration responses disable caching even when no account can be created',async()=>{
 const server=await readFile(new URL('../server.js',import.meta.url),'utf8'),a=server.indexOf('app.post("/api/auth/register"'),b=server.indexOf('\n// New clients request authentication',a);let handler;
 const env={app:{post:(path,fn)=>handler=fn},walletId:()=>'',ensureWallet(){throw Error('must not create wallet')},registerUser(){throw Error('must not create account')}};
 Function('env','with(env){'+server.slice(a,b)+'}')(env);const headers={},res={set:(k,v)=>{headers[k]=v},status(n){this.code=n;return this},json(body){this.body=body;return this}};await handler({body:{}},res);assert.equal(res.code,400);assert.equal(headers['Cache-Control'],'no-store');
});
