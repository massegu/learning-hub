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
  const VERSION='r19.5-visual-r3-draft-1';

  const PILOTS=Object.freeze([
    Object.freeze({componentType:'RouteBoard',caseId:'CP195-J2-04',label:'Cambiar una ruta',area:'executive'}),
    Object.freeze({componentType:'ObjectBoard',caseId:'CP195-J1-13',label:'Dos invitados más',area:'executive'}),
    Object.freeze({componentType:'TryAndRevise',caseId:'CP195-J1-07',label:'Construir una torre',area:'executive'})
  ]);

  // Helper to check orthogonal adjacency on a rows x cols grid
  function isAdjacent(cols,a,b){
    return Math.abs(Math.floor(a/cols)-Math.floor(b/cols))+Math.abs(a%cols-b%cols)===1;
  }

  // =========================================================================
  // RouteBoard variants (A: visible planning, B: visuospatial memory, C: dynamic flexibility)
  // =========================================================================
  const ROUTE_VARIANTS=Object.freeze({
    visible:Object.freeze({
      caseId:'CP195-J2-04',variantId:'route-visible',componentType:'RouteBoard',
      mode:'visible',label:'Cambiar una ruta',rows:4,cols:4,
      start:12,goal:3,blocked:Object.freeze([1,5,6,9]),
      previousRoute:Object.freeze([12,8,4,5,6,2,3]),
      mechanismId:'planning-route-revision',structureId:'grid4-obstacles4-visible',
      semanticClusterId:'route-with-new-obstacles',
      primaryProcess:'Planificación y anticipación espacial',
      prompt:'Querías llegar a la meta sin pasar por los obstáculos. Han aparecido varios obstáculos y tu camino anterior ya no sirve. Busca otro camino.'
    }),
    memory:Object.freeze({
      caseId:'CP195-J2-04-MEM',variantId:'route-memory',componentType:'RouteBoard',
      mode:'memory',label:'Ruta de memoria',rows:4,cols:4,
      start:12,goal:3,blocked:Object.freeze([4,6,10,14]),
      previousRoute:Object.freeze([]),
      mechanismId:'visuospatial-working-memory-route',structureId:'grid4-obstacles4-hidden',
      semanticClusterId:'route-memory-obstacles',
      primaryProcess:'Memoria de trabajo visuoespacial',
      prompt:'Observa dónde están los obstáculos antes de empezar. Cuando estés listo, ocúltalos y traza un camino hasta la meta sin pasar por ellos.'
    }),
    dynamic:Object.freeze({
      caseId:'CP195-J2-04-FLEX',variantId:'route-dynamic',componentType:'RouteBoard',
      mode:'dynamic',label:'Ruta con imprevisto',rows:4,cols:4,
      start:12,goal:3,blocked:Object.freeze([1,10]),
      previousRoute:Object.freeze([]),
      dynamicRules:Object.freeze({
        triggerPathLength:3,
        allowedBlocks:Object.freeze([2,5,6,7,9,11,14,15]),
        branches:Object.freeze([
          Object.freeze({firstStep:8,blockCell:5}),
          Object.freeze({firstStep:13,blockCell:15})
        ])
      }),
      mechanismId:'cognitive-flexibility-route-update',structureId:'grid4-obstacles2-dynamic1',
      semanticClusterId:'route-midway-blockage',
      primaryProcess:'Flexibilidad cognitiva y actualización de estrategias',
      prompt:'Traza un camino hasta la meta evitando los obstáculos. Si durante el recorrido se bloquea un paso más adelante, revisa tu estrategia y busca otra ruta.'
    })
  });

  // =========================================================================
  // ObjectBoard variants (1: table-adjacent, 2: balanced tables, 3: 3 guests + clearance)
  // Exact 1:1 coordinates matching the illustrated Lot 4B room:
  //   leftTable: [1,6,11], rightTable: [3,8,13], door: [2,7,12,17,22], fixed: [5,9,15,19]
  // =========================================================================
  const LEFT_TABLE=Object.freeze([1,6,11]);
  const RIGHT_TABLE=Object.freeze([3,8,13]);
  const ROOM_FIXED=Object.freeze([5,9,15,19]);
  const ROOM_DOOR=Object.freeze([2,7,12,17,22]);
  const ROOM_BLOCKED=Object.freeze([1,2,3,6,7,8,11,12,13]);

  const OBJECT_VARIANTS=Object.freeze({
    nearTable:Object.freeze({
      caseId:'CP195-J1-13',variantId:'object-near-table',componentType:'ObjectBoard',
      label:'Dos invitados más',rows:5,cols:5,
      fixed:ROOM_FIXED,door:ROOM_DOOR,blocked:ROOM_BLOCKED,
      leftTable:LEFT_TABLE,rightTable:RIGHT_TABLE,
      addCount:2,
      rules:Object.freeze({requireTableAdjacent:true,requireBalancedTables:false,requireBothTables:false,forbidBetweenFixed:false}),
      mechanismId:'spatial-constraints-table-access',structureId:'room5-add2-table-adjacent',
      semanticClusterId:'seating-with-table-and-access',
      primaryProcess:'Gestión de restricciones espaciales simultáneas',
      prompt:'En una fiesta familiar ya hay cuatro sillas colocadas. Llegan dos invitados más: coloca dos sillas nuevas pegadas a una mesa, dejando libre el paso de la puerta y sin mover las anteriores.'
    }),
    balanced:Object.freeze({
      caseId:'CP195-J1-13-BAL',variantId:'object-balanced',componentType:'ObjectBoard',
      label:'Una silla en cada mesa',rows:5,cols:5,
      fixed:ROOM_FIXED,door:ROOM_DOOR,blocked:ROOM_BLOCKED,
      leftTable:LEFT_TABLE,rightTable:RIGHT_TABLE,
      addCount:2,
      rules:Object.freeze({requireTableAdjacent:true,requireBalancedTables:true,requireBothTables:true,forbidBetweenFixed:false}),
      mechanismId:'spatial-constraints-balanced-distribution',structureId:'room5-add2-one-per-table',
      semanticClusterId:'seating-balanced-tables',
      primaryProcess:'Gestión de restricciones simultáneas y distribución espacial',
      prompt:'Llegan dos invitados más a la fiesta. Coloca dos sillas nuevas junto a las mesas, una en la mesa izquierda y otra en la mesa derecha, manteniendo libre la puerta y sin mover las sillas anteriores.'
    }),
    spacedThree:Object.freeze({
      caseId:'CP195-J1-13-DIST',variantId:'object-spaced-three',componentType:'ObjectBoard',
      label:'Tres invitados con espacio',rows:5,cols:5,
      fixed:ROOM_FIXED,door:ROOM_DOOR,blocked:ROOM_BLOCKED,
      leftTable:LEFT_TABLE,rightTable:RIGHT_TABLE,
      addCount:3,
      rules:Object.freeze({requireTableAdjacent:true,requireBalancedTables:false,requireBothTables:true,forbidBetweenFixed:true}),
      mechanismId:'spatial-constraints-multi-rule-distribution',structureId:'room5-add3-both-tables-no-squeeze',
      semanticClusterId:'seating-three-guests-clearance',
      primaryProcess:'Planificación espacial con restricciones múltiples',
      prompt:'Llegan tres invitados más. Coloca tres sillas nuevas pegadas a las mesas, al menos una en cada mesa, sin tapar la puerta y sin encajonar ninguna silla nueva entre dos sillas ya colocadas.'
    })
  });

  // =========================================================================
  // TryAndRevise variants (1: zone trade-off, 2: base + upper order, 3: double constraint)
  // =========================================================================
  const ORDER_OPTIONS=Object.freeze([
    Object.freeze({id:'wide_middle',label:'Bloque grande en medio',middleWidth:88,topWidth:64}),
    Object.freeze({id:'narrow_middle',label:'Bloque pequeño en medio',middleWidth:64,topWidth:88})
  ]);

  const TOWER_VARIANTS=Object.freeze({
    zoneFit:Object.freeze({
      caseId:'CP195-J1-07',variantId:'tower-zone-fit',componentType:'TryAndRevise',
      label:'Construir una torre',
      upperWidth:84,middleWidth:84,maxBaseWidth:112,
      bases:Object.freeze([
        Object.freeze({id:'xnarrow',width:52,label:'Muy estrecha'}),
        Object.freeze({id:'narrow',width:72,label:'Estrecha'}),
        Object.freeze({id:'medium',width:96,label:'Mediana'}),
        Object.freeze({id:'wide',width:132,label:'Ancha'})
      ]),
      orders:null,
      originalBase:'xnarrow',originalOrder:null,
      mechanismId:'trial-feedback-zone-tradeoff',structureId:'three-block-stability-zone-limit',
      semanticClusterId:'tower-stability-space-tradeoff',
      primaryProcess:'Anticipación de consecuencias y monitorización',
      prompt:'La torre anterior se cayó al poner el último bloque. Quieres que la próxima aguante y que su base quepa dentro de la zona marcada en la mesa. Elige una base, pruébala y revisa si hace falta.'
    }),
    orderStrategy:Object.freeze({
      caseId:'CP195-J1-07-ORD',variantId:'tower-order-strategy',componentType:'TryAndRevise',
      label:'Equilibrar la torre',
      upperWidth:88,middleWidth:64,maxBaseWidth:null,
      bases:Object.freeze([
        Object.freeze({id:'narrow',width:68,label:'Estrecha'}),
        Object.freeze({id:'medium',width:98,label:'Mediana'}),
        Object.freeze({id:'wide',width:126,label:'Ancha'})
      ]),
      orders:ORDER_OPTIONS,
      originalBase:'narrow',originalOrder:'narrow_middle',
      mechanismId:'trial-feedback-combined-strategy',structureId:'three-block-base-and-order',
      semanticClusterId:'tower-base-and-stack-order',
      primaryProcess:'Selección de estrategia y revisión causal',
      prompt:'La torre anterior se cayó al apilar los bloques. Elige la base y el orden de los bloques superiores, prueba el resultado y revisa tu estrategia si la torre pierde el equilibrio.'
    }),
    doubleConstraint:Object.freeze({
      caseId:'CP195-J1-07-EQ',variantId:'tower-double-constraint',componentType:'TryAndRevise',
      label:'Torre con doble condición',
      upperWidth:88,middleWidth:64,maxBaseWidth:112,
      bases:Object.freeze([
        Object.freeze({id:'narrow',width:64,label:'Estrecha'}),
        Object.freeze({id:'medium',width:96,label:'Mediana'}),
        Object.freeze({id:'compact',width:108,label:'Compacta'}),
        Object.freeze({id:'wide',width:132,label:'Ancha'})
      ]),
      orders:ORDER_OPTIONS,
      originalBase:'narrow',originalOrder:'narrow_middle',
      mechanismId:'trial-feedback-multi-constraint-revision',structureId:'three-block-order-and-zone-limit',
      semanticClusterId:'tower-order-and-space-tradeoff',
      primaryProcess:'Monitorización y corrección ante restricciones simultáneas',
      prompt:'Construye una torre estable cuya base no sobresalga de la zona marcada en la mesa. Elige base y orden de los bloques, prueba tu propuesta y revísala hasta que cumpla ambas condiciones.'
    })
  });

  // =========================================================================
  // Explicit editorial scope matrix: ONLY cognitively appropriate (ageBand, level) pairs.
  // Omitted combinations are intentionally NOT forced (pending editorial approval).
  // =========================================================================
  const SCOPE_MATRIX=Object.freeze({
    RouteBoard:Object.freeze({
      'early:2':ROUTE_VARIANTS.visible,
      'early:3':ROUTE_VARIANTS.visible,
      'junior:1':ROUTE_VARIANTS.visible,
      'junior:2':ROUTE_VARIANTS.memory,
      'junior:3':ROUTE_VARIANTS.dynamic,
      'primary:1':ROUTE_VARIANTS.memory,
      'primary:2':ROUTE_VARIANTS.dynamic,
      'middle:1':ROUTE_VARIANTS.dynamic
    }),
    ObjectBoard:Object.freeze({
      'early:2':OBJECT_VARIANTS.nearTable,
      'early:3':OBJECT_VARIANTS.balanced,
      'junior:1':OBJECT_VARIANTS.nearTable,
      'junior:2':OBJECT_VARIANTS.balanced,
      'junior:3':OBJECT_VARIANTS.spacedThree,
      'primary:1':OBJECT_VARIANTS.balanced,
      'primary:2':OBJECT_VARIANTS.spacedThree
    }),
    TryAndRevise:Object.freeze({
      'early:2':TOWER_VARIANTS.zoneFit,
      'early:3':TOWER_VARIANTS.zoneFit,
      'junior:1':TOWER_VARIANTS.zoneFit,
      'junior:2':TOWER_VARIANTS.orderStrategy,
      'junior:3':TOWER_VARIANTS.doubleConstraint,
      'primary:1':TOWER_VARIANTS.orderStrategy,
      'primary:2':TOWER_VARIANTS.doubleConstraint
    })
  });

  const ALL_BY_CASE_ID=Object.freeze(
    Object.fromEntries([
      ...Object.values(ROUTE_VARIANTS),
      ...Object.values(OBJECT_VARIANTS),
      ...Object.values(TOWER_VARIANTS)
    ].map(v=>[v.caseId,v]))
  );

  const hasOnlyInt=x=>Number.isSafeInteger(x);

  // Aligned with Panel V2 age bands: early (6-7), junior (8-10) -> explora;
  // primary (10-12) -> desafia; middle (13-15), teen (16-18) -> resuelve.
  function themeForAge(ageBand){
    if(!AGES.includes(ageBand))throw new TypeError('Unknown age band');
    if(ageBand==='primary')return 'desafia';
    if(ageBand==='middle'||ageBand==='teen')return 'resuelve';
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

  function isSupported(componentType,{ageBand,level}={}){
    if(!Object.hasOwn(SCOPE_MATRIX,componentType))return false;
    if(!AGES.includes(ageBand)||!LEVELS.includes(level))return false;
    return Object.hasOwn(SCOPE_MATRIX[componentType],`${ageBand}:${level}`);
  }

  function available({area,ageBand,level}={}){
    return PILOTS
      .filter(pilot=>(!area||pilot.area===area)&&isSupported(pilot.componentType,{ageBand,level}))
      .map(pilot=>{
        const variant=SCOPE_MATRIX[pilot.componentType][`${ageBand}:${level}`];
        return Object.freeze({...pilot,caseId:variant.caseId,label:variant.label,variantId:variant.variantId});
      });
  }

  // Complete read-only inventory of the 9 calibrated draft variants for the private review gallery.
  function catalog(){
    const entries=[];
    for(const [componentType,slots] of Object.entries(SCOPE_MATRIX)){
      const byCase=new Map();
      for(const [key,variant] of Object.entries(slots)){
        const [ageBand,levelText]=key.split(':');
        const level=Number(levelText);
        if(!byCase.has(variant.caseId)){
          byCase.set(variant.caseId,{
            componentType,
            caseId:variant.caseId,
            variantId:variant.variantId,
            label:variant.label,
            primaryProcess:variant.primaryProcess,
            defaultAgeBand:ageBand,
            defaultLevel:level,
            validationStatus:'draft',
            visualPreviewOnly:true,
            scopes:[]
          });
        }
        byCase.get(variant.caseId).scopes.push(Object.freeze({ageBand,level}));
      }
      for(const item of byCase.values()){
        entries.push(Object.freeze({...item,scopes:Object.freeze(item.scopes)}));
      }
    }
    return Object.freeze(entries);
  }

  function define(componentType,{ageBand,level}={}){
    if(!Object.hasOwn(SCOPE_MATRIX,componentType))throw new TypeError('Unknown visual component');
    if(!AGES.includes(ageBand)||!LEVELS.includes(level))throw new TypeError('Professional must select a valid age band and level');
    const variant=SCOPE_MATRIX[componentType][`${ageBand}:${level}`];
    if(!variant)throw new RangeError(`No calibrated editorial variant for ${componentType} at ${ageBand} level ${level}`);
    return Object.freeze({...variant,family:'CP',ageBand,level,contentVersion:VERSION,
      validationStatus:'draft',visualPreviewOnly:true});
  }

  function result(status,reason,extras={}){return {status,reason,...extras};}

  function validateDefinition(d){
    if(!d||!Object.hasOwn(SCOPE_MATRIX,d.componentType)||
       !ALL_BY_CASE_ID[d.caseId]||ALL_BY_CASE_ID[d.caseId].componentType!==d.componentType||
       !AGES.includes(d.ageBand)||!LEVELS.includes(d.level)||
       SCOPE_MATRIX[d.componentType][`${d.ageBand}:${d.level}`]?.caseId!==d.caseId||
       d.contentVersion!==VERSION||d.validationStatus!=='draft')
      throw new TypeError('Unknown or ineligible visual definition');
    return d;
  }

  function orthogonalNeighbors(rows,cols,cell){
    const out=[];
    for(const delta of [-cols,-1,1,cols]){
      const next=cell+delta;
      if(next>=0&&next<rows*cols&&isAdjacent(cols,cell,next))out.push(next);
    }
    return out;
  }

  function shortestOrthogonalPath(d,fromCell,toCell,blockedSet){
    if(blockedSet.has(fromCell)||blockedSet.has(toCell))return null;
    const queue=[[fromCell]];
    const visited=new Set([fromCell]);
    while(queue.length){
      const currPath=queue.shift();
      const tip=currPath[currPath.length-1];
      if(tip===toCell)return currPath;
      for(const next of orthogonalNeighbors(d.rows,d.cols,tip)){
        if(blockedSet.has(next)||visited.has(next))continue;
        visited.add(next);
        queue.push([...currPath,next]);
      }
    }
    return null;
  }

  function hasEnoughSimpleRoutes(d,blockedSet,minCount=2){
    let found=0;
    const used=new Set([d.start]);
    if(blockedSet.has(d.start)||blockedSet.has(d.goal))return false;
    function dfs(cell){
      if(found>=minCount)return;
      if(cell===d.goal){found++;return;}
      for(const next of orthogonalNeighbors(d.rows,d.cols,cell)){
        if(blockedSet.has(next)||used.has(next))continue;
        used.add(next);
        dfs(next);
        used.delete(next);
        if(found>=minCount)return;
      }
    }
    dfs(d.start);
    return found>=minCount;
  }

  function minBacktrackSteps(d,path,dynamicBlocked=[]){
    if(!d||d.componentType!=='RouteBoard'||!Array.isArray(path)||!path.length)return null;
    const baseBlocked=new Set([...(d.blocked||[]),...(Array.isArray(dynamicBlocked)?dynamicBlocked:[])]);
    for(let pops=0;pops<path.length;pops++){
      const prefix=path.slice(0,path.length-pops);
      const tip=prefix[prefix.length-1];
      const forbidden=new Set(baseBlocked);
      for(let i=0;i<prefix.length-1;i++)forbidden.add(prefix[i]);
      if(shortestOrthogonalPath(d,tip,d.goal,forbidden)!==null)return pops;
    }
    return null;
  }

  function hasReachableRoute(d,path,dynamicBlocked=[]){
    return minBacktrackSteps(d,path,dynamicBlocked)!==null;
  }

  function allowedDynamicBlocks(d){
    if(!d?.dynamicRules)return [];
    if(Array.isArray(d.dynamicRules.allowedBlocks)&&d.dynamicRules.allowedBlocks.length){
      return d.dynamicRules.allowedBlocks;
    }
    return Array.isArray(d.dynamicRules.branches)?d.dynamicRules.branches.map(b=>b.blockCell):[];
  }

  function resolveDynamicBlock(d,path,options={}){
    if(d?.mode!=='dynamic'||!d.dynamicRules||!Array.isArray(path))return null;
    const triggerLen=hasOnlyInt(options?.triggerPathLength)&&options.triggerPathLength>=2
      ?options.triggerPathLength
      :d.dynamicRules.triggerPathLength;
    if(path.length<triggerLen)return null;
    const tip=path[path.length-1];
    if(tip===d.goal)return null;

    const baseBlocked=new Set(d.blocked||[]);
    const pathSet=new Set(path);
    const allowed=allowedDynamicBlocks(d).filter(c=>
      hasOnlyInt(c)&&c>=0&&c<d.rows*d.cols&&c!==d.start&&c!==d.goal&&!baseBlocked.has(c)&&!pathSet.has(c)
    );
    if(!allowed.length)return null;
    const allowedSet=new Set(allowed);

    const firstStep=path[1];
    const branchMatch=Array.isArray(d.dynamicRules.branches)
      ?d.dynamicRules.branches.find(b=>b.firstStep===firstStep)
      :null;
    const preferred=branchMatch?branchMatch.blockCell:null;

    // Identify cells strictly ahead on the shortest remaining route so the obstacle
    // forces genuine strategy revision rather than landing on an irrelevant corner.
    const prefixBlocked=new Set(baseBlocked);
    for(let i=0;i<path.length-1;i++)prefixBlocked.add(path[i]);
    const remainingShortest=shortestOrthogonalPath(d,tip,d.goal,prefixBlocked);
    const aheadRaw=remainingShortest
      ?remainingShortest.slice(1,-1).filter(c=>allowedSet.has(c))
      :[];

    const ahead=[];
    if(preferred!==null&&aheadRaw.includes(preferred))ahead.push(preferred);
    for(const c of aheadRaw){if(!ahead.includes(c))ahead.push(c);}

    const fallback=[];
    if(preferred!==null&&allowedSet.has(preferred)&&!ahead.includes(preferred))fallback.push(preferred);
    for(const c of allowed){if(!ahead.includes(c)&&!fallback.includes(c))fallback.push(c);}

    // Tiered reachability-safe selection:
    // Prefer blocking ahead while requiring minimal backtrack (keeping prefix >= 2)
    // and preserving at least 2 distinct valid routes from start to goal.
    const tiers=[
      {pool:ahead,maxPops:1,minPrefix:2,minRoutes:2},
      {pool:ahead,maxPops:2,minPrefix:2,minRoutes:2},
      {pool:ahead,maxPops:path.length-1,minPrefix:1,minRoutes:2},
      {pool:fallback,maxPops:1,minPrefix:2,minRoutes:2},
      {pool:ahead,maxPops:path.length-1,minPrefix:1,minRoutes:1},
      {pool:fallback,maxPops:path.length-1,minPrefix:1,minRoutes:1}
    ];
    for(const tier of tiers){
      for(const candidate of tier.pool){
        const nextBlocked=new Set(baseBlocked);
        nextBlocked.add(candidate);
        const pops=minBacktrackSteps(d,path,[candidate]);
        if(pops===null||pops>tier.maxPops)continue;
        if(path.length-pops<tier.minPrefix)continue;
        if(!hasEnoughSimpleRoutes(d,nextBlocked,tier.minRoutes))continue;
        return candidate;
      }
    }
    return null;
  }

  function evaluateRoute(d,response){
    const nodes=response?.path;
    if(!Array.isArray(nodes)||!nodes.length)return result('incomplete','route_empty');
    if(nodes.some(x=>!hasOnlyInt(x)||x<0||x>=d.rows*d.cols))return result('uninterpretable','route_not_cell_ids');
    if(nodes[0]!==d.start)return result('invalid','wrong_start');

    const extraBlocked=new Set();
    if(d.mode==='dynamic'){
      const allowedDynamic=new Set(allowedDynamicBlocks(d));
      const reported=response?.dynamicBlocked;
      if(reported!==undefined){
        if(!Array.isArray(reported)||reported.length>1||reported.some(x=>!hasOnlyInt(x)||!allowedDynamic.has(x)))
          return result('uninterpretable','invalid_dynamic_block');
        reported.forEach(x=>extraBlocked.add(x));
      }
      if(!extraBlocked.size){
        const inferred=resolveDynamicBlock(d,nodes);
        if(inferred!==null)extraBlocked.add(inferred);
      }
    }

    const seen=new Set(),baseBlocked=new Set(d.blocked);
    for(let i=0;i<nodes.length;i++){
      const x=nodes[i];
      if(baseBlocked.has(x))return result('invalid',d.mode==='memory'?'hidden_obstacle':'obstacle');
      if(extraBlocked.has(x))return result('invalid','dynamic_obstacle');
      if(seen.has(x))return result('invalid','repeated_cell');
      seen.add(x);
      if(i&&!isAdjacent(d.cols,nodes[i-1],x))return result('invalid','non_adjacent');
      if(i<nodes.length-1&&x===d.goal)return result('invalid','continued_after_goal');
    }
    if(nodes.at(-1)!==d.goal)return result('incomplete','goal_not_reached');
    return result('valid','route_satisfies_constraints',{routeLength:nodes.length,mode:d.mode});
  }

  function adjacentToAny(cols,cell,targets){
    return targets.some(t=>isAdjacent(cols,cell,t));
  }

  function isBetweenTwoFixed(cols,cell,fixedList){
    let count=0;
    for(const f of fixedList){if(isAdjacent(cols,cell,f))count++;}
    return count>=2;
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

    const rules=d.rules||{};
    if(rules.requireTableAdjacent){
      const allTables=[...d.leftTable,...d.rightTable];
      if(added.some(x=>!adjacentToAny(d.cols,x,allTables)))return result('invalid','not_near_table');
    }
    if(rules.requireBalancedTables||rules.requireBothTables){
      const leftCount=added.filter(x=>adjacentToAny(d.cols,x,d.leftTable)).length;
      const rightCount=added.filter(x=>adjacentToAny(d.cols,x,d.rightTable)).length;
      if(rules.requireBalancedTables&&(leftCount!==1||rightCount!==1))
        return result('invalid','tables_not_balanced');
      if(rules.requireBothTables&&(leftCount<1||rightCount<1))
        return result('invalid','tables_not_balanced');
    }
    if(rules.forbidBetweenFixed){
      if(added.some(x=>isBetweenTwoFixed(d.cols,x,d.fixed)))
        return result('invalid','squeezed_between_chairs');
    }
    return result('valid','objects_satisfy_constraints',{addedCount:added.length});
  }

  function simulateTower(d,baseId,orderId=null){
    const base=d.bases.find(b=>b.id===baseId);
    if(!base)return result('uninterpretable','unknown_base');
    let middleWidth=d.middleWidth;
    let topWidth=d.upperWidth;
    let resolvedOrderId=null;
    if(Array.isArray(d.orders)){
      const order=d.orders.find(o=>o.id===orderId);
      if(!order)return result('uninterpretable','unknown_order');
      middleWidth=order.middleWidth;
      topWidth=order.topWidth;
      resolvedOrderId=order.id;
    }
    // Deliberately didactic deterministic model (not a physics engine):
    // 1) base must support middle block (base >= middle)
    // 2) middle block must support top block (middle >= top)
    // 3) if maxBaseWidth is defined, base must fit within workbench zone (base <= maxBaseWidth)
    const baseSupports=base.width>=middleWidth;
    const upperBalanced=middleWidth>=topWidth;
    const fitsZone=d.maxBaseWidth==null?true:base.width<=d.maxBaseWidth;
    const physicallyStable=baseSupports&&upperBalanced;
    const valid=physicallyStable&&fitsZone;
    let outcome='valid';
    if(!baseSupports)outcome='base_too_narrow';
    else if(!upperBalanced)outcome='top_imbalance';
    else if(!fitsZone)outcome='base_exceeds_zone';
    return {
      baseId:base.id,
      orderId:resolvedOrderId,
      width:base.width,
      middleWidth,
      topWidth,
      maxBaseWidth:d.maxBaseWidth,
      physicallyStable,
      fitsZone,
      stable:valid,
      outcome
    };
  }

  function evaluateTower(d,response){
    if(!response||!Array.isArray(response.trials)||!response.trials.length)return result('incomplete','no_trials');
    const trials=[];
    for(const trial of response.trials){
      if(!trial||typeof trial.baseId!=='string')return result('uninterpretable','invalid_trial');
      const trialOrder=Array.isArray(d.orders)?trial.orderId:null;
      const model=simulateTower(d,trial.baseId,trialOrder);
      if(!Object.hasOwn(model,'stable')||trial.stable!==model.stable)return result('uninterpretable','trial_not_reproducible');
      trials.push(model);
    }
    const selectedBase=response.selectedBaseId;
    const selectedOrder=Array.isArray(d.orders)?response.selectedOrderId:null;
    const final=trials.at(-1);
    if(selectedBase!==final.baseId||selectedOrder!==final.orderId)return result('incomplete','selection_not_tested');
    if(!final.stable){
      if(final.outcome==='base_exceeds_zone')return result('invalid','base_exceeds_zone');
      if(final.outcome==='top_imbalance')return result('invalid','top_imbalance');
      return result('invalid','tower_falls');
    }
    const firstFail=trials.findIndex(t=>!t.stable);
    const revisedAfterFail=firstFail>=0&&trials.slice(firstFail+1).some(t=>
      t.stable&&(t.baseId!==trials[firstFail].baseId||t.orderId!==trials[firstFail].orderId));
    if(revisedAfterFail)return result('valid','revised_after_observed_fall',{trialCount:trials.length,revised:true});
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

  function enumerateRoutes(d,options={}){
    validateDefinition(d);
    if(d.componentType!=='RouteBoard')throw new TypeError('Expected RouteBoard');
    const limit=typeof options==='number'?options:(options.limit??100000);
    const extra=Array.isArray(options?.dynamicBlocked)?options.dynamicBlocked:[];
    const found=[],blocked=new Set([...d.blocked,...extra]);
    function step(path){
      if(found.length>=limit)throw Error('Route enumeration limit exceeded');
      const last=path.at(-1);
      if(last===d.goal){found.push(path.slice());return;}
      for(const delta of [-d.cols,-1,1,d.cols]){
        const n=last+delta;
        if(n<0||n>=d.rows*d.cols||blocked.has(n)||path.includes(n))continue;
        if(!isAdjacent(d.cols,last,n))continue;
        step([...path,n]);
      }
    }
    step([d.start]);
    return found;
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
      if(acc.length===d.addCount){
        if(evaluateObjects(d,{added:acc,fixed:[...d.fixed]}).status==='valid')solutions.push(acc.slice());
        return;
      }
      for(let i=start;i<free.length;i++){acc.push(free[i]);pick(i+1,acc);acc.pop();}
    }
    pick(0,[]);
    return solutions;
  }

  function enumerateTowerSolutions(d){
    validateDefinition(d);
    if(d.componentType!=='TryAndRevise')throw new TypeError('Expected TryAndRevise');
    const solutions=[];
    const orders=Array.isArray(d.orders)?d.orders:[{id:null}];
    for(const base of d.bases){
      for(const order of orders){
        const sim=simulateTower(d,base.id,order.id);
        if(sim.stable)solutions.push({baseId:base.id,orderId:order.id});
      }
    }
    return solutions;
  }

  return Object.freeze({
    AGES,LEVELS,STATUS,VERSION,PILOTS,SCOPE_MATRIX,
    themeForAge,enabled,isSupported,available,catalog,define,evaluate,
    resolveDynamicBlock,minBacktrackSteps,hasReachableRoute,simulateTower,
    enumerateRoutes,enumerateObjectSolutions,enumerateTowerSolutions
  });
});
