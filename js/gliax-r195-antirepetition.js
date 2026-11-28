(function(root){
'use strict';
const DOMAIN='gliax:r195',API_URL='https://wejcfaralctolzxjbcil.supabase.co',ORIGIN='https://gliax-staging.pages.dev',PREFIX='lh:r195-exposure:v1:';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const FAMILIES=new Set(['CP','EC','IN','AR','planning','constraints','goal-change','supervision']);
const AGES=new Set(['early','junior','primary','middle','teen']);
function enabled(config=root.LH_CONFIG,location=root.location){
 return config?.r195AntiRepetition===true&&config?.staging===true&&config?.supabaseUrl===API_URL&&location?.origin===ORIGIN;
}
function validQuery(q){return q&&FAMILIES.has(q.family)&&AGES.has(q.ageBand)&&[1,2,3].includes(q.level);}
function context(api,profileId,userId){
 if(!enabled())throw Error('R19.5 inactive');
 if(!UUID.test(profileId)||!UUID.test(userId)||api?.user?.id!==userId)throw Error('R19.5 profile identity invalid');
}
function storage(){if(!root.localStorage)throw Error('R19.5 persistent outbox unavailable');return root.localStorage;}
function prefix(u,p){return PREFIX+u+':'+p+':';}
function record(row){
 try {const x=JSON.parse(row.mechanic_signature);return row?.item_signature&&UUID.test(row.item_signature)&&x.caseId&&validQuery(x)
  ? {caseId:x.caseId,semanticClusterId:x.semanticClusterId||null,mechanismId:x.mechanismId||'',structureId:x.structureId||'',
   collisionKind:x.collisionKind||null,lateConfirmation:x.lateConfirmation===true}:null;
 }catch{return null;}
}
function clearProfileData(userId,profileId){
 if(!UUID.test(userId)||!UUID.test(profileId))throw Error('R19.5 invalid erasure identity');
 const store=storage(),pre=prefix(userId,profileId),conflicts='lh:r195-exposure-conflicts:v1:'+userId+':'+profileId;
 const keys=[];
 for(let i=0;i<store.length;i++){
  const key=store.key(i);
  if(key?.startsWith(pre)||key===conflicts)keys.push(key);
 }
 for(const key of keys)store.removeItem(key);
 return {cleared:keys.length};
}
function pending(userId,profileId){
 const store=storage(),found=[],pre=prefix(userId,profileId);
 for(let i=0;i<store.length;i++){
  const key=store.key(i);if(!key?.startsWith(pre))continue;
  let value;try{value=JSON.parse(store.getItem(key));}catch{throw Error('R19.5 pending event corrupted');}
  if(value?.userId!==userId||value?.profileId!==profileId||!UUID.test(value?.requestId))throw Error('R19.5 pending identity mismatch');
  found.push({key,value});
 }
 return found;
}
async function flushPending(api,profileId,userId){
 context(api,profileId,userId);
 for(const entry of pending(userId,profileId)){
  if(api.user?.id!==userId)throw Error('R19.5 account changed');
  const {data,error}=await api.client.rpc('r195_confirm',{p_profile:profileId,p_request:entry.value.requestId});
  if(error||data?.status!=='confirmed'||data?.caseId!==entry.value.caseId)
   throw Error('R19.5 pending exposure not confirmed; selection blocked');
  // Conflict metadata lives in the owner's server-side content history.
  // Never create a second durable copy in localStorage (GDPR erasure safety).
  storage().removeItem(entry.key);
 }
 return true;
}
async function history(api,profileId,userId){
 const rows=[],PAGE=500,MAX=10000;
 for(let offset=0;offset<MAX;offset+=PAGE){
  const {data,error}=await api.client.from('content_seen').select('item_signature,mechanic_signature,created_at')
   .eq('user_id',userId).eq('profile_id',profileId).eq('domain',DOMAIN)
   .order('created_at',{ascending:false}).range(offset,offset+PAGE-1);
  if(error||api.user?.id!==userId)throw Error('R19.5 history inaccessible');
  rows.push(...(data||[]));
  if((data||[]).length<PAGE){
   const decoded=rows.map(record);
   if(decoded.some(entry=>!entry))throw Error('R19.5 history integrity check failed; refusing silent repetition');
   return decoded;
  }
 }
 throw Error('R19.5 history limit reached');
}
function descriptors(pool,exposures,seed){
 const scheduler=root.GliaxR194Scheduler;
 if(!scheduler?.choose)throw Error('R19.5 planner unavailable');
 const entries=pool.filter(x=>x?.id&&x?.item).map(x=>({...x,caseId:x.id,
   semanticClusterId:x.item.semanticClusterId||null,mechanismId:x.mechanism||'',structureId:x.structure||''}));
 const sorted=[],seen=[...exposures];
 while(sorted.length<entries.length){
  const {item}=scheduler.choose({candidates:entries,exposures:seen,seed});
  if(!item)break;
  sorted.push({caseId:item.caseId,family:item.item.family,ageBand:item.item.ageBand,level:item.item.level,
   mechanismId:item.mechanismId,structureId:item.structureId,semanticClusterId:item.semanticClusterId,
   contentVersion:item.item.contentVersion||'unversioned'});
  seen.push({caseId:item.caseId,semanticClusterId:item.semanticClusterId,mechanismId:item.mechanismId,structureId:item.structureId});
 }
 return sorted;
}
async function choose({api,profileId,userId,query,pool,seed}){
 if(!validQuery(query)||!Array.isArray(pool))throw TypeError('R19.5 invalid selection query');
 context(api,profileId,userId);
 await flushPending(api,profileId,userId);
 const owner=await api.client.from('learner_profiles').select('id').eq('id',profileId).maybeSingle();
 if(owner.error||owner.data?.id!==profileId||api.user?.id!==userId)throw Error('R19.5 profile ownership not confirmed');
 const ordered=descriptors(pool,await history(api,profileId,userId),seed);
 if(!ordered.length)return {item:null,reason:'coverage_exhausted'};
 const requestId=api.createAttemptId();
 if(!UUID.test(requestId))throw Error('R19.5 invalid request ID');
 const {data,error}=await api.client.rpc('r195_reserve',{p_profile:profileId,p_request:requestId,
  p_candidates:ordered,p_family:query.family,p_age:query.ageBand,p_level:query.level});
 if(error)throw Error('R19.5 atomic reservation failed: '+(error.code||'unknown'));
 if(data?.status==='coverage_exhausted')return {item:null,reason:'coverage_exhausted'};
 if(data?.status!=='reserved'||data.requestId!==requestId)throw Error('R19.5 unexpected reservation reply');
 const picked=pool.find(x=>x?.id===data.caseId);
 if(!picked||picked.item.family!==query.family||picked.item.ageBand!==query.ageBand||picked.item.level!==query.level)
  throw Error('R19.5 selection contradicts professional controls');
 return {item:{...picked.item,_r195Tracking:{requestId,profileId,userId,caseId:picked.id}},reason:'server_reserved'};
}
async function markPresented(item,api){
 const t=item?._r195Tracking;if(!t)throw Error('R19.5 missing reservation');
 context(api,t.profileId,t.userId);
 if(!UUID.test(t.requestId))throw Error('R19.5 invalid reservation');
 const key=prefix(t.userId,t.profileId)+t.requestId, data={userId:t.userId,profileId:t.profileId,requestId:t.requestId,caseId:t.caseId};
 const store=storage(),old=store.getItem(key);
 if(old&&old!==JSON.stringify(data))throw Error('R19.5 pending event conflicts');
 store.setItem(key,JSON.stringify(data)); // Persist before any network await.
 await flushPending(api,t.profileId,t.userId);
 return {confirmed:true,requestId:t.requestId};
}
async function releaseUnpresented(item,api){
 const t=item?._r195Tracking;
 if(!t||!enabled())return {status:'not_managed'};
 if(!UUID.test(t.requestId)||!UUID.test(t.profileId)||!UUID.test(t.userId))
  throw Error('R19.5 invalid release identity');
 // Never release a confirmed or potentially shown card. Durable outbox wins over cleanup.
 const key=prefix(t.userId,t.profileId)+t.requestId;
 if(storage().getItem(key)!==null)return {status:'pending_confirmation'};
 if(api?.user?.id!==t.userId)return {status:'account_changed'};
 const {data,error}=await api.client.rpc('r195_release',{p_profile:t.profileId,p_request:t.requestId});
 if(error||!['released','absent','confirmed'].includes(data?.status))throw Error('R19.5 release could not be verified');
 return data;
}
function observeVisible(item,api,element,onError=()=>{}){
 if(!enabled()||!item?._r195Tracking||!element)return ()=>{};
 let disposed=false,started=false;
 const visible=()=>!root.document?.hidden&&element.isConnected!==false&&
  (typeof element.getClientRects!=='function'||element.getClientRects().length>0);
 const check=()=>{
  if(disposed||started||!visible())return;
  started=true;
  Promise.resolve(markPresented(item,api)).catch(error=>{if(!disposed)onError(error);});
  root.document?.removeEventListener?.('visibilitychange',check);
 };
 root.document?.addEventListener?.('visibilitychange',check);
 if(typeof root.requestAnimationFrame==='function')root.requestAnimationFrame(check);
 else Promise.resolve().then(check);
 return ()=>{
   disposed=true;
   root.document?.removeEventListener?.('visibilitychange',check);
   if(!started)Promise.resolve(releaseUnpresented(item,api)).catch(error=>{
     // A failed release expires on the server. Never mark an unseen exercise as viewed.
     console.warn('R19.5 unused reservation release pending expiry',error?.message);
   });
 };
}
async function collisionHistory(api,profileId,userId){
 context(api,profileId,userId);
 return (await history(api,profileId,userId))
   .filter(entry=>entry.collisionKind)
   .map(entry=>({caseId:entry.caseId,collisionKind:entry.collisionKind,lateConfirmation:entry.lateConfirmation}));
}
const api={enabled,choose,markPresented,observeVisible,releaseUnpresented,flushPending,collisionHistory,clearProfileData,record,DOMAIN};
root.GliaxR195Antirepetition=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
