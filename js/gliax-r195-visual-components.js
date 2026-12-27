(function(root,factory){
  'use strict';
  const api=factory(root.GliaxR195VisualModel||(typeof require==='function'&&require('./gliax-r195-visual-model')));
  root.GliaxR195Visual=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis,function(Model){
  'use strict';
  if(!Model)throw Error('Missing GLIAX R19.5 visual model');

  const AGE_LABELS={
    early:'5–6 años',
    junior:'7–8 años',
    primary:'8–9 años',
    middle:'10–12 años',
    teen:'13–15 años'
  };

  const REASON_MESSAGES={
    route_satisfies_constraints:'¡Buen camino! La ruta llega a la meta evitando todos los obstáculos. Puedes probar otro recorrido.',
    route_empty:'Marca tu recorrido desde la salida antes de comprobar.',
    goal_not_reached:'Todavía no has llegado a la meta. Continúa trazando tu camino.',
    obstacle:'La ruta pasa por un obstáculo. Retrocede o prueba otro camino.',
    objects_satisfy_constraints:'¡Bien colocado! Hay dos sillas nuevas y la puerta queda libre. Puedes probar otra distribución.',
    missing_chairs:'Todavía faltan sillas nuevas por colocar.',
    too_many_chairs:'Has colocado más de dos sillas nuevas. Retira las que sobren.',
    door_blocked:'Alguna silla nueva ocupa el pasillo de la puerta. Retírala y busca otro espacio.',
    existing_chair_collision:'Alguna silla nueva coincide con una silla ya colocada. Prueba en un espacio libre.',
    fixed_obstacle_collision:'Alguna silla nueva coincide con una mesa fija. Prueba en un espacio libre.',
    no_trials:'Elige una base y pulsa Probar torre antes de comprobar.',
    selection_not_tested:'Has cambiado de base. Pulsa Probar torre para observar qué ocurre antes de comprobar.',
    tower_falls:'La torre no se ha mantenido estable. Cambia de base y vuelve a probar.',
    revised_after_observed_fall:'¡Muy bien! Tras observar la caída has encontrado una base con la que la torre aguanta.',
    valid_first_attempt:'¡Muy bien! Has encontrado una base con la que la torre se mantiene estable desde el primer intento.'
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

  function buildRouteLegend(){
    const list=element('ul',null,'route-legend');
    list.setAttribute('aria-label','Leyenda del tablero');
    const entries=[
      ['route-key-start','⌂','Salida'],
      ['route-key-goal','★','Meta'],
      ['route-key-blocked','×','Obstáculo'],
      ['route-key-step','','Tu camino'],
      ['route-key-previous','','Camino anterior']
    ];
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
      // Left-side chairs face right toward the left table; right-side chairs face left toward the right table.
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

      <!-- Soft interior wall ambient shadow around perimeter -->
      <rect x="0" y="0" width="500" height="14" fill="rgba(41,28,16,0.12)"/>
      <rect x="0" y="0" width="14" height="500" fill="rgba(41,28,16,0.1)"/>

      <!-- Central entry corridor (exact cells 2, 7, 12, 17, 22 -> x:200..300, y:0..500) -->
      <g class="r195-svg-corridor">
        <rect x="206" y="4" width="88" height="492" rx="10" fill="url(#r195Runner)" stroke="#c79752" stroke-width="2" stroke-dasharray="8 5"/>
        <rect x="206" y="4" width="88" height="492" rx="10" fill="url(#r195RunnerWeave)"/>
        <line x1="216" y1="14" x2="216" y2="486" stroke="#d4a664" stroke-width="1.5" opacity="0.65"/>
        <line x1="284" y1="14" x2="284" y2="486" stroke="#d4a664" stroke-width="1.5" opacity="0.65"/>
        <!-- Wooden doorway frame & open door leaf at bottom threshold (cell 22) -->
        <rect x="204" y="486" width="92" height="14" rx="3" fill="#6b4223" stroke="#3f2511" stroke-width="1.6"/>
        <rect x="210" y="490" width="80" height="5" rx="2" fill="#cfa26a" opacity="0.7"/>
        <path d="M214 486 A64 64 0 0 1 278 422" fill="none" stroke="#8a5a2b" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.6"/>
        <rect x="210" y="422" width="9" height="64" rx="3.5" fill="#8b552c" stroke="#4a2b13" stroke-width="1.6"/>
        <circle cx="215" cy="432" r="2.5" fill="#f2d28b"/>
        <!-- Subtle top passage threshold -->
        <rect x="212" y="2" width="76" height="8" rx="3" fill="#7c502c" opacity="0.8"/>
      </g>

      <!-- Left continuous banquet table (exact cells 1, 6, 11 -> x:100..200, y:0..300) -->
      <g class="r195-svg-table-left">
        <rect x="112" y="15" width="82" height="278" rx="14" fill="rgba(25,36,58,0.22)"/>
        <rect x="107" y="9" width="86" height="282" rx="14" fill="url(#r195OakTable)" stroke="#5f3b1e" stroke-width="2.5"/>
        <rect x="113" y="15" width="74" height="270" rx="10" fill="none" stroke="#e4bc8d" stroke-width="1.4" opacity="0.55"/>
        <!-- Festive linen table runner -->
        <rect x="134" y="13" width="32" height="274" rx="4" fill="#fffaf0" opacity="0.88"/>
        <line x1="138" y1="13" x2="138" y2="287" stroke="#d8c3a5" stroke-width="1"/>
        <line x1="162" y1="13" x2="162" y2="287" stroke="#d8c3a5" stroke-width="1"/>
        <!-- Ceramic plates, cups & botanical centerpiece -->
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
        <!-- Serving platter & bowls -->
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
      line(route,'#fffdf8',8);
      line(route,'#a70853',4);
    }

    const changes=new MutationObserver(paint);
    changes.observe(grid,{childList:true});
    let resize=null;
    if(typeof ResizeObserver==='function'){
      resize=new ResizeObserver(paint);
      resize.observe(grid);
    }
    globalThis.addEventListener?.('resize',paint);
    paint();

    return ()=>{
      changes.disconnect();
      resize?.disconnect();
      globalThis.removeEventListener?.('resize',paint);
    };
  }

  function mount({host,definition,embedded=false,routeTheme=null,visualTheme=null,onSubmit=()=>{},onEvent=()=>{}}){
    if(!(host instanceof Element))throw new TypeError('Host must be a DOM element');
    // Fail-closed: pilots are draft preview only, never automatic exercise selection.
    if(!definition||definition.validationStatus!=='draft'||definition.visualPreviewOnly!==true)
      throw Error('R19.5 visual pilot requires explicit draft preview');
    Model.evaluate(definition,null);
    const activeTheme=visualTheme||routeTheme||Model.themeForAge(definition.ageBand);
    host.replaceChildren();
    host.classList.add('gliax-r195-visual');
    host.classList.toggle('gliax-r195-embedded',Boolean(embedded));
    host.dataset.visualCase=definition.caseId;
    host.dataset.visualComponent=definition.componentType;
    host.dataset.visualTheme=activeTheme;
    if(definition.componentType==='RouteBoard'){
      host.dataset.routeTheme=activeTheme;
    }else{
      delete host.dataset.routeTheme;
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
      const title=element('h3',definition.componentType==='RouteBoard'?'Cambiar una ruta':definition.componentType==='ObjectBoard'?'Dos invitados más':'Construir una torre');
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
      const message=REASON_MESSAGES[submitted.reason]||STATUS_FALLBACK[submitted.status];
      say(message,submitted.status);
      event('submitted',{status:submitted.status,reason:submitted.reason});
      onSubmit(submitted);
      return submitted;
    }

    const cleanup=[];

    if(definition.componentType==='RouteBoard'){
      const d=definition,path=[d.start],blocked=new Set(d.blocked),old=new Set(d.previousRoute);
      const grid=element('div',null,'gliax-r195-grid gliax-r195-route');
      grid.style.setProperty('--gliax-cols',d.cols);
      grid.setAttribute('role','group');
      grid.setAttribute('aria-label','Tablero de rutas: cuatro filas y cuatro columnas');
      const info=element('p','La línea discontinua muestra el camino bloqueado. Toca casillas vecinas para trazar tu nueva ruta.','gliax-r195-hint');
      const pathBox=element('div',null,'gliax-r195-path-box');
      const pathLabel=element('span','Tu recorrido','gliax-r195-path-label');
      const pathText=element('p','','gliax-r195-path');
      pathText.setAttribute('aria-live','polite');
      pathBox.append(pathLabel,pathText);
      aside.append(info,pathBox);
      stage.append(grid);

      const paint=()=>{
        grid.replaceChildren();
        for(let i=0;i<d.rows*d.cols;i++){
          const isBlock=blocked.has(i),used=path.includes(i),isPrevious=old.has(i);
          const current=i===path.at(-1),start=i===d.start,goal=i===d.goal;
          const label=`Fila ${Math.floor(i/d.cols)+1}, columna ${i%d.cols+1}`+
            (start?', salida':'')+(goal?', meta':'')+(isBlock?', obstáculo prohibido':'')+(used?', en la ruta':'')+(isPrevious?', camino anterior':'');
          const b=button(start?'⌂':goal?'★':isBlock?'×':isPrevious?'·':'',()=>{
            if(destroyed)return;
            if(i===d.start)return;
            if(current&&path.length>1){path.pop();resetFeedback();paint();grid.querySelector(`[data-cell="${i}"]`)?.focus();return;}
            if(isBlock){say('Esa casilla tiene un obstáculo. Busca otra alternativa.');return;}
            if(path.at(-1)===d.goal){say('Ya has llegado a la meta. Comprueba tu ruta o empieza de nuevo.');return;}
            const previous=path.at(-1);
            const adj=Math.abs(Math.floor(previous/d.cols)-Math.floor(i/d.cols))+Math.abs(previous%d.cols-i%d.cols)===1;
            if(!adj||used){say('Selecciona una casilla vecina que todavía no esté en la ruta.');return;}
            path.push(i);resetFeedback();paint();grid.querySelector(`[data-cell="${i}"]`)?.focus();
          },'gliax-r195-cell');
          b.dataset.cell=String(i);
          b.dataset.obstacle=String(isBlock);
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
        pathText.textContent=path.map(x=>x===d.start?'Salida':x===d.goal?'Meta':`F${Math.floor(x/d.cols)+1}·C${x%d.cols+1}`).join(' → ');
      };

      const undo=button('Retroceder un paso',()=>{if(path.length>1){path.pop();resetFeedback();paint();}},'gliax-r195-secondary');
      const check=button('Comprobar ruta',()=>submit({path:path.slice()}),'gliax-r195-primary');
      const reset=button('Empezar de nuevo',()=>{path.splice(0,path.length,d.start);resetFeedback();paint();},'gliax-r195-secondary');
      controls.append(undo,check,reset);
      paint();

      // Apply V3 RouteBoard illustrated layout: side panel (desktop) / stacked panel (mobile) + live trace canvas + legend.
      const panel=element('div',null,'route-panel');
      aside.before(panel);
      panel.append(feedback,controls,aside,buildRouteLegend());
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
          // Priority: door > existing chair > furniture > open space.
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
      const stack=element('div',null,'gliax-r195-tower has-fallen is-settled');
      const shadow=element('div',null,'r195-tower-shadow is-fallen');
      const stageBadge=element('p','Torre anterior: caída observada','gliax-r195-tower-badge');
      stageBadge.dataset.state='fallen';
      const top=element('div','','gliax-r195-block top');
      const middle=element('div','','gliax-r195-block middle');
      const base=element('div','','gliax-r195-block base');
      top.style.width=d.upperWidth+'px';
      middle.style.width='94px';
      const initialBase=d.bases.find(b=>b.id===d.originalBase)||d.bases[0];
      base.style.width=initialBase.width+'px';
      stack.append(top,middle,base);
      stage.classList.add('gliax-r195-tower-stage');
      stage.append(stageBadge,shadow,stack);

      let chosen=null;
      const trials=[];
      const info=element('p','Observa cómo quedó la construcción anterior. Elige una base, pulsa Probar torre y decide si necesitas revisar.','gliax-r195-hint');
      const palette=element('div',null,'gliax-r195-palette');
      palette.setAttribute('role','group');
      palette.setAttribute('aria-label','Seleccionar base de la torre');
      const outcome=element('p','Estado inicial: la torre anterior se cayó al poner el último bloque. Elige una base para probar.','gliax-r195-outcome');
      outcome.setAttribute('role','status');
      outcome.setAttribute('aria-live','polite');
      const counter=element('p','Pruebas realizadas: 0','gliax-r195-count');
      aside.append(info,palette,outcome,counter);

      const paint=()=>{
        palette.replaceChildren();
        d.bases.forEach(v=>{
          const b=button('',()=>{
            chosen=v.id;
            stack.classList.remove('has-fallen','is-stable','is-settled','animate-fall','animate-settle');
            shadow.classList.remove('is-fallen','is-stable');
            stageBadge.textContent='Base seleccionada: '+v.label+' · lista para probar';
            stageBadge.dataset.state='ready';
            outcome.textContent='Pulsa Probar torre para ver si la construcción aguanta.';
            resetFeedback('Base actualizada. Pulsa Probar torre para observar el resultado.');
            paint();
            palette.querySelector(`[data-base-id="${v.id}"]`)?.focus();
          },'gliax-r195-base-option');
          const previewWidth=Math.round((v.width/132)*58);
          const bar=element('span',null,'r195-base-swatch');
          bar.style.width=previewWidth+'px';
          bar.setAttribute('aria-hidden','true');
          const lbl=element('span',v.label,'r195-base-label');
          b.append(bar,lbl);
          b.dataset.baseId=v.id;
          b.setAttribute('aria-pressed',String(chosen===v.id));
          palette.append(b);
        });
        const selectedObj=d.bases.find(b=>b.id===chosen)||initialBase;
        base.style.width=selectedObj.width+'px';
        shadow.style.setProperty('--r195-shadow-w',Math.max(selectedObj.width+28,92)+'px');
      };

      const test=button('Probar torre',()=>{
        if(!chosen){
          say('Elige primero una de las bases disponibles antes de probar la torre.','incomplete');
          palette.querySelector('button')?.focus();
          return;
        }
        const trial=Model.simulateTower(d,chosen);
        trials.push({baseId:chosen,stable:trial.stable});
        stack.classList.remove('has-fallen','is-stable','is-settled','animate-fall','animate-settle');
        void stack.offsetWidth; // restart brief tactile animation cleanly on repeat tests
        if(trial.stable){
          stack.classList.add('is-stable','animate-settle');
          shadow.classList.remove('is-fallen');
          shadow.classList.add('is-stable');
        }else{
          stack.classList.add('has-fallen','animate-fall');
          shadow.classList.remove('is-stable');
          shadow.classList.add('is-fallen');
        }
        stageBadge.textContent=trial.stable?'Resultado de prueba: torre estable':'Resultado de prueba: la torre se cae';
        stageBadge.dataset.state=trial.stable?'stable':'fallen';
        outcome.textContent=trial.stable
          ?'La torre se mantiene en pie. Pulsa Comprobar revisión para confirmar o prueba otra base.'
          :'La torre pierde el equilibrio y cae. Observa el resultado y prueba otra base.';
        counter.textContent='Pruebas realizadas: '+trials.length;
        resetFeedback(trial.stable
          ?'La prueba muestra que la torre se sostiene. Pulsa Comprobar revisión para confirmar.'
          :'La prueba muestra que la torre se cae. Puedes elegir otra base y volver a probar.');
        event('test_run',{stable:trial.stable});
      },'gliax-r195-primary');

      const check=button('Comprobar revisión',()=>submit({selectedBaseId:chosen,trials:trials.slice()}),'gliax-r195-accent');
      const reset=button('Empezar de nuevo',()=>{
        chosen=null;
        trials.length=0;
        stack.classList.remove('is-stable','animate-fall','animate-settle');
        stack.classList.add('has-fallen','is-settled');
        shadow.classList.remove('is-stable');
        shadow.classList.add('is-fallen');
        stageBadge.textContent='Torre anterior: caída observada';
        stageBadge.dataset.state='fallen';
        outcome.textContent='Estado inicial: la torre anterior se cayó al poner el último bloque. Elige una base para probar.';
        counter.textContent='Pruebas realizadas: 0';
        resetFeedback('Propuesta reiniciada. Elige una base y pulsa Probar torre.');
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
