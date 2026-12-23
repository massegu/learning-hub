'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const panel=require('../js/gliax-v2-panel.js');

test('avatars are local decorative illustrations only for early and junior',()=>{
  const early={id:'synthetic-early',name:'P-0001',age_band:'primary',progress:{ageRoute:'early'}};
  const junior={id:'synthetic-junior',name:'P-0004',age_band:'primary',progress:{ageRoute:'junior'}};
  const teen={id:'synthetic-teen',name:'P-0011',age_band:'teen'};
  assert.equal(panel.ageBand(early),'early');
  assert.equal(panel.ageBand(junior),'junior');
  assert.equal(panel.ageBand(teen),'teen');
  assert.match(panel.avatar(early,'early'),/<svg/);
  assert.match(panel.avatar(junior,'junior'),/<svg/);
  assert.doesNotMatch(panel.avatar(teen,'teen'),/<svg/);
  assert.equal(panel.avatar(early,'early'),panel.avatar(early,'early'),'avatar must be stable for the profile');
  assert.doesNotMatch(panel.avatar(early,'early'),/https?:\/\//,'never fetch avatars from remote hosts');
});

test('avatar labels for older ages cannot render markup from profile codes',()=>{
  const teen={id:'synthetic-teen',name:'<img src=x onerror=alert(1)>',age_band:'teen'};
  const markup=panel.avatar(teen,'teen');
  assert.doesNotMatch(markup,/<img|onerror|alert/);
  assert.match(markup,/v2-avatar-abstract/);
});

test('renders a profile dashboard with no invented agenda or outcomes',()=>{
  const profiles=[
    {id:'early',name:'P-0001',age_band:'primary',progress:{ageRoute:'early'}},
    {id:'junior',name:'P-0004',age_band:'primary',progress:{ageRoute:'junior'}},
    {id:'teen',name:'P-0011',age_band:'teen'}
  ];
  const fake={innerHTML:'',querySelectorAll:()=>[]};
  const actions={areaTitle:()=> 'Atención',action:()=>{},selectProfile:()=>{},openArea:()=>{}};
  assert.equal(panel.render({container:fake,profile:profiles[0],profiles,
    areas:[{id:'attention',label:'Atención'}],actions,recent:{status:'ready',items:[]},independent:false}),true);
  assert.match(fake.innerHTML,/Mis perfiles/);
  assert.match(fake.innerHTML,/Perfil activo/);
  assert.match(fake.innerHTML,/Aún no hay resultados guardados/);
  assert.doesNotMatch(fake.innerHTML,/Novedades|Sesiones planificadas|Progreso global|\+12\s*%/);
  assert.match(fake.innerHTML,/data-v2-action="worksheets"/);
});

test('a later active profile is retained among the first three tiles',()=>{
  const profiles=Array.from({length:6},(_,i)=>({id:String(i),name:'P-00'+i,age_band:'teen'}));
  const fake={innerHTML:'',querySelectorAll:()=>[]};
  const actions={areaTitle:()=> 'Memoria',action:()=>{},selectProfile:()=>{},openArea:()=>{}};
  panel.render({container:fake,profile:profiles[5],profiles,areas:[],actions,recent:{status:'loading'},independent:false});
  assert.match(fake.innerHTML,/aria-current="true"/);
  assert.match(fake.innerHTML,/P-005/);
  assert.doesNotMatch(fake.innerHTML,/data-v2-profile="3"/);
});
