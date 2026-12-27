(function(root,factory){
  'use strict';
  const api=factory();
  root.GliaxR195VisualModel=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis,function(){
  'use strict';
  const AGES=Object.freeze(['early','junior','primary','middle','teen']);
  const LEVELS=Object.freeze([1,2,3]);
  const STATUS=Object.freeze(['valid','invalid','uninterpretable','pending_review','incomplete']);
  const VERSION='r19.5-visual-r2-draft-1';
  const PILOTS=Object.freeze([
    Object.freeze({componentType:'RouteBoard',caseId:'CP195-J2-04',label:'Cambiar una ruta',area:'executive'}),
    Object.freeze({componentType:'ObjectBoard',caseId:'CP195-J1-13',label:'Dos invitados más',area:'executive'}),
    Object.freeze({componentType:'TryAndRevise',caseId:'CP195-J1-07',label:'Construir una torre',area:'executive'})
  ]);
  const route=Object.freeze({
    caseId:'CP195-J2-04',componentType:'RouteBoard',rows:4,cols:4,
    start:12,goal:3,blocked:Object.freeze([1,5,6,9]),
    previousRoute:Object.freeze([12,8,4,5,6,2,3]),
    mechanismId:'planning-route-revision',structureId:'grid4-obstacles4',
    semanticClusterId:'route-with-new-obstacles',
    prompt:'Querías llegar a la meta sin pasar por los obstáculos. Han aparecido varios obstáculos y tu camino anterior ya no sirve. Busca otro camino.'
  });
  const objects=Object.freeze({
    caseId:'CP195-J1-13',componentType:'ObjectBoard',rows:5,cols:5,
    fixed:Object.freeze([5,9,15,19]),
    door:Object.freeze([2,7,12,17,22]),
    blocked:Object.freeze([1,2,3,6,7,8,11,12,13]),
    addCount:2,
    mechanismId:'spatial-reorganization',structureId:'room5-four-fixed-two-added',
    semanticClusterId:'seating-with-access-constraint',
    prompt:'En una fiesta familiar ya hay cuatro sillas colocadas. Llegan dos invitados más, pero la puerta debe quedar libre. Coloca dos sillas nuevas sin mover las anteriores.'
  });
  const tower=Object.freeze({
    caseId:'CP195-J1-07',componentType:'TryAndRevise',
    upperWidth:84,
    bases:Object.freeze([{id:'narrow',width:50,label:'Estrecha'},{id:'medium',width:96,label:'Mediana'},{id:'wide',width:132,label:'Ancha'}]),
    originalBase:'narrow',
    mechanismId:'trial-feedback-plan-revision',structureId:'three-block-stability-simplified',
    semanticClusterId:'tower-stability-revision',
    prompt:'La torre anterior se cayó al poner el último bloque. Quieres que la próxima aguante. Elige una base, prueba la torre, observa el resultado y revisa tu propuesta si hace falta.'
  });
  const source={RouteBoard:route,ObjectBoard:objects,TryAndRevise:tower};
  const hasOnlyInt=x=>Number.isSafeInteger(x);

  function themeForAge(ageBand){
    if(!AGES.includes(ageBand))throw new TypeError('Unknown age band');
    if(ageBand==='middle')return 'desafia';
    if(ageBand==='teen')return 'resuelve';
    return 'explora';
  }

  // Fail-closed review gate: local loopback or explicit Staging preview only, never active production catalog.
  function enabled(env=globalThis){
    const host=String(env?.location?.hostname||'');
    const isLocal=['localhost','127.0.0.1','[::1]'].includes(host);
    const isStaging=env?.LH_CONFIG?.staging===true;
    if(!isLocal&&!isStaging)return false;
    if(env?.LH_CONFIG?.r195VisualPreview===true)return true;
    try{
      const search=String(env?.location?.search||'');
      if(search&&new URLSearchParams(search).get('visualPreview')==='1')return true;
    }catch(_){}
    return false;
  }

  function define(componentType,{ageBand,level}={}){
    if(!Object.hasOwn(source,componentType))throw new TypeError('Unknown visual component');
    if(!AGES.includes(ageBand)||!LEVELS.includes(level))throw new TypeError('Professional must select a valid age band and level');
    const base=source[componentType];
    return Object.freeze({...base,family:'CP',ageBand,level,contentVersion:VERSION,
      validationStatus:'draft',visualPreviewOnly:true});
  }
  function result(status,reason,extras={}){return {status,reason,...extras};}
  function validateDefinition(d){
    if(!d||!Object.hasOwn(source,d.componentType)||d.caseId!==source[d.componentType].caseId||
       !AGES.includes(d.ageBand)||!LEVELS.includes(d.level)||d.contentVersion!==VERSION||d.validationStatus!=='draft')
      throw new TypeError('Unknown or ineligible visual definition');
    return d;
  }
  function evaluateRoute(d,response){
    const nodes=response?.path;
    if(!Array.isArray(nodes)||!nodes.length)return result('incomplete','route_empty');
    if(nodes.some(x=>!hasOnlyInt(x)||x<0||x>=d.rows*d.cols))return result('uninterpretable','route_not_cell_ids');
    if(nodes[0]!==d.start)return result('invalid','wrong_start');
    const seen=new Set(),blocked=new Set(d.blocked);
    for(let i=0;i<nodes.length;i++){
      const x=nodes[i];
      if(blocked.has(x))return result('invalid','obstacle');
      if(seen.has(x))return result('invalid','repeated_cell');
      seen.add(x);
      if(i){const prev=nodes[i-1];const adjacent=Math.abs(Math.floor(prev/d.cols)-Math.floor(x/d.cols))+Math.abs(prev%d.cols-x%d.cols)===1;
        if(!adjacent)return result('invalid','non_adjacent');}
      if(i<nodes.length-1&&x===d.goal)return result('invalid','continued_after_goal');
    }
    if(nodes.at(-1)!==d.goal)return result('incomplete','goal_not_reached');
    return result('valid','route_satisfies_constraints',{routeLength:nodes.length});
  }
  function evaluateObjects(d,response){
    const added=response?.added;
    if(!Array.isArray(added))return result('incomplete','no_proposal');
    if(added.some(x=>!hasOnlyInt(x)||x<0||x>=d.rows*d.cols))return result('uninterpretable','positions_not_cell_ids');
    if(new Set(added).size!==added.length)return result('invalid','duplicate_position');
    if(added.length<d.addCount)return result('incomplete','missing_chairs');
    if(added.length>d.addCount)return result('invalid','too_many_chairs');
    if(added.some(x=>d.door.includes(x)))return result('invalid','door_blocked');
    if(added.some(x=>d.fixed.includes(x)))return result('invalid','existing_chair_collision');
    if(added.some(x=>d.blocked.includes(x)))return result('invalid','fixed_obstacle_collision');
    const fixedState=response.fixed;
    if(fixedState!==undefined&&(!Array.isArray(fixedState)||fixedState.length!==d.fixed.length||
        d.fixed.some(x=>!fixedState.includes(x))))return result('invalid','existing_chairs_moved');
    return result('valid','objects_satisfy_constraints',{addedCount:added.length});
  }
  function simulateTower(d,baseId){
    const base=d.bases.find(b=>b.id===baseId);
    if(!base)return result('uninterpretable','unknown_base');
    // Deliberately didactic simplified rule, not a physical stability engine.
    return {baseId:base.id,width:base.width,upperWidth:d.upperWidth,stable:base.width>=d.upperWidth};
  }
  function evaluateTower(d,response){
    if(!response||!Array.isArray(response.trials)||!response.trials.length)return result('incomplete','no_trials');
    const trials=[];
    for(const trial of response.trials){
      if(!trial||typeof trial.baseId!=='string')return result('uninterpretable','invalid_trial');
      const model=simulateTower(d,trial.baseId);
      if(!Object.hasOwn(model,'stable')||trial.stable!==model.stable)return result('uninterpretable','trial_not_reproducible');
      trials.push(model);
    }
    const selected=response.selectedBaseId,final=trials.at(-1);
    if(selected!==final.baseId)return result('incomplete','selection_not_tested');
    if(!final.stable)return result('invalid','tower_falls');
    const firstFall=trials.findIndex(t=>!t.stable);
    const revisedAfterFall=firstFall>=0&&trials.slice(firstFall+1).some(t=>t.stable&&t.baseId!==trials[firstFall].baseId);
    if(revisedAfterFall)return result('valid','revised_after_observed_fall',{trialCount:trials.length,revised:true});
    return result('valid','valid_first_attempt',{trialCount:trials.length,revised:false});
  }
  function evaluate(definition,response){
    const d=validateDefinition(definition);
    if(response!==null&&(typeof response!=='object'||Array.isArray(response)))return result('uninterpretable','response_not_object');
    switch(d.componentType){
      case 'RouteBoard':return evaluateRoute(d,response);
      case 'ObjectBoard':return evaluateObjects(d,response);
      case 'TryAndRevise':return evaluateTower(d,response);
      default:throw new TypeError('Unknown visual component');
    }
  }
  function enumerateRoutes(d,limit=100000){
    validateDefinition(d);
    if(d.componentType!=='RouteBoard')throw new TypeError('Expected RouteBoard');
    const found=[],blocked=new Set(d.blocked);
    function step(path){if(found.length>=limit)throw Error('Route enumeration limit exceeded');
      const last=path.at(-1);if(last===d.goal){found.push(path.slice());return;}
      for(const delta of [-d.cols,-1,1,d.cols]){
        const n=last+delta;
        if(n<0||n>=d.rows*d.cols||blocked.has(n)||path.includes(n))continue;
        if(Math.abs(Math.floor(n/d.cols)-Math.floor(last/d.cols))+Math.abs(n%d.cols-last%d.cols)!==1)continue;
        step([...path,n]);
      }
    }
    step([d.start]);return found;
  }
  function enumerateObjectSolutions(d){
    validateDefinition(d);
    if(d.componentType!=='ObjectBoard')throw new TypeError('Expected ObjectBoard');
    const free=[];
    for(let i=0;i<d.rows*d.cols;i++){
      if(!d.door.includes(i)&&!d.fixed.includes(i)&&!d.blocked.includes(i))free.push(i);
    }
    const solutions=[];
    function pick(start,acc){
      if(acc.length===d.addCount){solutions.push(acc.slice());return;}
      for(let i=start;i<free.length;i++){acc.push(free[i]);pick(i+1,acc);acc.pop();}
    }
    pick(0,[]);
    return solutions;
  }
  return Object.freeze({
    AGES,LEVELS,STATUS,VERSION,PILOTS,
    themeForAge,enabled,define,evaluate,simulateTower,enumerateRoutes,enumerateObjectSolutions
  });
});
