/* GLIAX V2 professional workspace. Presentation only; no cognitive or billing logic. */
(function(root){
  'use strict';
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const palettes=[
    {bg:'#FFE7B0',shirt:'#176E82',hair:'#483425',skin:'#F2C18D'},
    {bg:'#D9EFFE',shirt:'#E65A86',hair:'#7B4B2D',skin:'#F1C59F'},
    {bg:'#F4DFFC',shirt:'#436CB3',hair:'#2F344C',skin:'#D5A27E'},
    {bg:'#D9F3E9',shirt:'#7058A8',hair:'#5A3726',skin:'#E9B690'},
    {bg:'#FFEBDE',shirt:'#35877B',hair:'#2D303A',skin:'#9F684D'},
    {bg:'#E6EAFE',shirt:'#E2A535',hair:'#413C36',skin:'#F1CCAD'}
  ];
  function hash(value){let n=2166136261;for(const c of String(value)){n=Math.imul(n^c.charCodeAt(0),16777619);}return n>>>0;}
  function avatar(profile,ageBand){
    const younger=ageBand==='early'||ageBand==='junior';
    if(!younger){
      const label=String(profile.name||'P').replace(/[^A-Z0-9]/gi,'').slice(-2).toUpperCase()||'P';
      return '<span class="v2-avatar v2-avatar-abstract" aria-hidden="true">'+esc(label)+'</span>';
    }
    const p=palettes[hash(profile.id)%palettes.length];
    // Generic, non-photographic illustration; neither identifies nor infers traits of a learner.
    return `<span class="v2-avatar v2-avatar-young" aria-hidden="true">
      <svg viewBox="0 0 64 64" role="presentation" focusable="false">
        <circle cx="32" cy="32" r="31" fill="${p.bg}"/>
        <path d="M12 61c1-15 9-22 20-22s20 7 20 22" fill="${p.shirt}"/>
        <path d="${hash(profile.id)%2===0?'M16 30c-4-16 6-25 16-25 12 0 20 9 16 25l-5-7-21 2z':'M17 31c-2-17 8-24 17-24 12 0 18 10 14 24l-5-8-20 1z'}" fill="${p.hair}"/>
        <ellipse cx="32" cy="30" rx="14" ry="17" fill="${p.skin}"/>
        <path d="${hash(profile.id)%2===0?'M18 25c1-13 22-20 30-2-9-5-19 2-30 2':'M18 23c8-17 23-14 29-1-7-4-16-2-29 1'}" fill="${p.hair}"/>
        <circle cx="27" cy="30" r="1.5" fill="#19243a"/><circle cx="38" cy="30" r="1.5" fill="#19243a"/>
        <path d="M28 37q4 4 9 0" fill="none" stroke="#985B50" stroke-width="1.6" stroke-linecap="round"/>
      </svg></span>`;
  }
  function ageBand(profile){return profile?.progress?.ageRoute||profile?.age_band||'primary';}
  function ageLabel(profile){
    return ({early:'6–7 años',junior:'8–10 años',primary:'10–12 años',middle:'13–15 años',teen:'16–18 años'})[ageBand(profile)]||'Grupo sin indicar';
  }
  const glyphs={
    play:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
    add:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-5 3-7 7-7m8 1v7m-3-3h7"/>',
    session:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 5h6"/>',
    worksheet:'<path d="M6 3h9l4 4v14H6zM15 3v5h4M9 12h7m-7 4h7"/>',
    attention:'<circle cx="12" cy="12" r="7"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/><circle cx="12" cy="12" r="2"/>',
    executive:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z"/><path d="m14 17 2 2 4-5"/>',
    language:'<path d="M4 5h7v14H4zM13 5h7v14h-7zM11 7q1-2 2 0"/>',
    memory:'<path d="M8 5a4 4 0 0 0-5 4v5a4 4 0 0 0 5 5m8-14a4 4 0 0 1 5 4v5a4 4 0 0 1-5 5"/><path d="M8 5v14m8-14v14M8 10h8m-8 4h8"/>',
    math:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 9h6m-3-3v6m4 5h5"/>',
    other:'<path d="m12 2 10 5v10l-10 5L2 17V7zM2 7l10 5 10-5m-10 5v10"/>'
  };
  function icon(key){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(glyphs[key]||glyphs.other)+'</svg>';}
  function areaKey(id){if(id==='attention')return 'attention';if(id==='executive')return 'executive';if(/memory/i.test(id))return 'memory';if(/math|division|geometry/i.test(id))return 'math';if(/language|reading|literacy|english/i.test(id))return 'language';return 'other';}
  function timeLabel(raw){
    const d=new Date(raw);if(!Number.isFinite(d.getTime()))return '';
    try{return new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(d);}
    catch{return '';}
  }
  function recentList(state,areaTitle,independent){
    if(independent)return '<p class="v2-empty">Sesión independiente: las actividades no se guardan.</p>';
    if(state?.status==='loading')return '<p class="v2-empty" role="status">Consultando actividad guardada…</p>';
    if(state?.status==='error')return '<p class="v2-empty" role="status">No se pudo consultar la actividad guardada. Vuelve a Inicio para reintentar.</p>';
    if(!state||!Array.isArray(state.items)||!state.items.length)return '<p class="v2-empty">Aún no hay resultados guardados en este perfil.</p>';
    return '<ol class="v2-recent-list">'+state.items.slice(0,3).map(row=>{
      const area=areaTitle(row.subject);
      return '<li><span class="v2-recent-icon">'+icon(areaKey(row.subject))+'</span><span class="v2-recent-copy"><strong>'+esc(area)+'</strong><span>Nivel '+esc(row.level||1)+'</span></span><time>'+esc(timeLabel(row.ts))+'</time></li>';
    }).join('')+'</ol>';
  }
  function render(options){
    const {container,profile,profiles,areas,actions,recent,independent}=options;
    if(!container||!profile||!Array.isArray(profiles)||!actions)return false;
    const age=ageBand(profile);
    const chosen=profiles.some(p=>p.id===profile.id)&&!profiles.slice(0,3).some(p=>p.id===profile.id)
      ? [profile,...profiles.filter(p=>p.id!==profile.id)].slice(0,3) : profiles.slice(0,3);
    const areasShown=areas.slice(0,5);
    const name=esc(profile.name||'Perfil');
    container.innerHTML=`
      <div class="v2-dashboard" data-recent-status="${independent?'independent':recent?.status||'loading'}" aria-label="Panel profesional GLIAX">
        <header class="v2-heading"><div><p class="v2-overline">Espacio profesional</p><h3>Tu espacio de trabajo</h3><p>Prepara actividades y consulta el seguimiento del perfil seleccionado.</p></div>
          <div class="v2-active-profile"><span>Perfil activo</span><strong>${name}</strong><small>${esc(ageLabel(profile))}</small></div>
        </header>
        <div class="v2-workspace-grid">
          <div class="v2-primary-column">
            <section class="v2-actions" aria-label="Acciones rápidas">
              <button type="button" class="v2-cta" data-v2-action="train"><span class="v2-cta-icon">${icon('play')}</span><span>Iniciar entrenamiento</span></button>
              <button type="button" class="v2-action" data-v2-action="new-profile"><span class="v2-action-icon">${icon('add')}</span>Crear perfil</button>
              <button type="button" class="v2-action" data-v2-action="session"><span class="v2-action-icon">${icon('session')}</span>Preparar sesión</button>
              <button type="button" class="v2-action" data-v2-action="worksheets"><span class="v2-action-icon">${icon('worksheet')}</span>Generar ficha</button>
            </section>
            <section class="v2-section v2-profile-section" aria-labelledby="v2ProfilesHeading">
              <div class="v2-section-heading"><h4 id="v2ProfilesHeading">Mis perfiles <span>(${profiles.length})</span></h4><button type="button" class="v2-text-link" data-v2-action="all-profiles">Ver todos <span aria-hidden="true">→</span></button></div>
              <div class="v2-profiles">${chosen.map(p=>`<button type="button" class="v2-profile ${p.id===profile.id?'is-active':''}" data-v2-profile="${esc(p.id)}" ${p.id===profile.id?'aria-current="true"':''} aria-label="Seleccionar perfil ${esc(p.name)}">
                ${avatar(p,ageBand(p))}<strong>${esc(p.name)}</strong><small>${esc(ageLabel(p))}</small></button>`).join('')}
                ${profiles.length>3?'<button type="button" class="v2-profile v2-profile-more" data-v2-action="all-profiles"><span aria-hidden="true">•••</span><strong>Otros perfiles</strong></button>':''}
              </div>
            </section>
            <section class="v2-section v2-areas-section" aria-labelledby="v2AreasHeading">
              <div class="v2-section-heading"><h4 id="v2AreasHeading">Áreas de entrenamiento</h4><button type="button" class="v2-text-link" data-v2-action="train">Ver todas <span aria-hidden="true">→</span></button></div>
              <div class="v2-area-list">${areasShown.map(a=>`<button type="button" class="v2-area v2-area-${areaKey(a.id)}" data-v2-area="${esc(a.id)}"><span class="v2-area-glyph">${icon(areaKey(a.id))}</span><span>${esc(a.label)}</span></button>`).join('')}</div>
            </section>
          </div>
          <div class="v2-secondary-column">
            <section class="v2-panel v2-activity" aria-labelledby="v2RecentHeading">
              <div class="v2-section-heading"><h4 id="v2RecentHeading">Actividad reciente</h4><button type="button" class="v2-text-link" data-v2-action="progress">Consultar progreso <span aria-hidden="true">→</span></button></div>
              ${recentList(recent,actions.areaTitle,independent)}
            </section>
            <section class="v2-panel v2-session" aria-labelledby="v2SessionHeading"><h4 id="v2SessionHeading">Preparar una sesión</h4>
              <p>Selecciona las áreas y el número de actividades para trabajar con este perfil.</p>
              <button type="button" class="v2-session-button" data-v2-action="session">Configurar sesión <span aria-hidden="true">→</span></button>
            </section>
          </div>
        </div>
        <div class="v2-footer-band">
          <button type="button" class="v2-footer-tile" data-v2-action="progress"><span class="v2-footer-symbol">${icon('executive')}</span><span><strong>Progreso del perfil</strong><small>Consultar actividad y resultados registrados</small></span><span aria-hidden="true">→</span></button>
          <button type="button" class="v2-footer-tile" data-v2-action="worksheets"><span class="v2-footer-symbol">${icon('language')}</span><span><strong>Fichas imprimibles</strong><small>Preparar materiales para las sesiones</small></span><span aria-hidden="true">→</span></button>
        </div>
      </div>`;
    container.querySelectorAll('[data-v2-action]').forEach(button=>button.addEventListener('click',()=>actions.action(button.dataset.v2Action)));
    container.querySelectorAll('[data-v2-profile]').forEach(button=>button.addEventListener('click',()=>actions.selectProfile(button.dataset.v2Profile)));
    container.querySelectorAll('[data-v2-area]').forEach(button=>button.addEventListener('click',()=>actions.openArea(button.dataset.v2Area)));
    return true;
  }
  root.GliaxV2Panel=Object.freeze({render,ageBand,ageLabel,avatar});
  if(typeof module!=='undefined')module.exports={render,ageBand,ageLabel,avatar};
})(typeof window==='undefined'?globalThis:window);
