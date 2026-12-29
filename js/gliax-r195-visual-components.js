(function(root,factory){
  'use strict';
  const api=factory(root.GliaxR195VisualModel||(typeof require==='function'&&require('./gliax-r195-visual-model')));
  root.GliaxR195Visual=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis,function(Model){
  'use strict';
  if(!Model)throw Error('Missing GLIAX R19.5 visual model');

  // Aligned with Panel V2 age bands (js/gliax-v2-panel.js).
  const AGE_LABELS={
    early:'6–7 años',
    junior:'8–10 años',
    primary:'10–12 años',
    middle:'13–15 años',
    teen:'16–18 años'
  };

  const REASON_MESSAGES={
    route_satisfies_constraints:'¡Buen camino! La ruta llega a la meta evitando todos los obstáculos. Puedes probar otro recorrido.',
    route_empty:'Marca tu recorrido desde la salida antes de comprobar.',
    goal_not_reached:'Todavía no has llegado a la meta. Continúa trazando tu camino.',
    obstacle:'La ruta pasa por un obstáculo. Retrocede o prueba otro camino.',
    hidden_obstacle:'Tu recorrido pasa por un obstáculo oculto. Puedes retroceder para cambiar el camino o empezar de nuevo para volver a verlos.',
    dynamic_obstacle:'La ruta pasa por el paso que se ha bloqueado. Retrocede y busca una alternativa.',
    objects_satisfy_constraints:'¡Bien colocado! La distribución cumple todas las condiciones. Puedes probar otra solución válida.',
    missing_chairs:'Todavía faltan sillas nuevas por colocar.',
    too_many_chairs:'Has colocado demasiadas sillas nuevas. Retira las que sobren.',
    door_blocked:'Alguna silla nueva ocupa el pasillo de la puerta. Retírala y busca otro espacio.',
    existing_chair_collision:'Alguna silla nueva coincide con una silla ya colocada. Prueba en un espacio libre.',
    fixed_obstacle_collision:'Alguna silla nueva coincide con una mesa fija. Prueba en un espacio libre.',
    not_near_table:'Alguna silla nueva está lejos de las mesas. Coloca todas las sillas nuevas pegadas a una mesa.',
    tables_not_balanced:'Revisa el reparto entre la mesa izquierda y la mesa derecha para cumplir la consigna.',
    squeezed_between_chairs:'Alguna silla nueva queda encajonada entre dos sillas ya colocadas. Busca un espacio junto a la mesa más despejado.',
    no_trials:'Elige tu propuesta y pulsa Probar torre antes de comprobar.',
    selection_not_tested:'Has cambiado tu propuesta. Pulsa Probar torre para observar qué ocurre antes de comprobar.',
    tower_falls:'La base no sostiene la torre y se cae. Revisa tu estrategia y vuelve a probar.',
    top_imbalance:'La base aguanta, pero la parte superior se desequilibra y la torre cae. Revisa el orden de los bloques y vuelve a probar.',
    base_exceeds_zone:'La torre se mantiene en pie, pero la base sobresale de la zona de apoyo marcada en la mesa. Ajusta tu propuesta y vuelve a probar.',
    revised_after_observed_fall:'¡Muy bien! Tras observar el resultado anterior has ajustado tu estrategia y la torre cumple todas las condiciones.',
    valid_first_attempt:'¡Muy bien! Has anticipado una estrategia válida con la que la torre cumple todas las condiciones desde el primer intento.'
  };

  const STATUS_FALLBACK={
    valid:'La propuesta cumple todas las condiciones. Puedes intentar otra solución.',
    incomplete:'Todavía falta completar la propuesta.',
    invalid:'La propuesta no cumple todas las condiciones. Puedes revisarla.',
    uninterpretable:'No se pudo interpretar la propuesta. Revísala.',
    pending_review:'Puedes revisar la propuesta y comprobar de nuevo.'
  };

  // Top-down illustrated party chair placed by the user on ObjectBoard (matches 1:1 room aesthetic).
  const NEW_CHAIR_SVG=`<svg class="r195-chair-piece" viewBox="0 0 80 80" aria-hidden="true">
    <ellipse cx="42" cy="45" rx="25" ry="23" fill="rgba(25,36,58,0.22)"/>
    <rect x="17" y="16" width="46" height="44" rx="13" fill="#8b1d5f" stroke="#531039" stroke-width="2.4"/>
    <rect x="22" y="22" width="36" height="32" rx="9" fill="#c94b93"/>
    <rect x="25" y="25" width="30" height="24" rx="7" fill="#df77b2" opacity="0.55"/>
    <rect x="16" y="12" width="48" height="12" rx="6" fill="#6f3e21" stroke="#472613" stroke-width="2"/>
    <rect x="22" y="14.5" width="36" height="4" rx="2" fill="#a2643b" opacity="0.7"/>
  </svg>`;

  // Legend miniatures matching the exact top-down illustrated room objects (no hints).
  const LEGEND_SVGS={
    fixed:`<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="7" y="7" width="22" height="22" rx="6" fill="#4f647c" stroke="#233245" stroke-width="1.8"/><rect x="10" y="10" width="16" height="16" rx="4" fill="#7c93ad"/><rect x="6" y="5" width="24" height="6" rx="3" fill="#7a4c2a" stroke="#472a15" stroke-width="1.4"/></svg>`,
    new:`<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="7" y="7" width="22" height="22" rx="6" fill="#8b1d5f" stroke="#531039" stroke-width="1.8"/><rect x="10" y="10" width="16" height="16" rx="4" fill="#cf579c"/><rect x="6" y="5" width="24" height="6" rx="3" fill="#6f3e21" stroke="#472613" stroke-width="1.4"/></svg>`,
    door:`<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="8" y="3" width="20" height="30" rx="3" fill="#f7e6c4" stroke="#b57a34" stroke-width="1.6" stroke-dasharray="3 2"/><path d="M18 27V11m0 0-4.5 4.5M18 11l4.5 4.5" fill="none" stroke="#8a561d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    furniture:`<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="5" y="6" width="26" height="24" rx="5" fill="#9c663b" stroke="#5c391e" stroke-width="1.8"/><rect x="8" y="9" width="20" height="18" rx="3" fill="#bf8754"/><circle cx="18" cy="18" r="4.5" fill="#fffaf0" stroke="#c8b8a4" stroke-width="1.2"/></svg>`
  };

  function element(tag,text,cls){
    const node=document.createElement(tag);
    if(text!==undefined&&text!==null)node.textContent=String(text);
    if(cls)node.className=cls;
    return node;
  }

  function button(text,handler,cls=''){
    const b=element('button',text,cls);
    b.type='button';
    b.addEventListener('click',handler);
    return b;
  }

  function buildRouteLegend(hasPrevious){
    const list=element('ul',null,'route-legend');
    list.setAttribute('aria-label','Leyenda del tablero');
    const entries=[
      ['route-key-start','⌂','Salida'],
      ['route-key-goal','★','Meta'],
      ['route-key-blocked','×','Obstáculo'],
      ['route-key-step','','Tu camino']
    ];
    if(hasPrevious)entries.push(['route-key-previous','','Camino anterior']);
    for(const [cls,glyph,label] of entries){
      const li=element('li');
      const key=element('span',glyph,'route-key '+cls);
      key.setAttribute('aria-hidden','true');
      li.append(key,document.createTextNode(label));
      list.append(li);
    }
    return list;
  }

  function buildObjectLegend(){
    const list=element('ul',null,'r195-object-legend');
    list.setAttribute('aria-label','Leyenda de la habitación');
    const entries=[
      ['fixed',LEGEND_SVGS.fixed,'Silla colocada'],
      ['new',LEGEND_SVGS.new,'Silla nueva'],
      ['door',LEGEND_SVGS.door,'Paso de la puerta'],
      ['furniture',LEGEND_SVGS.furniture,'Mesa']
    ];
    for(const [kind,svg,label] of entries){
      const li=element('li');
      const key=element('span',null,'r195-object-key r195-object-key-'+kind);
      key.setAttribute('aria-hidden','true');
      key.innerHTML=svg;
      li.append(key,document.createTextNode(label));
      list.append(li);
    }
    return list;
  }

  // Exact 1:1 illustrated top-down room SVG (500x500 -> each 100x100 unit = 1 logical cell of the 5x5 board).
  function buildObjectRoomSceneSVG(d){
    const fixedChairs=d.fixed.map(cell=>{
      const col=cell%d.cols,row=Math.floor(cell/d.cols);
      const cx=col*100+50,cy=row*100+50;
      const rot=col===0?90:col===d.cols-1?-90:0;
      return `<g transform="translate(${cx},${cy}) rotate(${rot})">
        <ellipse cx="2" cy="4" rx="28" ry="26" fill="rgba(25,36,58,0.2)"/>
        <rect x="-26" y="-22" width="52" height="46" rx="13" fill="#465c75" stroke="#213044" stroke-width="2.4"/>
        <rect x="-20" y="-15" width="40" height="33" rx="9" fill="#6f87a3"/>
        <rect x="-17" y="-12" width="34" height="22" rx="6" fill="#8ca3bc" opacity="0.55"/>
        <rect x="-28" y="-28" width="56" height="13" rx="6.5" fill="#7d4f2c" stroke="#4a2c16" stroke-width="2"/>
        <rect x="-22" y="-25.5" width="44" height="4" rx="2" fill="#b47d50" opacity="0.65"/>
      </g>`;
    }).join('');

    return `<svg class="r195-room-scene-svg" viewBox="0 0 500 500" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="r195OakTable" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#c9935f"/>
          <stop offset="55%" stop-color="#b27947"/>
          <stop offset="100%" stop-color="#986134"/>
        </linearGradient>
        <linearGradient id="r195Runner" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#f7ecd4"/>
          <stop offset="50%" stop-color="#fff8e8"/>
          <stop offset="100%" stop-color="#f3e3c2"/>
        </linearGradient>
        <pattern id="r195RunnerWeave" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 6h12M6 0v12" stroke="#d9bc8c" stroke-width="0.7" opacity="0.45"/>
        </pattern>
      </defs>

      <rect x="0" y="0" width="500" height="14" fill="rgba(41,28,16,0.12)"/>
      <rect x="0" y="0" width="14" height="500" fill="rgba(41,28,16,0.1)"/>

      <!-- Central entry corridor (exact cells 2, 7, 12, 17, 22 -> x:200..300, y:0..500) -->
      <g class="r195-svg-corridor">
        <rect x="206" y="4" width="88" height="492" rx="10" fill="url(#r195Runner)" stroke="#c79752" stroke-width="2" stroke-dasharray="8 5"/>
        <rect x="206" y="4" width="88" height="492" rx="10" fill="url(#r195RunnerWeave)"/>
        <line x1="216" y1="14" x2="216" y2="486" stroke="#d4a664" stroke-width="1.5" opacity="0.65"/>
        <line x1="284" y1="14" x2="284" y2="486" stroke="#d4a664" stroke-width="1.5" opacity="0.65"/>
        <rect x="204" y="486" width="92" height="14" rx="3" fill="#6b4223" stroke="#3f2511" stroke-width="1.6"/>
        <rect x="210" y="490" width="80" height="5" rx="2" fill="#cfa26a" opacity="0.7"/>
        <path d="M214 486 A64 64 0 0 1 278 422" fill="none" stroke="#8a5a2b" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.6"/>
        <rect x="210" y="422" width="9" height="64" rx="3.5" fill="#8b552c" stroke="#4a2b13" stroke-width="1.6"/>
        <circle cx="215" cy="432" r="2.5" fill="#f2d28b"/>
        <rect x="212" y="2" width="76" height="8" rx="3" fill="#7c502c" opacity="0.8"/>
      </g>

      <!-- Left continuous banquet table (exact cells 1, 6, 11 -> x:100..200, y:0..300) -->
      <g class="r195-svg-table-left">
        <rect x="112" y="15" width="82" height="278" rx="14" fill="rgba(25,36,58,0.22)"/>
        <rect x="107" y="9" width="86" height="282" rx="14" fill="url(#r195OakTable)" stroke="#5f3b1e" stroke-width="2.5"/>
        <rect x="113" y="15" width="74" height="270" rx="10" fill="none" stroke="#e4bc8d" stroke-width="1.4" opacity="0.55"/>
        <rect x="134" y="13" width="32" height="274" rx="4" fill="#fffaf0" opacity="0.88"/>
        <line x1="138" y1="13" x2="138" y2="287" stroke="#d8c3a5" stroke-width="1"/>
        <line x1="162" y1="13" x2="162" y2="287" stroke="#d8c3a5" stroke-width="1"/>
        <circle cx="150" cy="54" r="18" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.6"/>
        <circle cx="150" cy="54" r="11" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>
        <circle cx="123" cy="84" r="7" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.4"/>
        <circle cx="150" cy="150" r="20" fill="#fef3c7" stroke="#d9a45b" stroke-width="1.6"/>
        <circle cx="145" cy="146" r="7" fill="#6d9c4b"/>
        <circle cx="156" cy="152" r="6.5" fill="#82b35d"/>
        <circle cx="150" cy="157" r="5" fill="#e879a0"/>
        <circle cx="150" cy="246" r="18" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.6"/>
        <circle cx="150" cy="246" r="11" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>
        <circle cx="176" cy="216" r="7" fill="#fce7f3" stroke="#f472b6" stroke-width="1.4"/>
      </g>

      <!-- Right continuous banquet table (exact cells 3, 8, 13 -> x:300..400, y:0..300) -->
      <g class="r195-svg-table-right">
        <rect x="312" y="15" width="82" height="278" rx="14" fill="rgba(25,36,58,0.22)"/>
        <rect x="307" y="9" width="86" height="282" rx="14" fill="url(#r195OakTable)" stroke="#5f3b1e" stroke-width="2.5"/>
        <rect x="313" y="15" width="74" height="270" rx="10" fill="none" stroke="#e4bc8d" stroke-width="1.4" opacity="0.55"/>
        <rect x="334" y="13" width="32" height="274" rx="4" fill="#fffaf0" opacity="0.88"/>
        <line x1="338" y1="13" x2="338" y2="287" stroke="#d8c3a5" stroke-width="1"/>
        <line x1="362" y1="13" x2="362" y2="287" stroke="#d8c3a5" stroke-width="1"/>
        <circle cx="350" cy="54" r="18" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.6"/>
        <circle cx="350" cy="54" r="11" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>
        <circle cx="376" cy="84" r="7" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.4"/>
        <rect x="332" y="128" width="36" height="44" rx="12" fill="#fff7ed" stroke="#d4a373" stroke-width="1.6"/>
        <circle cx="344" cy="143" r="6" fill="#f59e0b" opacity="0.8"/>
        <circle cx="357" cy="147" r="5.5" fill="#e11d48" opacity="0.75"/>
        <circle cx="348" cy="158" r="6" fill="#84cc16" opacity="0.8"/>
        <circle cx="350" cy="246" r="18" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.6"/>
        <circle cx="350" cy="246" r="11" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>
        <circle cx="324" cy="216" r="7" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.4"/>
      </g>

      <!-- Four existing chairs (exact cells 5, 9, 15, 19) -->
      <g class="r195-svg-fixed-chairs">${fixedChairs}</g>
    </svg>`;
  }

  function attachRouteV3Canvas(stage,grid){
    const scenery=element('div',null,'route-scenery');
    const canvas=element('canvas',null,'route-traces');
    canvas.setAttribute('aria-hidden','true');
    grid.before(scenery);
    scenery.append(grid,canvas);

    function paint(){
      const box=canvas.getBoundingClientRect();
      if(!box.width||!box.height)return;
      const scale=globalThis.devicePixelRatio||1;
      canvas.width=Math.round(box.width*scale);
      canvas.height=Math.round(box.height*scale);
      const ctx=canvas.getContext('2d');
      if(!ctx)return;
      ctx.scale(scale,scale);

      function centres(attribute){
        return [...grid.querySelectorAll(`[data-${attribute}-step]`)]
          .sort((a,b)=>Number(a.getAttribute(`data-${attribute}-step`))-Number(b.getAttribute(`data-${attribute}-step`)))
          .map(cell=>{
            const rect=cell.getBoundingClientRect();
            return {x:rect.left+rect.width/2-box.left,y:rect.top+rect.height/2-box.top};
          });
      }

      function line(points,stroke,width,dash=[]){
        if(points.length<2)return;
        ctx.beginPath();
        ctx.moveTo(points[0].x,points[0].y);
        for(const point of points.slice(1))ctx.lineTo(point.x,point.y);
        ctx.strokeStyle=stroke;
        ctx.lineWidth=width;
        ctx.setLineDash(dash);
        ctx.stroke();
      }

      const previous=centres('previous');
      const route=centres('route');
      ctx.lineCap='round';
      ctx.lineJoin='round';
      line(previous,'#fffdf8',5.5,[3,8]);
      line(previous,'#46536a',2.5,[3,8]);
      line(route,'#fffdf8',9);
      line(route,'#89216f',4.5);

      for(const point of route.slice(1)){
        ctx.beginPath();
        ctx.arc(point.x,point.y,7.5,0,Math.PI*2);
        ctx.fillStyle='#fffdf8';
        ctx.fill();
        ctx.lineWidth=3;
        ctx.strokeStyle='#89216f';
        ctx.stroke();
      }
    }

    const observer=new MutationObserver(paint);
    observer.observe(grid,{childList:true,subtree:true,attributes:true});
    const resize=typeof ResizeObserver==='function'?new ResizeObserver(paint):null;
    if(resize)resize.observe(scenery);
    const onResize=()=>paint();
    globalThis.addEventListener('resize',onResize);
    requestAnimationFrame(paint);

    return ()=>{
      observer.disconnect();
      if(resize)resize.disconnect();
      globalThis.removeEventListener('resize',onResize);
    };
  }

  function mount({host,definition,embedded=false,visualTheme=null,routeTheme=null,onEvent=()=>{},onSubmit=()=>{}}){
    if(!host)throw new TypeError('Missing mount host');
    host.replaceChildren();
    const activeTheme=visualTheme||routeTheme||Model.themeForAge(definition.ageBand);
    host.classList.add('gliax-r195-visual');
    host.classList.toggle('gliax-r195-embedded',Boolean(embedded));
    host.dataset.visualCase=definition.caseId;
    host.dataset.visualComponent=definition.componentType;
    host.dataset.visualTheme=activeTheme;
    if(definition.componentType==='RouteBoard'){
      host.dataset.routeTheme=activeTheme;
      host.dataset.routeMode=definition.mode||'visible';
    }else{
      delete host.dataset.routeTheme;
      delete host.dataset.routeMode;
    }

    const layout=element('div',null,'gliax-r195-layout');
    const stage=element('div',null,'gliax-r195-stage');
    const aside=element('div',null,'gliax-r195-aside');
    layout.append(stage,aside);
    const controls=element('div',null,'gliax-r195-controls');
    const feedback=element('p','Puedes explorar y revisar tu propuesta antes de comprobar.','gliax-r195-feedback');
    feedback.setAttribute('role','status');
    feedback.setAttribute('aria-live','polite');

    if(!embedded){
      const title=element('h3',definition.label);
      const prompt=element('p',definition.prompt,'gliax-r195-prompt');
      const ageLabel=AGE_LABELS[definition.ageBand]||definition.ageBand;
      const level=element('p',`${ageLabel} · Nivel ${definition.level}`,'gliax-r195-meta');
      host.append(title,prompt,level,layout,controls,feedback);
    }else{
      host.append(layout,controls,feedback);
    }

    let destroyed=false,submitted=null;
    function event(type,detail={}){if(!destroyed)onEvent({type,caseId:definition.caseId,...detail});}
    function say(text,status=''){feedback.textContent=text;feedback.dataset.status=status;}
    function resetFeedback(message='Propuesta modificada. Puedes seguir explorando y comprobar al terminar.'){
      submitted=null;
      say(message,'');
      event('state_changed');
    }
    function submit(response){
      submitted=Model.evaluate(definition,response);
      let message=REASON_MESSAGES[submitted.reason]||STATUS_FALLBACK[submitted.status];
      if(submitted.reason==='too_many_chairs'&&definition.addCount){
        message=`Has colocado más de ${definition.addCount} sillas nuevas. Retira las que sobren.`;
      }
      say(message,submitted.status);
      event('submitted',{status:submitted.status,reason:submitted.reason});
      onSubmit(submitted);
      return submitted;
    }

    const cleanup=[];

    if(definition.componentType==='RouteBoard'){
      const d=definition;
      const mode=d.mode||'visible';
      const path=[d.start];
      const baseBlocked=new Set(d.blocked);
      const old=new Set(d.previousRoute||[]);
      const dynamicBlocked=[];
      let memoryPhase=mode==='memory'?'observe':'trace';

      const grid=element('div',null,'gliax-r195-grid gliax-r195-route');
      grid.style.setProperty('--gliax-cols',d.cols);
      grid.setAttribute('role','group');
      grid.setAttribute('aria-label','Tablero de rutas: cuatro filas y cuatro columnas');

      const infoText=mode==='memory'
        ?'Observa los obstáculos sin prisas. Al ocultarlos, traza tu camino recordando dónde estaban.'
        :mode==='dynamic'
          ?'Toca casillas vecinas para trazar tu camino. Si aparece un bloqueo nuevo, retrocede tocando una casilla anterior o pulsando Retroceder un paso.'
          :'La línea discontinua muestra el camino bloqueado. Toca casillas vecinas para trazar tu nueva ruta.';
      const info=element('p',infoText,'gliax-r195-hint');
      const pathBox=element('div',null,'gliax-r195-path-box');
      const pathLabel=element('span','Tu recorrido','gliax-r195-path-label');
      const pathText=element('p','','gliax-r195-path');
      pathText.setAttribute('aria-live','polite');
      pathBox.append(pathLabel,pathText);
      aside.append(info,pathBox);
      stage.append(grid);

      let startMemoryBtn=null,undo=null,check=null,reset=null;

      const syncControls=()=>{
        const observing=mode==='memory'&&memoryPhase==='observe';
        host.dataset.memoryPhase=mode==='memory'?memoryPhase:'';
        if(startMemoryBtn)startMemoryBtn.hidden=!observing;
        if(check)check.hidden=observing;
        if(undo)undo.disabled=observing||path.length<=1;
      };

      const hasFreeVisibleNeighbor=(cell,dynSet)=>{
        for(const delta of [-d.cols,-1,1,d.cols]){
          const next=cell+delta;
          if(next<0||next>=d.rows*d.cols)continue;
          const adj=Math.abs(Math.floor(cell/d.cols)-Math.floor(next/d.cols))+Math.abs(cell%d.cols-next%d.cols)===1;
          if(!adj)continue;
          if(!baseBlocked.has(next)&&!dynSet.has(next)&&!path.includes(next))return true;
        }
        return false;
      };

      const paint=()=>{
        grid.replaceChildren();
        const hideObstacles=mode==='memory'&&memoryPhase==='trace';
        const dynSet=new Set(dynamicBlocked);

        for(let i=0;i<d.rows*d.cols;i++){
          const isRealBlock=baseBlocked.has(i)||dynSet.has(i);
          const isVisibleBlock=isRealBlock&&!hideObstacles;
          const isDynamicBlock=dynSet.has(i)&&!hideObstacles;
          const usedIdx=path.indexOf(i);
          const used=usedIdx>=0,isPrevious=old.has(i);
          const current=i===path.at(-1),start=i===d.start,goal=i===d.goal;
          // Zero clues during hidden memory phase: aria-label never reveals hidden obstacles.
          const label=`Fila ${Math.floor(i/d.cols)+1}, columna ${i%d.cols+1}`+
            (start?', salida':'')+(goal?', meta':'')+(isVisibleBlock?', obstáculo prohibido':'')+
            (used?', en la ruta':'')+(isPrevious?', camino anterior':'');
          const b=button(start?'⌂':goal?'★':isVisibleBlock?'×':isPrevious?'·':'',()=>{
            if(destroyed)return;
            if(mode==='memory'&&memoryPhase==='observe'){
              say('Observa los obstáculos y pulsa Ocultar obstáculos y trazar cuando quieras comenzar.');
              return;
            }
            if(current&&path.length>1){
              path.pop();
              resetFeedback();
              paint();
              grid.querySelector(`[data-cell="${i}"]`)?.focus();
              return;
            }
            if(used&&usedIdx<path.length-1){
              path.splice(usedIdx+1);
              resetFeedback('Has retrocedido en tu recorrido. Puedes continuar desde aquí por otra ruta.');
              paint();
              grid.querySelector(`[data-cell="${i}"]`)?.focus();
              return;
            }
            if(i===d.start)return;
            if(isVisibleBlock){
              say('Esa casilla tiene un obstáculo. Busca otra alternativa.');
              return;
            }
            if(path.at(-1)===d.goal){
              say('Ya has llegado a la meta. Comprueba tu ruta o empieza de nuevo.');
              return;
            }
            const previous=path.at(-1);
            const adj=Math.abs(Math.floor(previous/d.cols)-Math.floor(i/d.cols))+Math.abs(previous%d.cols-i%d.cols)===1;
            if(!adj||used){
              say('Selecciona una casilla vecina que todavía no esté en la ruta.');
              return;
            }
            path.push(i);
            let triggeredNow=false;
            let statusNote='Propuesta modificada. Puedes seguir explorando y comprobar al terminar.';
            if(mode==='dynamic'&&!dynamicBlocked.length){
              const triggered=Model.resolveDynamicBlock(d,path);
              if(triggered!==null&&!path.includes(triggered)){
                dynamicBlocked.push(triggered);
                triggeredNow=true;
                statusNote='¡Cambio en el recorrido! Se ha bloqueado un paso más adelante. Retrocede si hace falta y busca otra ruta.';
                event('dynamic_block_triggered',{cell:triggered});
              }
            }
            if(!hideObstacles&&i!==d.goal&&!hasFreeVisibleNeighbor(i,new Set(dynamicBlocked))){
              statusNote=triggeredNow
                ?'¡Cambio en el recorrido! Se ha bloqueado un paso más adelante y esta salida queda cerrada. Retrocede tocando una casilla anterior de tu ruta o pulsa Retroceder un paso.'
                :'Desde esta casilla no queda paso libre. Retrocede tocando una casilla anterior de tu ruta o pulsa Retroceder un paso.';
            }
            resetFeedback(statusNote);
            paint();
            grid.querySelector(`[data-cell="${i}"]`)?.focus();
          },'gliax-r195-cell');

          b.dataset.cell=String(i);
          b.dataset.obstacle=String(isVisibleBlock);
          if(isDynamicBlock)b.dataset.dynamicObstacle='true';
          b.dataset.route=String(used);
          b.dataset.previous=String(isPrevious);
          b.dataset.current=String(current);
          if(start||goal)b.dataset.endpoint=start?'start':'goal';
          if(used)b.dataset.routeStep=String(path.indexOf(i));
          if(isPrevious)b.dataset.previousStep=String(d.previousRoute.indexOf(i));
          b.setAttribute('aria-label',label);
          b.setAttribute('aria-pressed',String(used));
          if(current)b.classList.add('is-current');
          grid.append(b);
        }

        pathText.textContent=mode==='memory'&&memoryPhase==='observe'
          ?'Observando obstáculos (sin límite de tiempo)'
          :path.map(x=>x===d.start?'Salida':x===d.goal?'Meta':`F${Math.floor(x/d.cols)+1}·C${x%d.cols+1}`).join(' → ');
        syncControls();
      };

      undo=button('Retroceder un paso',()=>{
        if(mode==='memory'&&memoryPhase==='observe')return;
        if(path.length>1){path.pop();resetFeedback();paint();}
      },'gliax-r195-secondary');

      if(mode==='memory'){
        startMemoryBtn=button('Ocultar obstáculos y trazar',()=>{
          memoryPhase='trace';
          resetFeedback('Obstáculos ocultos. Traza ahora tu camino hasta la meta.');
          paint();
          grid.querySelector(`[data-cell="${d.start}"]`)?.focus();
        },'gliax-r195-primary');
      }

      check=button('Comprobar ruta',()=>{
        const payload={path:path.slice()};
        if(mode==='dynamic')payload.dynamicBlocked=dynamicBlocked.slice();
        submit(payload);
      },'gliax-r195-primary');

      reset=button('Empezar de nuevo',()=>{
        path.splice(0,path.length,d.start);
        dynamicBlocked.length=0;
        if(mode==='memory'){
          memoryPhase='observe';
          resetFeedback('Obstáculos visibles de nuevo. Obsérvalos y pulsa Ocultar obstáculos y trazar cuando estés listo.');
        }else{
          resetFeedback();
        }
        paint();
      },'gliax-r195-secondary');

      if(startMemoryBtn)controls.append(undo,startMemoryBtn,check,reset);
      else controls.append(undo,check,reset);

      if(mode==='memory'){
        say('Observa dónde están los obstáculos y pulsa Ocultar obstáculos y trazar cuando estés listo.','');
      }
      paint();

      const panel=element('div',null,'route-panel');
      aside.before(panel);
      panel.append(feedback,controls,aside,buildRouteLegend((d.previousRoute||[]).length>0));
      cleanup.push(attachRouteV3Canvas(stage,grid));

    }else if(definition.componentType==='ObjectBoard'){
      const d=definition,added=new Set(),fixed=new Set(d.fixed),door=new Set(d.door),blocked=new Set(d.blocked);
      const roomShell=element('div',null,'r195-room-shell');
      const roomFrame=element('div',null,'r195-room-frame');
      const sceneLayer=element('div',null,'r195-room-scene');
      sceneLayer.innerHTML=buildObjectRoomSceneSVG(d);
      const grid=element('div',null,'gliax-r195-grid gliax-r195-room');
      grid.style.setProperty('--gliax-cols',d.cols);
      grid.setAttribute('role','group');
      grid.setAttribute('aria-label','Habitación vista desde arriba: cinco filas y cinco columnas');
      roomFrame.append(sceneLayer,grid);
      roomShell.append(roomFrame);
      stage.append(roomShell);

      const info=element('p','Toca o selecciona con el teclado cualquier posición de la habitación para colocar o retirar una silla nueva.','gliax-r195-hint');
      const count=element('p','','gliax-r195-count');
      count.setAttribute('aria-live','polite');
      aside.append(info,count,buildObjectLegend());

      const paint=()=>{
        grid.replaceChildren();
        for(let i=0;i<d.rows*d.cols;i++){
          const type=door.has(i)?'door':fixed.has(i)?'fixed':blocked.has(i)?'furniture':'space';
          const isNew=added.has(i);
          const label=`Fila ${Math.floor(i/d.cols)+1}, columna ${i%d.cols+1}, `+
            ({door:'paso de la puerta',fixed:'silla ya colocada',furniture:'mesa',space:'suelo libre'}[type])+
            (isNew?', con silla nueva propuesta':'');
          // Zero inadvertent clues: every cell stays interactive, evaluated only on explicit Check.
          const b=button('',()=>{
            if(destroyed)return;
            if(added.has(i))added.delete(i);
            else added.add(i);
            resetFeedback();paint();grid.querySelector(`[data-cell="${i}"]`)?.focus();
          },'gliax-r195-cell r195-room-tile');
          if(isNew){
            b.innerHTML=`<span class="r195-placed-chair" aria-hidden="true">${NEW_CHAIR_SVG}</span>`;
          }
          b.dataset.cell=String(i);
          b.dataset.kind=type;
          b.dataset.selected=String(isNew);
          b.setAttribute('aria-label',label);
          b.setAttribute('aria-pressed',String(isNew));
          grid.append(b);
        }
        count.textContent='Sillas nuevas propuestas: '+added.size+' de '+d.addCount+'.';
      };

      const check=button('Comprobar colocación',()=>submit({added:[...added],fixed:[...d.fixed]}),'gliax-r195-primary');
      const clear=button('Quitar sillas nuevas',()=>{added.clear();resetFeedback();paint();},'gliax-r195-secondary');
      controls.append(check,clear);
      const panel=element('div',null,'r195-side-panel');
      aside.before(panel);
      panel.append(feedback,controls,aside);
      paint();

    }else if(definition.componentType==='TryAndRevise'){
      const d=definition;
      const hasOrders=Array.isArray(d.orders);
      const hasZone=d.maxBaseWidth!=null;

      const stack=element('div',null,'gliax-r195-tower has-fallen is-settled');
      const shadow=element('div',null,'r195-tower-shadow is-fallen');
      const stageBadge=element('p','Torre anterior: caída observada','gliax-r195-tower-badge');
      stageBadge.dataset.state='fallen';
      const top=element('div','','gliax-r195-block top');
      const middle=element('div','','gliax-r195-block middle');
      const base=element('div','','gliax-r195-block base');
      const initialBase=d.bases.find(b=>b.id===d.originalBase)||d.bases[0];
      const initialOrder=hasOrders?(d.orders.find(o=>o.id===d.originalOrder)||d.orders[0]):null;
      const initialMidW=initialOrder?initialOrder.middleWidth:d.middleWidth;
      const initialTopW=initialOrder?initialOrder.topWidth:d.upperWidth;
      top.style.width=initialTopW+'px';
      middle.style.width=initialMidW+'px';
      base.style.width=initialBase.width+'px';
      stack.append(top,middle,base);

      let zoneGuide=null;
      if(hasZone){
        zoneGuide=element('div',null,'r195-zone-guide');
        zoneGuide.style.width=d.maxBaseWidth+'px';
        zoneGuide.setAttribute('aria-label','Zona de apoyo marcada en la mesa');
        const zoneTag=element('span','Zona de apoyo','r195-zone-label');
        zoneGuide.append(zoneTag);
      }

      stage.classList.add('gliax-r195-tower-stage');
      if(zoneGuide)stage.append(stageBadge,zoneGuide,shadow,stack);
      else stage.append(stageBadge,shadow,stack);

      let chosenBase=null;
      let chosenOrder=hasOrders?null:null;
      const trials=[];

      const info=element('p',hasOrders
        ?'Observa la construcción anterior. Elige una base y el orden de los bloques superiores, pulsa Probar torre y revisa si hace falta.'
        :'Observa la construcción anterior y la zona marcada en la mesa. Elige una base, pulsa Probar torre y decide si necesitas revisar.','gliax-r195-hint');

      const baseLabel=element('p','Base de la torre','r195-group-label');
      const palette=element('div',null,'gliax-r195-palette');
      palette.classList.toggle('is-four',d.bases.length===4);
      palette.setAttribute('role','group');
      palette.setAttribute('aria-label','Seleccionar base de la torre');

      let orderLabel=null,orderGroup=null;
      if(hasOrders){
        orderLabel=element('p','Orden de los bloques superiores','r195-group-label');
        orderGroup=element('div',null,'gliax-r195-order-group');
        orderGroup.setAttribute('role','group');
        orderGroup.setAttribute('aria-label','Seleccionar orden de bloques superiores');
      }

      const outcome=element('p','Estado inicial: la torre anterior se cayó. Elige tu estrategia y pulsa Probar torre.','gliax-r195-outcome');
      outcome.setAttribute('role','status');
      outcome.setAttribute('aria-live','polite');
      const counter=element('p','Pruebas realizadas: 0','gliax-r195-count');
      if(hasOrders)aside.append(info,baseLabel,palette,orderLabel,orderGroup,outcome,counter);
      else aside.append(info,baseLabel,palette,outcome,counter);

      const resetStageForEdit=()=>{
        stack.classList.remove('has-fallen','has-top-fall','is-stable','is-settled','animate-fall','animate-settle');
        shadow.classList.remove('is-fallen','is-stable');
        if(zoneGuide)zoneGuide.classList.remove('is-overflow','is-fit');
        const baseObj=d.bases.find(b=>b.id===chosenBase);
        const orderObj=hasOrders?d.orders.find(o=>o.id===chosenOrder):null;
        const ready=Boolean(baseObj&&(!hasOrders||orderObj));
        stageBadge.textContent=ready?'Propuesta lista para probar':'Completa tu selección antes de probar';
        stageBadge.dataset.state='ready';
        outcome.textContent=ready
          ?'Pulsa Probar torre para observar el resultado de tu estrategia.'
          :'Elige tanto la base como el orden de los bloques superiores antes de probar.';
        resetFeedback(ready
          ?'Estrategia actualizada. Pulsa Probar torre para observar el resultado.'
          :'Selecciona los elementos restantes y pulsa Probar torre.');
      };

      const paint=()=>{
        palette.replaceChildren();
        const maxOptionWidth=Math.max(...d.bases.map(b=>b.width),132);
        d.bases.forEach(v=>{
          const b=button('',()=>{
            chosenBase=v.id;
            resetStageForEdit();
            paint();
            palette.querySelector(`[data-base-id="${v.id}"]`)?.focus();
          },'gliax-r195-base-option');
          const previewWidth=Math.round((v.width/maxOptionWidth)*54);
          const bar=element('span',null,'r195-base-swatch');
          bar.style.width=previewWidth+'px';
          bar.setAttribute('aria-hidden','true');
          const lbl=element('span',v.label,'r195-base-label');
          b.append(bar,lbl);
          b.dataset.baseId=v.id;
          b.setAttribute('aria-pressed',String(chosenBase===v.id));
          palette.append(b);
        });

        if(hasOrders&&orderGroup){
          orderGroup.replaceChildren();
          d.orders.forEach(o=>{
            const b=button(o.label,()=>{
              chosenOrder=o.id;
              resetStageForEdit();
              paint();
              orderGroup.querySelector(`[data-order-id="${o.id}"]`)?.focus();
            },'gliax-r195-order-option');
            b.dataset.orderId=o.id;
            b.setAttribute('aria-pressed',String(chosenOrder===o.id));
            orderGroup.append(b);
          });
        }

        const selectedBaseObj=d.bases.find(b=>b.id===chosenBase)||initialBase;
        const selectedOrderObj=hasOrders?(d.orders.find(o=>o.id===chosenOrder)||initialOrder):null;
        base.style.width=selectedBaseObj.width+'px';
        middle.style.width=(selectedOrderObj?selectedOrderObj.middleWidth:d.middleWidth)+'px';
        top.style.width=(selectedOrderObj?selectedOrderObj.topWidth:d.upperWidth)+'px';
        shadow.style.setProperty('--r195-shadow-w',Math.max(selectedBaseObj.width+28,92)+'px');
      };

      const test=button('Probar torre',()=>{
        if(!chosenBase){
          say('Elige primero una base antes de probar la torre.','incomplete');
          palette.querySelector('button')?.focus();
          return;
        }
        if(hasOrders&&!chosenOrder){
          say('Elige también el orden de los bloques superiores antes de probar la torre.','incomplete');
          orderGroup?.querySelector('button')?.focus();
          return;
        }
        const trial=Model.simulateTower(d,chosenBase,chosenOrder);
        trials.push({baseId:chosenBase,orderId:chosenOrder,stable:trial.stable});
        stack.classList.remove('has-fallen','has-top-fall','is-stable','is-settled','animate-fall','animate-settle');
        shadow.classList.remove('is-fallen','is-stable');
        if(zoneGuide)zoneGuide.classList.remove('is-overflow','is-fit');
        void stack.offsetWidth;

        if(trial.outcome==='valid'){
          stack.classList.add('is-stable','animate-settle');
          shadow.classList.add('is-stable');
          if(zoneGuide)zoneGuide.classList.add('is-fit');
          stageBadge.textContent='Resultado de prueba: torre estable y ajustada';
          stageBadge.dataset.state='stable';
          outcome.textContent='La torre se sostiene y cumple las condiciones. Pulsa Comprobar revisión para confirmar o prueba otra estrategia.';
          resetFeedback('La prueba cumple todas las condiciones. Pulsa Comprobar revisión para confirmar.');
        }else if(trial.outcome==='base_exceeds_zone'){
          stack.classList.add('is-stable','animate-settle');
          shadow.classList.add('is-stable');
          if(zoneGuide)zoneGuide.classList.add('is-overflow');
          stageBadge.textContent='Resultado de prueba: sobresale de la zona de apoyo';
          stageBadge.dataset.state='fallen';
          outcome.textContent='La torre aguanta en pie, pero la base sobresale de la zona marcada en la mesa. Revisa tu propuesta.';
          resetFeedback('La base supera la zona marcada en la mesa. Ajusta tu estrategia y vuelve a probar.');
        }else if(trial.outcome==='top_imbalance'){
          stack.classList.add('has-fallen','has-top-fall','animate-fall');
          shadow.classList.add('is-fallen');
          stageBadge.textContent='Resultado de prueba: la parte superior cae';
          stageBadge.dataset.state='fallen';
          outcome.textContent='La base aguanta, pero los bloques superiores pierden el equilibrio y caen. Revisa su orden.';
          resetFeedback('La parte superior se desequilibra. Revisa el orden de los bloques y vuelve a probar.');
        }else{
          stack.classList.add('has-fallen','animate-fall');
          shadow.classList.add('is-fallen');
          stageBadge.textContent='Resultado de prueba: la torre se cae';
          stageBadge.dataset.state='fallen';
          outcome.textContent='La base no sostiene la torre y se cae. Observa el resultado y prueba otra estrategia.';
          resetFeedback('La torre se cae por falta de soporte. Puedes cambiar tu estrategia y volver a probar.');
        }
        counter.textContent='Pruebas realizadas: '+trials.length;
        event('test_run',{stable:trial.stable,outcome:trial.outcome});
      },'gliax-r195-primary');

      const check=button('Comprobar revisión',()=>submit({
        selectedBaseId:chosenBase,
        selectedOrderId:chosenOrder,
        trials:trials.slice()
      }),'gliax-r195-accent');

      const reset=button('Empezar de nuevo',()=>{
        chosenBase=null;
        chosenOrder=null;
        trials.length=0;
        stack.classList.remove('has-top-fall','is-stable','animate-fall','animate-settle');
        stack.classList.add('has-fallen','is-settled');
        shadow.classList.remove('is-stable');
        shadow.classList.add('is-fallen');
        if(zoneGuide)zoneGuide.classList.remove('is-overflow','is-fit');
        stageBadge.textContent='Torre anterior: caída observada';
        stageBadge.dataset.state='fallen';
        outcome.textContent='Estado inicial: la torre anterior se cayó. Elige tu estrategia y pulsa Probar torre.';
        counter.textContent='Pruebas realizadas: 0';
        resetFeedback('Propuesta reiniciada. Elige tu estrategia y pulsa Probar torre.');
        paint();
      },'gliax-r195-secondary');

      controls.append(test,check,reset);
      const panel=element('div',null,'r195-side-panel');
      aside.before(panel);
      panel.append(feedback,controls,aside);
      paint();
    }

    event('case_shown');
    return {
      getDefinition:()=>definition,
      unmount:()=>{
        destroyed=true;
        cleanup.forEach(fn=>fn());
        host.replaceChildren();
        host.classList.remove('gliax-r195-visual','gliax-r195-embedded');
        delete host.dataset.routeTheme;
        delete host.dataset.routeMode;
        delete host.dataset.memoryPhase;
        delete host.dataset.visualTheme;
        delete host.dataset.visualCase;
        delete host.dataset.visualComponent;
      },
      getLastEvaluation:()=>submitted,
      level:definition.level,
      ageBand:definition.ageBand
    };
  }

  return Object.freeze({mount});
});
