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
    fixed_obstacle_collision:'Alguna silla nueva coincide con un mueble fijo. Prueba en un espacio libre.',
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

  // Crisp inline SVG glyphs for ObjectBoard (coherently styled with GLIAX, no inadvertent clues).
  const OBJECT_SVGS={
    door:'<svg class="r195-obj-icon r195-obj-door" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 12h1.5M5 21h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 18v-4m0 0-2 2m2-2 2 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fixed:'<svg class="r195-obj-icon r195-obj-fixed" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v6H7V5Z" fill="currentColor" opacity=".28"/><path d="M7 11V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v6M5 11h14v4H5v-4Zm2 4v5m10-5v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    furniture:'<svg class="r195-obj-icon r195-obj-furniture" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="6" width="16" height="12" rx="2" fill="currentColor" opacity=".2"/><rect x="4" y="6" width="16" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 11h16M10 11v7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    newChair:'<svg class="r195-obj-icon r195-obj-new" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v6H7V5Z" fill="currentColor" opacity=".32"/><path d="M7 11V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v6M5 11h14v4H5v-4Zm2 4v5m10-5v5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>'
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
    list.setAttribute('aria-label','Leyenda del plano');
    const entries=[
      ['fixed',OBJECT_SVGS.fixed,'Silla ya colocada'],
      ['new',OBJECT_SVGS.newChair,'Silla nueva'],
      ['door',OBJECT_SVGS.door,'Pasillo de la puerta'],
      ['furniture',OBJECT_SVGS.furniture,'Mueble']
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

  function mount({host,definition,embedded=false,routeTheme=null,onSubmit=()=>{},onEvent=()=>{}}){
    if(!(host instanceof Element))throw new TypeError('Host must be a DOM element');
    // Fail-closed: pilots are draft preview only, never automatic exercise selection.
    if(!definition||definition.validationStatus!=='draft'||definition.visualPreviewOnly!==true)
      throw Error('R19.5 visual pilot requires explicit draft preview');
    Model.evaluate(definition,null);
    host.replaceChildren();
    host.classList.add('gliax-r195-visual');
    host.classList.toggle('gliax-r195-embedded',Boolean(embedded));
    host.dataset.visualCase=definition.caseId;
    host.dataset.visualComponent=definition.componentType;
    if(definition.componentType==='RouteBoard'){
      host.dataset.routeTheme=routeTheme||Model.themeForAge(definition.ageBand);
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
      const info=element('p','La línea discontinua muestra el camino anterior, ahora bloqueado. Toca casillas vecinas para trazar otro camino.','gliax-r195-hint');
      const pathText=element('p','','gliax-r195-path');
      pathText.setAttribute('aria-live','polite');
      aside.append(info,pathText);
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
        pathText.textContent='Ruta actual: '+path.map(x=>x===d.start?'Salida':x===d.goal?'Meta':`fila ${Math.floor(x/d.cols)+1}, columna ${x%d.cols+1}`).join(' → ');
      };

      const undo=button('Retroceder un paso',()=>{if(path.length>1){path.pop();resetFeedback();paint();}},'gliax-r195-secondary');
      const check=button('Comprobar ruta',()=>submit({path:path.slice()}));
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
      const grid=element('div',null,'gliax-r195-grid gliax-r195-room');
      grid.style.setProperty('--gliax-cols',d.cols);
      grid.setAttribute('role','group');
      grid.setAttribute('aria-label','Plano de la sala: cinco filas y cinco columnas');
      stage.append(grid);
      const info=element('p','Toca o selecciona con el teclado cualquier casilla para colocar o retirar una silla nueva. Después pulsa Comprobar colocación.','gliax-r195-hint');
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
            ({door:'pasillo de la puerta',fixed:'silla ya colocada',furniture:'mueble',space:'espacio libre'}[type])+
            (isNew?', con silla nueva propuesta':'');
          // Do not disable or highlight invalid candidates: feedback only on explicit Check.
          const b=button('',()=>{
            if(destroyed)return;
            if(added.has(i))added.delete(i);
            else added.add(i);
            resetFeedback();paint();grid.querySelector(`[data-cell="${i}"]`)?.focus();
          },'gliax-r195-cell');
          const baseGlyph=type==='space'?'':OBJECT_SVGS[type];
          const newBadge=isNew?`<span class="r195-new-chair-badge" aria-hidden="true">${OBJECT_SVGS.newChair}</span>`:'';
          b.innerHTML=`<span class="r195-cell-base" aria-hidden="true">${baseGlyph}</span>${newBadge}`;
          b.dataset.cell=String(i);
          b.dataset.kind=type;
          b.dataset.selected=String(isNew);
          b.setAttribute('aria-label',label);
          b.setAttribute('aria-pressed',String(isNew));
          grid.append(b);
        }
        count.textContent='Sillas nuevas propuestas: '+added.size+' de '+d.addCount+'.';
      };

      const check=button('Comprobar colocación',()=>submit({added:[...added],fixed:[...d.fixed]}));
      const clear=button('Quitar sillas nuevas',()=>{added.clear();resetFeedback();paint();},'gliax-r195-secondary');
      controls.append(check,clear);
      const panel=element('div',null,'r195-side-panel');
      aside.before(panel);
      panel.append(feedback,controls,aside);
      paint();

    }else if(definition.componentType==='TryAndRevise'){
      const d=definition;
      const stack=element('div',null,'gliax-r195-tower has-fallen');
      const ground=element('div',null,'gliax-r195-ground');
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
      stage.append(stageBadge,stack,ground);

      let chosen=null;
      const trials=[];
      const info=element('p','Observa la construcción anterior. Elige una base, pulsa Probar torre y comprueba si aguanta.','gliax-r195-hint');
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
          const b=button(v.label,()=>{
            chosen=v.id;
            stack.classList.remove('has-fallen','is-stable');
            stageBadge.textContent='Base seleccionada: '+v.label+' · pendiente de prueba';
            stageBadge.dataset.state='ready';
            outcome.textContent='Pulsa Probar torre para ver si la construcción se sostiene.';
            resetFeedback('Base actualizada. Pulsa Probar torre para comprobar su estabilidad.');
            paint();
            palette.querySelector(`[data-base-id="${v.id}"]`)?.focus();
          },'gliax-r195-base-option');
          b.dataset.baseId=v.id;
          b.setAttribute('aria-pressed',String(chosen===v.id));
          palette.append(b);
        });
        const selectedObj=d.bases.find(b=>b.id===chosen)||initialBase;
        base.style.width=selectedObj.width+'px';
      };

      const test=button('Probar torre',()=>{
        if(!chosen){
          say('Elige primero una de las bases disponibles antes de probar la torre.','incomplete');
          palette.querySelector('button')?.focus();
          return;
        }
        const trial=Model.simulateTower(d,chosen);
        trials.push({baseId:chosen,stable:trial.stable});
        stack.classList.toggle('has-fallen',!trial.stable);
        stack.classList.toggle('is-stable',trial.stable);
        stageBadge.textContent=trial.stable?'Resultado de prueba: torre estable':'Resultado de prueba: la torre se cae';
        stageBadge.dataset.state=trial.stable?'stable':'fallen';
        outcome.textContent=trial.stable
          ?'La torre se mantiene en pie. Pulsa Comprobar revisión para confirmar o prueba otra base.'
          :'La torre se cae. Observa el resultado y prueba otra base.';
        counter.textContent='Pruebas realizadas: '+trials.length;
        resetFeedback(trial.stable
          ?'La prueba muestra que la torre se sostiene. Pulsa Comprobar revisión para confirmar.'
          :'La prueba muestra que la torre se cae. Puedes elegir otra base y volver a probar.');
        event('test_run',{stable:trial.stable});
      });

      const check=button('Comprobar revisión',()=>submit({selectedBaseId:chosen,trials:trials.slice()}));
      const reset=button('Empezar de nuevo',()=>{
        chosen=null;
        trials.length=0;
        stack.classList.add('has-fallen');
        stack.classList.remove('is-stable');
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
