// Run with Node 22.18+ and @electric-sql/pglite installed, disposable DB only.
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const db=new PGlite();
await db.exec('create role anon; create role authenticated; create role service_role bypassrls;');
for(const file of ['council.sql','migrations/202612250001_keeper.sql'])await db.exec(readFileSync('supabase/'+file,'utf8'));
const keeper='k'.repeat(42),admin='a'.repeat(42);
const env={TAROT_ADMIN_SECRET:admin,SUPABASE_SERVICE_ROLE_KEY:'test',TAROT_KEEPER_TOKEN_HASH:createHash('sha256').update(keeper).digest('hex')};
globalThis.Deno={env:{get:k=>env[k]}};
const {handle}=await import('../supabase/functions/tarot-council/index.ts');
globalThis.fetch=async(_,opts)=>{
 const {q,credential,identity_kind,replacement}=JSON.parse(opts.body);
 try{
 const r=await db.query('select public.tarot_request($1,$2,$3,$4) as data',[JSON.stringify(q),credential,identity_kind,replacement]);
 return Response.json(r.rows[0].data)
 }catch(e){if(!['23505','P0001'].includes(e.code))console.error(e.message,e.where);return Response.json({code:e.code,message:e.message},{status:400})}
};
async function call(key,action,args={},status=200){
 const r=await handle(new Request('http://localhost/',{method:'POST',headers:{Authorization:'Bearer '+key},body:JSON.stringify({action,...args})}));
 const d=await r.json();assert.equal(r.status,status,JSON.stringify(d));return d;
}
await db.exec('set role anon');
await assert.rejects(db.query("select public.tarot_request('{}','x','keeper',null)"));
await db.exec('set role service_role');
await call(keeper,'keeper_check');
await call(admin,'read',{},403);
const {id,token}=await call(keeper,'admin_invite');
await call(token,'admin_list',{keeper:true},403);
await call(token,'knock',{alias:'访客',who:'我',why:'学习',seek:'交流'});
await call(token,'post',{kind:'发言',body:'test'},403);
await call(keeper,'admin_seat',{id,seat:9});
const s=await call(keeper,'post',{kind:'委托',body:'开会'});
assert.equal(s.posts[0].seat,null);
assert.equal(s.members.length,1);
await call(token,'accept',{ref:1});
await call(keeper,'finish',{ref:1});
await call(token,'open',{body:'test'},403);
assert.equal((await call(keeper,'open',{body:'test'})).session.topic,'test');
assert.match((await call(keeper,'close')).session.phase,/已散会/);
const rotated=await call(keeper,'admin_rotate',{id});
await call(token,'read',{},403);
assert.equal((await call(rotated.token,'read')).seat,9);
await call(keeper,'admin_release',{id});
await call(keeper,'admin_retire',{id});
await call(rotated.token,'read',{},403);
await db.close();
console.log('Tarot cloud checks passed');
