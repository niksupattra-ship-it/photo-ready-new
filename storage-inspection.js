import {timingSafeEqual} from 'node:crypto';
export function databaseServiceFor(value){
 try{const host=new URL(value).hostname.toLowerCase();return ({'postgres.railway.internal':'Postgres','postgres-gw0t.railway.internal':'Postgres-Gw0T'})[host]||'unidentified'}catch{return 'unidentified'}
}
// A narrow, opt-in read-only operations endpoint. Never return connection strings,
// credentials, account records, images or payment contents.
export function registerStorageInspection(app,{pool,key=()=>process.env.IDPROM_STORAGE_INSPECTION_KEY,url=()=>process.env.DATABASE_URL}){
 app.get('/api/operations/storage',async(req,res)=>{
  res.set('Cache-Control','private, no-store');
  const expected=String(key()||''),provided=String(req.get('X-IDPROM-Storage-Key')||'');
  if(expected.length<64||provided.length!==expected.length||!timingSafeEqual(Buffer.from(expected),Buffer.from(provided)))return res.sendStatus(404);
  let client;
  try{
   client=await pool.connect();await client.query('BEGIN READ ONLY');
   const {rows:[database]}=await client.query('SELECT pg_database_size(current_database())::text AS bytes');
   const {rows:tables}=await client.query(`SELECT relname AS name,n_live_tup::text AS estimated_rows,pg_total_relation_size(relid)::text AS bytes FROM pg_stat_user_tables ORDER BY pg_total_relation_size(relid) DESC LIMIT 25`);
   await client.query('COMMIT');res.json({databaseService:databaseServiceFor(url()),databaseBytes:database.bytes,tables});
  }catch{if(client)await client.query('ROLLBACK').catch(()=>{});res.status(503).json({error:'storage_report_unavailable'})}finally{client?.release()}
 });
}
