(function (root) {
  'use strict';

  const isOrdinaryStructuredIn = item => {
    if (root.GliaxExecutiveFamilies?.isOrdinaryStructuredIn) {
      return root.GliaxExecutiveFamilies.isOrdinaryStructuredIn(item);
    }
    return Boolean(item && !item.inquiryEditorial && item.id !== 'IN15' && item.id !== 'IN193-01' &&
      Array.isArray(item.answerModel?.options) && item.answerModel.options.length >= 2);
  };

  const modes = {
    CP: {label: 'Cambio de plan', area: 'executive'},
    EC: {label: 'Encuentra la contradicción', area: 'attention'},
    IN: {label: '¿Qué dato falta?', area: 'executive',
      supports: (age, level) => candidates({family: 'IN', ageBand: age, level, seed: 'availability', includeEditorial: true})
        .some(entry => isOrdinaryStructuredIn(entry.item || entry))},
    AR: {label: 'Actúa con reglas', area: 'executive', supports: age => age !== 'early',
      grade: root.GliaxR192AR.gradeRuleAction},
    planning: {label: 'Planificación', area: 'executive',
      grade: root.GliaxR192Planning.gradePlanning},
    constraints: {label: 'Recursos y tiempo', area: 'executive', supports: age => age !== 'early',
      grade: root.GliaxR192Constraints.gradeConstraints},
    'goal-change': {label: 'Cambio de objetivo', area: 'executive',
      grade: root.GliaxR192GoalChange.gradeGoalChange},
    supervision: {label: 'Supervisión', area: 'executive',
      grade: root.GliaxR192Supervision.gradeSupervision}
  };
  const {ages, levels, candidates} = root.GliaxR192Diversity;
  const enabled = () => root.LH_CONFIG?.staging === true ||
    (['localhost', '127.0.0.1', '[::1]'].includes(root.location?.hostname) && root.LH_CONFIG?.r192Practice === true);

  function available(area, age, level) {
    return enabled() && ages.includes(age) && levels.includes(level)
      ? Object.entries(modes).filter(([, mode]) => mode.area === area && (!mode.supports || mode.supports(age, level)))
      : [];
  }

  function createSession(seed, context = {}) {
    const sessionSeed = seed ?? Array.from(root.crypto.getRandomValues(new Uint32Array(2))).join('-');
    const selector = root.GliaxR192Selector.createSelector(sessionSeed, {prioritizeStructuralDiversity: true});
    const turns = new Map();

    function next(family, area, ageBand, level, adaptiveWeight) {
      if (!available(area, ageBand, level).some(([key]) => key === family)) return null;
      const query = {family, ageBand, level};
      const slot = [family, ageBand, level].join(':');
      const turn = turns.get(slot) ?? 0;
      const seedForRound = root.GliaxR192Selector.presentationSeed(sessionSeed, query, turn);
      const rawPool = candidates({...query, seed: seedForRound, includeEditorial:true});
      const pool = family === 'IN' && context.allowLegacyOpenIn !== true
        ? rawPool.filter(entry => isOrdinaryStructuredIn(entry.item || entry))
        : rawPool;
      if (!pool.length) return null;
      const r195 = root.GliaxR195Antirepetition;
      const r195Active = r195?.enabled() === true && !context.sessionOnly;
      // Never silently fall back to the legacy selector when R19.5 is enabled
      // but the authenticated professional/profile context is unavailable.
      if (r195Active && (!context.api || !context.profileId || !context.userId)) {
        throw new Error('R19.5 requiere un profesional y un perfil autenticados.');
      }
      const selected = r195Active
        ? r195.choose({api:context.api,profileId:context.profileId,userId:context.userId,
            query,pool,seed:seedForRound})
        : selector.next(query, pool, adaptiveWeight);
      const finalize = selection => {
        if (!selection?.item) return null;
        turns.set(slot, turn + 1);
        selection.item.interactiveOnly = true;
        selection.item.singleCase = pool.length === 1;
        selection.item.caseCount = pool.length;
        return selection.item;
      };
      return typeof selected?.then === 'function' ? selected.then(finalize) : finalize(selected);
    }

    return {next};
  }

  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function button(label, action, className = 'secondary-btn') {
    const el = node('button', label, className);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  }

  function choices(area, label, options, multiple = false) {
    const group = node('fieldset', '', 'r192-choices');
    group.append(node('legend', label));
    const fields = options.map(({id, label}) => {
      const line = node('label', '', 'r192-choice');
      const field = node('input');
      field.type = multiple ? 'checkbox' : 'radio';
      line.append(field, node('span', label));
      group.append(line);
      return {field, id};
    });
    if (!multiple) fields.forEach(({field}) => {field.name = 'r192-' + label;});
    area.append(group);
    return () => {
      const selected = fields.filter(({field}) => field.checked).map(({id}) => id);
      return multiple ? selected : selected[0];
    };
  }

  function order(area, steps) {
    const ordered = [...steps];
    const list = node('ol', '', 'r192-order');
    function render(focus) {
      list.replaceChildren(...ordered.map((step, index) => {
        const row = node('li');
        const up = button('Subir', () => move(index, -1));
        const down = button('Bajar', () => move(index, 1));
        for (const control of [up, down]) control.setAttribute('aria-label', control.textContent + ' ' + step.label);
        up.disabled = index === 0;
        down.disabled = index === ordered.length - 1;
        row.append(node('span', step.label), up, down);
        return row;
      }));
      if (focus !== undefined) list.children[focus].querySelector('button:not(:disabled)')?.focus();
    }
    function move(index, direction) {
      const target = index + direction;
      [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
      render(target);
    }
    render();
    area.append(node('p', 'Usa Subir y Bajar para ordenar los pasos.'), list);
    return () => ordered.map(step => step.id);
  }

  function validSubmit(area, getResponse, finish) {
    const validation = node('p', '', 'r192-validation');
    validation.setAttribute('role', 'status');
    area.querySelectorAll('input').forEach(input => input.addEventListener('change', () => {validation.textContent = '';}));
    area.append(button('Comprobar', () => {
      const response = getResponse();
      if (response === undefined) {
        validation.textContent = 'Elige una opción antes de comprobar.';
        area.querySelector('input:not(:disabled)')?.focus();
        return;
      }
      validation.textContent = '';
      finish(response);
    }, 'primary-btn'), validation);
  }

  function renderPlan(item, {visual, area}, finish) {
    const {goal, options, steps} = item.presentation;
    if (goal) {
      const list = node('ul');
      list.append(...goal.map(condition => node('li', condition)));
      visual.append(list);
    }
    if (steps) return validSubmit(area, order(area, steps), finish);
    if (item.answerModel.mode === 'reasoned_decision') return renderReasoned(area, options, finish);
    return validSubmit(area, choices(area, 'Tu respuesta', options), finish);
  }

  function renderReasoned(area, options, finish) {
    const selected = choices(area, 'Tu decisión', options);
    const reasons = choices(area, '¿Qué condiciones respaldan tu decisión?', [
      {id: 'attendance-unconfirmed', label: 'Aún no se sabe quién asistirá'},
      {id: 'accept-availability-risk', label: 'Aceptamos que quizá se agoten las plazas'},
      {id: 'cancellation-worth-cost', label: 'Pagar más compensa si necesitamos cancelar'}
    ], true);
    validSubmit(area, () => selected() ? {choice: selected(), components: reasons()} : undefined, finish);
  }

  function renderExecutive(item, {visual, area, profile}, finish) {
    if (item.presentation.stimulus) {
      const context = node('div', '', 'r192-context');
      context.innerHTML = root.ActivityModel.interactiveStimulus(item.presentation.stimulus, {iconProfile: profile});
      if (context.querySelector('table')) {
        context.tabIndex = 0;
        context.setAttribute('role', 'region');
        context.setAttribute('aria-label', 'Material para resolver el ejercicio');
      }
      visual.append(context);
    }
    if (item.responseType === 'order') {
      return validSubmit(area, order(area, item.tokens.map(label => ({id: label, label}))), finish);
    }
    if (item.answerModel.mode === 'reasoned_decision') {
      return renderReasoned(area, item.answerModel.options, finish);
    }
    const multiple = item.responseType === 'multiple';
    const options = item.opts.map(label => ({id: label, label}));
    validSubmit(area, choices(area, multiple ? 'Marca los apartados' : 'Tu respuesta', options, multiple), finish);
  }

  function renderSources(item, {visual, area}, finish) {
    const data = item.presentation;
    const {rows, options, evidenceRequired} = data;
    if (item.logicEditorial) {
      visual.append(node('h4', data.context),node('p','Selecciona al menos un elemento. Disponibles: '+data.items.join(', ')+'.'));
      if (data.previous) visual.append(node('p','Selección anterior: '+data.previous));
    }
    if (data.visual) {
      const figure = node('figure', '', 'r192-quantity');
      figure.append(node('figcaption', data.visual.label));
      data.visual.groups.forEach((size, index) => {
        const group = node('span', '● '.repeat(size).trim());
        group.setAttribute('role', 'img');
        group.setAttribute('aria-label', 'Grupo ' + (index + 1) + ', ' + size + ' ' + data.visual.unit);
        figure.append(group);
      });
      visual.append(figure);
    }
    if (!evidenceRequired) {
      const list = node('ul');
      list.append(...rows.map(({text}) => node('li', text)));
      visual.append(list);
    }
    const selected = choices(area, 'Tu respuesta', options);
    const evidence = evidenceRequired
      ? choices(visual, 'Marca los datos que apoyan tu respuesta', rows.map(({id, text}) => ({id, label: text})), true)
      : () => [];
    validSubmit(area, () => selected() ? {choice: selected(), evidence: evidence()} : undefined, finish);
  }

  function renderEditorialPlan(item, {visual,area}, finish) {
    const {context,previous,observed,rules,steps}=item.presentation;
    visual.append(node('h4',context));
    if (previous) visual.append(node('p','Plan anterior: '+previous));
    if (observed) visual.append(node('p','Plan propuesto: '+observed));
    if (observed) {
      validSubmit(area,choices(area,'Condiciones que incumple',rules,true),finish);
      return;
    }
    const list=node('ul');
    for (const [index,rule] of rules.entries()) {
      const label=previous&&index===rules.length-1?'Condición nueva. '+rule.label:rule.label;
      list.append(node('li',label));
    }
    visual.append(list);
    validSubmit(area,order(area,steps),finish);
  }

  function renderEditorialInformation(item, {area, assist}, publish) {
    const label=node('label','Escribe el dato que falta');
    const input=node('textarea');
    input.id='r193-editorial-answer';
    input.rows=3;
    input.maxLength=500;
    label.htmlFor=input.id;
    let support;
    const hint=button('Necesito una pista',()=>{
      if (support) return;
      support='hint';
      assist?.('hint');
      hint.after(node('p',item.presentation.hint));
      hint.disabled=true;
    });
    area.append(label,input,hint,button('Comprobar',()=>{
      publish(root.GliaxR193Editorial.grade(item,input.value),support);
    },'primary-btn'));
  }

  function renderInformation(item, {area, assist}, publish) {
    const round = root.GliaxR192IN.startInformation(item);
    const structuredOptions = round.showOptions('');
    const wrapper = node('div', '', 'r192-structured-in');
    const hint = node('p', '', 'r192-structured-in-hint');
    hint.id = 'r192-structured-hint';
    hint.setAttribute('role', 'status');
    hint.hidden = true;
    let usedHint = false;
    const getSelected = choices(wrapper, 'Elige qué dato o respuesta permite decidir', structuredOptions);
    const hints = button('Necesito una pista', () => {
      hint.textContent = round.showHint('');
      usedHint = true;
      assist?.('hint');
      hint.hidden = false;
      hints.disabled = true;
      wrapper.querySelector('fieldset')?.setAttribute('aria-describedby', hint.id);
      wrapper.querySelector('input:not(:disabled)')?.focus();
    });
    const help = node('div', '', 'r192-help');
    help.append(hints);
    validSubmit(wrapper, getSelected, id => {
      const verdict = round.submitChoice(id);
      publish(verdict, usedHint ? 'hint' : undefined);
    });
    area.append(wrapper, help, hint);
  }

  const messages = {
    correct: 'Bien. Tu respuesta cumple las condiciones.',
    incorrect: 'Revisa la situación y las condiciones antes de volver a intentarlo.',
    partial: 'Has acertado en parte. Revisa qué datos apoyan tu respuesta.',
    uninterpretable: 'No hemos podido interpretar la respuesta. Puedes intentarlo de nuevo.',
    pending_review: 'Esta respuesta necesita revisión. Puedes completar o explicar mejor tu decisión.',
    no_response: 'Todavía falta tu respuesta.'
  };

  const retryGuidance = {
    CP: 'Comprueba si tu plan mantiene el objetivo y cumple todas las condiciones.',
    EC: 'Compara a qué se refiere cada fuente, en qué momento y qué afirma.',
    IN: 'Revisa qué dato necesitas para poder decidir.',
    AR: 'Repasa la regla y fíjate en cuándo cambia o cuándo se aplica una excepción.',
    planning: 'Comprueba qué necesita cada paso antes de empezar.',
    constraints: 'Comprueba cada límite por separado antes de decidir.',
    'goal-change': 'Comprueba qué tarea ayuda al objetivo que está vigente.',
    supervision: 'Compara cada requisito con lo que propone el plan.'
  };

  function renderRuleAction(item, {visual, area}, finish) {
    const {events} = item.presentation;
    const {rule} = item.answerModel;
    const graded = item.routingEditorial
      ? root.GliaxR193EditorialRouting.trials(item)
      : item.rulesEditorial
        ? root.GliaxR193EditorialRules.evaluate(item)
        : root.GliaxR192AR.evaluateRuleTrials(item).filter(trial => !trial.changeEvent)
          .map(trial => ({id: trial.id, expected: trial.expectedAction}));
    const expectedById = new Map(graded.map(trial =>
      [trial.id, trial.expected === 'W' ? 'wait' : trial.expected]));
    if (events.some(event => event.type === 'trial' && !expectedById.has(event.id))) {
      throw Error('AR rule evaluation missing trial');
    }
    const actions = [...new Set(Object.values(rule.maps).flatMap(map => Object.values(map)))].filter(action => action !== 'wait');
    const responses = Object.create(null);
    const card = node('div', '', 'r192-rule-card');
    const controls = node('div', '', 'r192-rule-controls');
    const guidance=node('p','Cada tarjeta tiene un tiempo de respuesta. Pulsa solo cuando corresponda; si debes esperar, no pulses.','r192-rule-guidance');
    visual.append(guidance,card);
    area.append(controls);
    let index = 0, clock = null, transition = null, countdownTimer = null, stopped = false, started=false;
    const durationMs = item.level === 1 ? 4500 : item.level === 2 ? 4000 : 3500;
    function clearClock(){
      if(clock!==null){clearTimeout(clock);clock=null;}
      if(transition!==null){clearTimeout(transition);transition=null;}
      if(countdownTimer!==null){clearInterval(countdownTimer);countdownTimer=null;}
    }
    function cancel(){stopped=true;clearClock();document.removeEventListener('keydown',onKey);}
    function advance() {
      if(stopped)return;
      clearClock();index++;
      if (index === events.length) {
        controls.replaceChildren();cancel();finish(responses);
      } else {
        card.replaceChildren(node('p','Próxima figura...'));
        controls.replaceChildren();
        transition=setTimeout(()=>render(true),500);
      }
    }
    function respond(action){
      if(stopped||!started||events[index]?.type!=='trial')return;
      started=false;responses[events[index].id]=action;advance();
    }
    function onKey(event){
      if(!started||event.repeat||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.isComposing)return;
      if(event.target?.closest?.('button,input,select,textarea,a,[contenteditable],[role="button"]'))return;
      const code=event.code==='Space'&&actions.includes('act')?'act':
        ['KeyA','KeyB'].includes(event.code)&&actions.includes(event.code.slice(-1))?event.code.slice(-1):null;
      if(code){event.preventDefault();respond(code);}
    }
    document.addEventListener('keydown',onKey);
    function render(focus) {
      if(stopped)return;
      clearClock();started=false;
      const event = events[index];
      const signal = event.type === 'signal';
      card.dataset.event = signal ? 'signal' : 'trial';
      const label = node('p', event.label, 'r192-rule-label');
      label.tabIndex = -1;
      card.replaceChildren();controls.replaceChildren();
      if (signal) {
        card.append(node('strong', 'Señal de cambio'), label);
        controls.append(button('Continuar', advance, 'primary-btn'));
      } else {
        const {form, color, name, border, star, letter} = event.stimulus;
        if (form) {
          const glyph = node('span', ({círculo: '●', cuadrado: '■', triángulo: '▲'})[form], 'r192-rule-glyph');
          glyph.setAttribute('aria-hidden', 'true');
          if (color) glyph.dataset.color = color;
          if (border) glyph.classList.add('r192-rule-border');
          if (letter) glyph.append(node('span', letter, 'r192-rule-letter'));
          card.append(glyph);
        } else if (name) {
          const picture = node('span', '', 'r192-rule-picture');
          picture.setAttribute('aria-hidden', 'true');
          picture.innerHTML = root.ActivityModel.visualLabel(name);
          if (star) picture.append(node('span', '★'));
          card.append(picture);
        }
        card.append(label);
        // Render the exact same response-window indicator on every trial (Go and No-Go)
        // so temporal presentation never reveals or anticipates the expected answer.
        const timing=node('div',undefined,'r194-response-timer');
        const fill=node('span',undefined,'r194-response-timer-fill');
        fill.style.animationDuration=durationMs+'ms';
        timing.append(fill);
        if (item.level === 1) {
          let seconds=Math.ceil(durationMs/1000);
          const remaining=node('span',seconds+' s','r194-response-timer-count');
          remaining.setAttribute('aria-label','Tiempo de respuesta restante');
          // Keep the numeric countdown outside the clipped progress-bar track.
          card.append(timing,remaining);
          countdownTimer=setInterval(()=>{
            seconds=Math.max(0,seconds-1);
            remaining.textContent=seconds+' s';
          },1000);
        } else {
          card.append(timing);
        }
        for(const action of actions)controls.append(button(action==='act'?'Responder':action,()=>respond(action),'primary-btn'));
        started=true;
        clock=setTimeout(()=>respond('wait'),durationMs);
      }
      if (focus) label.focus();
    }
    function visibility(){if(document.hidden&&!stopped){
      cancel();card.replaceChildren(node('p','Actividad interrumpida. Este intento no se registra.'));
      controls.replaceChildren(button('Reiniciar sin registrar',()=>{
        index=0;started=false;stopped=false;for(const key of Object.keys(responses))delete responses[key];
        document.addEventListener('keydown',onKey);render(false);
      },'primary-btn'));
    }}
    document.addEventListener('visibilitychange',visibility);
    const originalCancel=cancel;
    // The returned cleanup removes both event listeners on unmount.
    render(false);
    return ()=>{originalCancel();document.removeEventListener('visibilitychange',visibility);};
  }

  function mount(item, ui) {
    const {area, visual, prompt, feedback, next, retry} = ui;
    const section = area.closest('#exercise');
    const rawTitle = item.presentation.prompt ?? item.presentation.q;
    const title = item.family === 'IN' && isOrdinaryStructuredIn(item)
      ? String(rawTitle || '').replace(/\s+Explica tu respuesta\.?\s*$/i, '').trim()
      : rawTitle;
    prompt.textContent = title;
    prompt.tabIndex = -1;
    area.classList.add('r192-response');
    section?.classList.add('r192-active');
    area.dataset.case = item.id;
    area.dataset.age = item.ageBand;
    area.dataset.level = String(item.level);
    feedback.setAttribute('role', 'status');
    feedback.className = 'feedback';
    const proNote = section?.querySelector('#r192ProfessionalNote');
    const noteParts = [
      ui.observe ? 'Práctica registrada al continuar.' : 'Práctica en memoria (sin guardado automático).'
    ];
    if (item.singleCase) noteParts.push('Un único caso disponible en este nivel.');
    else if (item.caseCount===2) noteParts.push('Dos casos disponibles en este nivel.');
    if (proNote) {
      proNote.textContent = noteParts.join(' ');
      proNote.classList.remove('hidden');
    }
    const repeat = button('Repetir', retry);
    repeat.hidden = true;
    const started = performance.now();
    let interrupted = document.hidden;
    function visibilityChanged() { interrupted = true; }
    if (ui.observe) document.addEventListener('visibilitychange', visibilityChanged);
    const initialStatus = {sufficient:'correct', insufficient:'incorrect', partial:'partial',
      uninterpretable:'uninterpretable', no_response:'no_response'};
    function publish(result, support, initial) {
      const time = !interrupted && !['AR','IN'].includes(item.family) ? Math.round(performance.now()-started) : null;
      ui.observe?.(result.status, support, time, initialStatus[initial]);
      const help = {spontaneous: 'Respuesta espontánea.', hint: 'Respuesta con pista.', options: 'Respuesta con alternativas.'};
      const score = item.family === 'AR' && result.metrics
        ? result.metrics.correct + ' de ' + result.metrics.scored + ' estímulos correctos.'
        : '';
      const editorialFeedback = result.feedback ?? (item.editorial && result.status === 'correct' ? item.presentation.feedback : null);
      const advice = editorialFeedback ?? (result.status === 'incorrect' ? retryGuidance[item.family] :
        result.status === 'partial' && item.family === 'IN' ? 'Tu respuesta aporta una parte. ¿Qué falta para poder decidir?' :
        messages[result.status]);
      feedback.textContent = [advice, help[support], score].filter(Boolean).join(' ');
      feedback.className = 'feedback ' + ({correct: 'ok', incorrect: 'bad'}[result.status] ?? 'practice');
      feedback.dataset.status = result.status;
      if (result.status === 'no_response') return;
      next.textContent = 'Siguiente →';
      next.setAttribute('aria-describedby', feedback.id);
      next.classList.remove('hidden');
      repeat.hidden = false;
      if (item.family === 'IN' && result.status !== 'correct') return;
      [...area.querySelectorAll('button, input, textarea'), ...visual.querySelectorAll('input')].forEach(control => {control.disabled = true;});
      repeat.disabled = false;
      next.focus();
    }
    let stopRuleAction = null;
    const grade = item.editorial ? root.GliaxR193Editorial.grade : modes[item.family].grade ?? root.GliaxR192Bank.gradeCase;
    const finish = response => publish(grade(item, response));
    if (item.planEditorial) renderEditorialPlan(item,ui,finish);
    else if (item.editorial && item.family==='IN') renderEditorialInformation(item,ui,publish);
    else if (item.editorial && item.family!=='AR') renderSources(item,ui,finish);
    else if (item.family === 'CP') renderPlan(item, ui, finish);
    else if (item.family === 'EC') renderSources(item, ui, finish);
    else if (item.family === 'IN') renderInformation(item, ui, publish);
    else if (item.family === 'AR') stopRuleAction = renderRuleAction(item, ui, finish);
    else renderExecutive(item, ui, finish);
    area.append(repeat);
    prompt.focus();
    const stopR195 = root.GliaxR195Antirepetition?.observeVisible(item, root.LearningAPI, prompt, error => {
      const warning = node('p', 'No se ha podido confirmar el registro de este ejercicio. Antes de continuar, comprueba la conexión.', 'muted r192-note');
      warning.setAttribute('role','alert');
      visual.append(warning);
      console.warn('R19.5 exposure not confirmed', error?.message);
    }) ?? (()=>{});
    return () => {
      stopR195();
      stopRuleAction?.();
      if (ui.observe) document.removeEventListener('visibilitychange', visibilityChanged);
      area.replaceChildren();
      visual.replaceChildren();
      feedback.textContent = '';
      feedback.removeAttribute('role');
      prompt.removeAttribute('tabindex');
      next.removeAttribute('aria-describedby');
      delete feedback.dataset.status;
      delete area.dataset.case;
      delete area.dataset.age;
      delete area.dataset.level;
      area.classList.remove('r192-response');
      section?.classList.remove('r192-active');
      if (proNote) {
        proNote.textContent = '';
        proNote.classList.add('hidden');
      }
      next.classList.add('hidden');
    };
  }

  root.GliaxR192Practice = {available, createSession, mount, isOrdinaryStructuredIn};
})(globalThis);
