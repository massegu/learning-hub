'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const pilot=require('../js/gliax-r195-antirepetition.js');
const P='11111111-1111-4111-8111-111111111111',U='22222222-2222-4222-8222-222222222222';
const ids=['33333333-3333-4333-8333-333333333333','44444444-4444-4444-8444-444444444444','55555555-5555-4555-8555-555555555555'];
const q={family:'CP',ageBand:'junior',level:2};
const bank=['a','b'].map((id,i)=>({id,mechanism:'m'+i,structure:'s'+i,item:{id,family:'CP',ageBand:'junior',level:2,contentVersion:'1'}}));
function setup({offline=false}={}){
 const mem=new Map();
 globalThis.localStorage={get length(){return mem.size},key(i){return [...mem.keys()][i]??null},getItem(k){return mem.get(k)??null},setItem(k,v){mem.set(k,String(v))},removeItem(k){mem.delete(k)}};
 globalThis.LH_CONFIG={r195AntiRepetition:true,staging:true,supabaseUrl:'https://wejcfaralctolzxjbcil.supabase.co'};
 globalThis.location={origin:'https://gliax-staging.pages.dev'};
 globalThis.GliaxR194Scheduler={choose({candidates,exposures}){const used=new Set(exposures.map(x=>x.caseId));return {item:candidates.find(x=>!used.has(x.caseId))||null}}};
 const reservations=new Map(),history=[],state={offline},serial={id:0};
 const api={user:{id:U},createAttemptId:()=>ids[serial.id++%ids.length],client:{
  from(table){
   if(table==='learner_profiles')return {select:()=>({eq:()=>({maybeSingle:async()=>({data:{id:P}})})})};
   assert.equal(table,'content_seen');return {select(){return {eq(){return this},order(){return this},range:async(a,b)=>({data:history.slice(a,b+1)})}}};
  },
  async rpc(fn,args){
   if(fn==='r195_reserve'){
    await Promise.resolve();
    const used=new Set([...reservations.values()].map(x=>x.caseId).concat(history.map(x=>JSON.parse(x.mechanic_signature).caseId)));
    const chosen=args.p_candidates.find(x=>!used.has(x.caseId));
    const data=chosen?{status:'reserved',caseId:chosen.caseId,requestId:args.p_request}:{status:'coverage_exhausted'};
    if(chosen)reservations.set(args.p_request,data);
    return {data};
   }
   if(fn==='r195_release'){
    const existing=reservations.get(args.p_request);
    if(!existing)return {data:{status:'absent'}};
    if(history.some(x=>x.item_signature===args.p_request))return {data:{status:'confirmed'}};
    reservations.delete(args.p_request);return {data:{status:'released'}};
   }
   assert.equal(fn,'r195_confirm');
   if(state.offline)return {error:{code:'NETWORK'}};
   const row=reservations.get(args.p_request);
   if(!row)return {error:{code:'NOT_FOUND'}};
   if(!history.some(x=>x.item_signature===args.p_request))history.unshift({item_signature:args.p_request,mechanic_signature:JSON.stringify({caseId:row.caseId,family:'CP',ageBand:'junior',level:2})});
   return {data:{status:'confirmed',caseId:row.caseId}};
  }
 }};
 return {api,history,reservations,mem,state};
}
const choose=(api,query=q)=>pilot.choose({api,profileId:P,userId:U,query,pool:bank,seed:'r195-QA'});
test('off by default and staging-only',()=>{
 assert.equal(pilot.enabled({}, {origin:'https://gliax-staging.pages.dev'}),false);
 assert.equal(pilot.enabled({r195AntiRepetition:true,staging:true,supabaseUrl:'https://duvdwsbzrivtxgeqvsln.supabase.co'},{origin:'https://gliax-staging.pages.dev'}),false);
});
test('two concurrent requests reserve separate cases without changing professional level',async()=>{
 const t=setup(),[a,b]=await Promise.all([choose(t.api),choose(t.api)]);
 assert.notEqual(a.item.id,b.item.id);assert.equal(a.item.level,2);assert.equal(b.item.ageBand,'junior');
 assert.equal(t.history.length,0);
});
test('a visible case is confirmed once, never on selection',async()=>{
 const t=setup(),a=await choose(t.api);assert.equal(t.history.length,0);
 await pilot.markPresented(a.item,t.api);
 assert.equal(t.history.length,1);assert.equal(t.mem.size,0);
});
test('pending exposure survives network error, blocks next and retries same UUID',async()=>{
 const t=setup({offline:true}),a=await choose(t.api);
 await assert.rejects(pilot.markPresented(a.item,t.api),/pending exposure/);
 assert.equal(t.mem.size,1);
 await assert.rejects(choose(t.api),/pending exposure/);
 t.state.offline=false;await pilot.flushPending(t.api,P,U);
 assert.equal(t.history.length,1);assert.equal(t.mem.size,0);
 await pilot.flushPending(t.api,P,U);assert.equal(t.history.length,1);
});

