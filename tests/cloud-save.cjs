// Run with node tests/cloud-save.cjs. No real Supabase client or network access.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const storage = new Map();
const context = vm.createContext({
  console, setTimeout, clearTimeout, performance,
  window: {}, document: {},
  localStorage: {
    getItem: key => storage.get(key) || null,
    setItem: (key,value) => storage.set(key,value),
    removeItem: key => storage.delete(key)
  }
});
const Online = vm.runInContext(fs.readFileSync(__dirname+'/../network.js','utf8')+';OnlineWorld',context);
const hooks = {profileId:()=> 'guest', validLocal:p=>!!p.name};
const profile = {name:'Test',place:'park',message:'',color:'mint'};
const life = {coins:150,auto_life:false,cosmetics:[],active_status:''};
async function run() {
  const online = new Online(hooks);
  const calls = [];
  let failing = false;
  online.uid = 'local-only';
  online.client = {from:()=>({upsert:async payload=>{
    calls.push(payload);
    if (failing) throw Error('offline');
    return {error:payload.interior==='park'?{code:'23514',message:'robots_interior_valid'}:null};
  }})};
  online.saveCloudProfile(profile,'park',life);
  assert.equal(online.pendingSave,null);
  online.saveReady=true;
  const flush=async()=>{online.lastWrite=0;await online.flushSave();};
  for(let i=0;i<30;i++) online.saveCloudProfile(profile,'park',life);
  await flush();
  assert.equal(calls.length,2);
  assert.equal(calls[1].interior,null);
  assert.equal(calls[1].coins,150);
  online.saveCloudProfile(profile,'park',life);
  assert.equal(online.pendingSave,null);
  failing=true;
  online.saveCloudProfile({...profile,name:'New'},'park',life);
  await online.flushSave();
  assert.equal(calls.length,2);
  await flush();
  await flush();
  assert.equal(calls.length,4);
  assert.equal(online.failures,2);
  assert.equal(online.readPending().name,'New');
  failing=false;
  await flush();
  assert.equal(calls.length,5);
  assert.equal(online.readPending(),null);
  assert.equal(calls.at(-1).interior,null);
  const denied=new Online(hooks);
  const query={select:()=>query,eq:()=>query,maybeSingle:async()=>({error:Error('read failed')})};
  context.window.supabase={createClient:()=>({
    auth:{getSession:async()=>({data:{session:{user:{id:'test'}}}})},
    from:()=>query
  })};
  await denied.connect(profile,()=>null);
  assert.equal(denied.saveReady,false);
  assert.equal(denied.pendingSave,null);
  console.log('Cloud save checks passed.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
