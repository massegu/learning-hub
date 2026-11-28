'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
function fixture(){
 const state={
   LH_CONFIG:{staging:true},
   location:{hostname:'gliax-staging.pages.dev'},
   crypto:{getRandomValues:array=>(array[0]=1,array[1]=2,array)},
   GliaxR192AR:{gradeRuleAction(){}},
   GliaxR192Planning:{gradePlanning(){}},
   GliaxR192Constraints:{gradeConstraints(){}},
   GliaxR192GoalChange:{gradeGoalChange(){}},
   GliaxR192Supervision:{gradeSupervision(){}},
   GliaxR192Diversity:{ages:['early','junior','primary','middle','teen'],levels:[1,2,3],candidates:()=>[{id:'CP01',item:{family:'CP',ageBand:'early',level:1}}]},
   GliaxR192Selector:{createSelector:()=>({next:()=>({item:{id:'CP01',family:'CP',ageBand:'early',level:1}})}),presentationSeed:()=>123},
   GliaxR195Antirepetition:{enabled:()=>true,choose:async()=>({item:{id:'CP01',family:'CP',ageBand:'early',level:1}})}
 };
 state.globalThis=state;state.window=state;
 const source=fs.readFileSync(path.join(__dirname,'..','js','gliax-r192-practice.js'),'utf8');
 vm.runInNewContext(source,state,{filename:'gliax-r192-practice.js'});
 return state;
}
test('R19.5 active without authenticated context must not fall back to R19.2',()=>{
 const env=fixture();
 assert.throws(()=>env.GliaxR192Practice.createSession('qa').next('CP','executive','early',1),/profesional y un perfil autenticados/);
});
test('independent practice sessions can still use the legacy selector',()=>{
 const env=fixture();
 const item=env.GliaxR192Practice.createSession('qa',{sessionOnly:true}).next('CP','executive','early',1);
 assert.equal(item.id,'CP01');
});
test('authenticated session obtains R19.5 item and does not change level',async()=>{
 const env=fixture();
 const item=await env.GliaxR192Practice.createSession('qa',{api:{},profileId:'p',userId:'u'}).next('CP','executive','early',1);
 assert.equal(item.id,'CP01');
 assert.equal(item.level,1);
});

test('R19.5 disabled uses the legacy selector without a profile context',()=>{
 const env=fixture();
 env.GliaxR195Antirepetition.enabled=()=>false;
 const item=env.GliaxR192Practice.createSession('qa').next('CP','executive','early',1);
 assert.equal(item.id,'CP01');
});