test('server-confirmed late collision drains outbox without a second persistent copy',async()=>{
 const t=setup({offline:true}),a=await choose(t.api);
 await assert.rejects(pilot.markPresented(a.item,t.api),/pending exposure/);
 t.state.offline=false;
 const rpc=t.api.client.rpc.bind(t.api.client);
 t.api.client.rpc=async(fn,args)=>{
  const reply=await rpc(fn,args);
  if(fn==='r195_confirm'&&!reply.error)reply.data={...reply.data,conflict:true,
    collisionKind:'overlapping_reservation',lateConfirmation:true};
  return reply;
 };
 await pilot.flushPending(t.api,P,U);
 assert.equal(t.history.length,1);
 assert.equal(t.mem.size,0,'no private shadow audit remains in localStorage');
 assert.deepEqual(await pilot.collisionHistory(t.api,P,U),[]);
});
test('owner can retrieve collision metadata from server-owned history',async()=>{
 const t=setup();
 t.history.push({item_signature:ids[0],mechanic_signature:JSON.stringify({
   caseId:'a',family:'CP',ageBand:'junior',level:2,
   collisionKind:'overlapping_reservation',lateConfirmation:true})});
 const notices=await pilot.collisionHistory(t.api,P,U);
 assert.equal(notices.length,1);
 assert.equal(notices[0].caseId,'a');
 assert.equal(notices[0].lateConfirmation,true);
 assert.equal(t.mem.size,0);
});
test('does not silently repeat exhausted cases',async()=>{
 const t=setup();await choose(t.api);await choose(t.api);
 assert.equal((await choose(t.api)).reason,'coverage_exhausted');
});
test('invalid levels are rejected rather than promoted',async()=>{
 const t=setup();await assert.rejects(choose(t.api,{...q,level:4}),/invalid selection query/);
});

test('unshown reservation can be released and reselected for the same profile',async()=>{
 const t=setup(),first=await choose(t.api);
 assert.equal(t.reservations.size,1);
 const result=await pilot.releaseUnpresented(first.item,t.api);
 assert.equal(result.status,'released');
 assert.equal(t.reservations.size,0);
 const second=await choose(t.api);
 assert.equal(second.item.id,first.item.id);
 assert.equal(t.history.length,0);
});
test('release cannot delete a confirmed exposure',async()=>{
 const t=setup(),first=await choose(t.api);
 await pilot.markPresented(first.item,t.api);
 assert.equal((await pilot.releaseUnpresented(first.item,t.api)).status,'confirmed');
 assert.equal(t.history.length,1);
});
test('release refuses to discard pending exposure when disconnected',async()=>{
 const t=setup({offline:true}),first=await choose(t.api);
 await assert.rejects(pilot.markPresented(first.item,t.api),/pending exposure/);
 assert.equal((await pilot.releaseUnpresented(first.item,t.api)).status,'pending_confirmation');
 assert.equal(t.mem.size,1);assert.equal(t.reservations.size,1);
});
test('different account cannot release a reserved case',async()=>{
 const t=setup(),first=await choose(t.api);
 t.api.user={id:'99999999-9999-4999-8999-999999999999'};
 assert.equal((await pilot.releaseUnpresented(first.item,t.api)).status,'account_changed');
 assert.equal(t.reservations.size,1);
});

test('GDPR erasure removes only outbox keys for the deleted owner and profile',()=>{
 const t=setup();
 const otherProfile='66666666-6666-4666-8666-666666666666';
 const otherUser='77777777-7777-4777-8777-777777777777';
 const ownKey='lh:r195-exposure:v1:'+U+':'+P+':'+ids[0];
 const otherProfileKey='lh:r195-exposure:v1:'+U+':'+otherProfile+':'+ids[1];
 const otherUserKey='lh:r195-exposure:v1:'+otherUser+':'+P+':'+ids[2];
 t.mem.set(ownKey,'pending');
 t.mem.set(otherProfileKey,'keep');
 t.mem.set(otherUserKey,'keep');
 t.mem.set('lh:r195-exposure-conflicts:v1:'+U+':'+P,'legacy');
 const result=pilot.clearProfileData(U,P);
 assert.equal(result.cleared,2);
 assert.equal(t.mem.has(ownKey),false);
 assert.equal(t.mem.has(otherProfileKey),true);
 assert.equal(t.mem.has(otherUserKey),true);
 assert.equal(t.mem.size,2);
});
test('GDPR erasure refuses invalid profile identifiers',()=>{
 setup();
 assert.throws(()=>pilot.clearProfileData(U,'not-a-uuid'),/invalid erasure identity/);
});
