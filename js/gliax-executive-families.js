(function (root) {
  'use strict';

  /**
   * GLIAX MVP-RD01 (P2) — Five operational navigation families for Executive Functions.
   * These are operational navigation categories (not a strict neuropsychological taxonomy).
   * Every activity keeps one primary family, preserves secondary cognitive mechanisms
   * in metadata, and preserves all historical identifiers without deleting exercises.
   */
  const FAMILIES = [
    {
      id: 'organize',
      title: 'Organiza y planifica',
      shortTitle: 'Organiza',
      summary: 'Ordena pasos, gestiona tiempo o recursos y planifica recorridos antes de actuar.',
      accent: 'emerald',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/></svg>',
      secondaryMechanisms: ['sequencing', 'workingMemory', 'constraintManagement', 'visuospatialPlanning']
    },
    {
      id: 'rules',
      title: 'Descubre y cambia la regla',
      shortTitle: 'Reglas',
      summary: 'Identifica qué norma manda, frena impulsos y adapta tu respuesta cuando cambia el criterio.',
      accent: 'indigo',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>',
      secondaryMechanisms: ['inductiveReasoning', 'inhibition', 'ruleSwitching', 'attentionControl']
    },
    {
      id: 'investigate',
      title: 'Investiga y deduce',
      shortTitle: 'Investiga',
      summary: 'Descarta pistas, detecta qué dato falta y resuelve problemas con información real.',
      accent: 'amber',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M11 8v6M8 11h6"/></svg>',
      secondaryMechanisms: ['deductiveReasoning', 'relevanceSelection', 'hypothesisTesting', 'evidenceEvaluation']
    },
    {
      id: 'adapt',
      title: 'Adáptate al cambio',
      shortTitle: 'Cambio',
      summary: 'Reorganiza tu plan ante imprevistos y ajusta tus decisiones cuando cambia el objetivo.',
      accent: 'coral',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M8 16H3v5"/></svg>',
      secondaryMechanisms: ['cognitiveFlexibility', 'planUpdating', 'prioritization', 'errorRecovery']
    },
    {
      id: 'review',
      title: 'Comprueba y mejora',
      shortTitle: 'Comprueba',
      summary: 'Revisa planes paso a paso, detecta errores y elige cómo mejorar una estrategia.',
      accent: 'sky',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
      secondaryMechanisms: ['monitoring', 'errorDetection', 'strategyEvaluation', 'verification']
    }
  ];

  const FAMILY_BY_ID = Object.freeze(Object.fromEntries(FAMILIES.map(f => [f.id, f])));

  /**
   * Authoritative modality -> primary operational family registry for Executive Functions.
   * Keys correspond directly to existing engine hooks without altering historical IDs.
   */
  const ACTIVITIES = [
    // 1. Organiza y planifica
    {
      key: 'r192:planning',
      family: 'organize',
      label: 'Planificación',
      hint: 'Ordena pasos respetando requisitos y dependencias.',
      engine: 'r192',
      primaryConstruct: 'planning',
      secondaryMechanisms: ['sequencing', 'workingMemory'],
      structured: true
    },
    {
      key: 'executed:plan',
      family: 'organize',
      label: 'Planificación',
      hint: 'Ordena acciones paso a paso para completar un plan.',
      engine: 'executed',
      primaryConstruct: 'planning',
      secondaryMechanisms: ['sequencing', 'workingMemory'],
      structured: true
    },
    {
      key: 'r192:constraints',
      family: 'organize',
      label: 'Recursos y tiempo',
      hint: 'Combina límites de tiempo, presupuesto o materiales.',
      engine: 'r192',
      primaryConstruct: 'constraintManagement',
      secondaryMechanisms: ['planning', 'workingMemory'],
      structured: true
    },
    {
      key: 'visual:RouteBoard',
      family: 'organize',
      label: 'Tablero de rutas (borrador)',
      hint: 'Planifica recorridos evitando obstáculos.',
      engine: 'visual-draft',
      primaryConstruct: 'visuospatialPlanning',
      secondaryMechanisms: ['workingMemory', 'cognitiveFlexibility'],
      structured: true,
      draftOnly: true
    },
    {
      key: 'visual:ObjectBoard',
      family: 'organize',
      label: 'Organiza el espacio (borrador)',
      hint: 'Coloca elementos respetando condiciones espaciales.',
      engine: 'visual-draft',
      primaryConstruct: 'spatialOrganization',
      secondaryMechanisms: ['constraintManagement', 'planning'],
      structured: true,
      draftOnly: true
    },

    // 2. Descubre y cambia la regla
    {
      key: 'cognitive:rules',
      family: 'rules',
      label: 'Adivina la regla',
      hint: 'Descubre qué criterio organiza los ejemplos y aplícalo.',
      engine: 'cognitive',
      primaryConstruct: 'inductiveReasoning',
      secondaryMechanisms: ['hypothesisTesting', 'workingMemory'],
      structured: true
    },
    {
      key: 'r192:AR',
      family: 'rules',
      label: 'Actúa con reglas',
      hint: 'Responde según la norma activa y cambia cuando aparezca una señal.',
      engine: 'r192',
      primaryConstruct: 'ruleSwitching',
      secondaryMechanisms: ['inhibition', 'attentionControl'],
      structured: true
    },
    {
      key: 'interaction:mira',
      family: 'rules',
      label: 'Mira y actúa',
      hint: 'Controla tu respuesta ante señales visuales de acción y pausa.',
      engine: 'interaction',
      primaryConstruct: 'inhibition',
      secondaryMechanisms: ['attentionControl', 'ruleMaintenance'],
      structured: true
    },
    {
      key: 'interaction:movement',
      family: 'rules',
      label: 'Movimiento y pausa',
      hint: 'Actúa o haz pausa siguiendo las señales visuales.',
      engine: 'interaction',
      primaryConstruct: 'inhibition',
      secondaryMechanisms: ['attentionControl', 'motorControl'],
      structured: true
    },
    {
      key: 'interaction:symbols',
      family: 'rules',
      label: 'Actúa con reglas',
      hint: 'Aplica reglas visuales cambiando de criterio.',
      engine: 'interaction',
      primaryConstruct: 'ruleSwitching',
      secondaryMechanisms: ['inhibition', 'attentionControl'],
      structured: true
    },
    {
      key: 'interaction:auditory',
      family: 'rules',
      label: 'Escucha y actúa',
      hint: 'Sigue señales sonoras para responder o frenar a tiempo.',
      engine: 'interaction',
      primaryConstruct: 'auditoryInhibition',
      secondaryMechanisms: ['attentionControl', 'ruleMaintenance'],
      structured: true
    },

    // 3. Investiga y deduce
    {
      key: 'cognitive:deduction',
      family: 'investigate',
      label: 'Descubre quién',
      hint: 'Descarta opciones con pistas hasta encontrar la correcta.',
      engine: 'cognitive',
      primaryConstruct: 'deductiveReasoning',
      secondaryMechanisms: ['selectiveAttention', 'hypothesisUpdating'],
      structured: true
    },
    {
      key: 'cognitive:information',
      family: 'investigate',
      label: '¿Qué necesitas saber?',
      hint: 'Selecciona las tarjetas con los datos necesarios para decidir.',
      engine: 'cognitive',
      primaryConstruct: 'relevanceSelection',
      secondaryMechanisms: ['decisionMaking', 'inhibition'],
      structured: true
    },
    {
      key: 'r192:IN',
      family: 'investigate',
      label: '¿Qué dato falta?',
      hint: 'Elige la información que falta para poder tomar una decisión.',
      engine: 'r192',
      primaryConstruct: 'informationSufficiency',
      secondaryMechanisms: ['deductiveReasoning', 'relevanceSelection'],
      structured: true
    },
    {
      key: 'documents:true',
      family: 'investigate',
      label: 'Resuelve con documentos',
      hint: 'Consulta horarios, carteles o notas reales para resolver el reto.',
      engine: 'documents',
      primaryConstruct: 'evidenceEvaluation',
      secondaryMechanisms: ['readingComprehension', 'planning'],
      structured: true
    },

    // 4. Adáptate al cambio
    {
      key: 'r192:CP',
      family: 'adapt',
      label: 'Cambio de plan',
      hint: 'Reorganiza los pasos cuando surge un imprevisto.',
      engine: 'r192',
      primaryConstruct: 'planUpdating',
      secondaryMechanisms: ['cognitiveFlexibility', 'planning'],
      structured: true
    },
    {
      key: 'cognitive:change',
      family: 'adapt',
      label: 'Cambio de plan',
      hint: 'Sustituye un paso afectado y reconstruye el orden válido.',
      engine: 'cognitive',
      primaryConstruct: 'planUpdating',
      secondaryMechanisms: ['cognitiveFlexibility', 'planning'],
      structured: true
    },
    {
      key: 'r192:goal-change',
      family: 'adapt',
      label: 'Cambio de objetivo',
      hint: 'Ajusta tus prioridades cuando cambia la meta principal.',
      engine: 'r192',
      primaryConstruct: 'cognitiveFlexibility',
      secondaryMechanisms: ['prioritization', 'decisionMaking'],
      structured: true
    },
    {
      key: 'visual:TryAndRevise',
      family: 'adapt',
      label: 'Prueba y revisa (borrador)',
      hint: 'Prueba una estrategia, observa el resultado y ajústala.',
      engine: 'visual-draft',
      primaryConstruct: 'strategyRevision',
      secondaryMechanisms: ['errorRecovery', 'cognitiveFlexibility'],
      structured: true,
      draftOnly: true
    },

    // 5. Comprueba y mejora
    {
      key: 'r192:supervision',
      family: 'review',
      label: 'Supervisión',
      hint: 'Comprueba un plan ya hecho y detecta qué condiciones incumple.',
      engine: 'r192',
      primaryConstruct: 'monitoring',
      secondaryMechanisms: ['errorDetection', 'verification'],
      structured: true
    },
    {
      key: 'digital:executive',
      family: 'review',
      label: 'Simulaciones digitales',
      hint: 'Revisa avisos, mensajes y situaciones cotidianas digitales.',
      engine: 'digital',
      primaryConstruct: 'strategyEvaluation',
      secondaryMechanisms: ['monitoring', 'relevanceSelection'],
      structured: true
    }
  ];

  const ACTIVITY_BY_KEY = Object.freeze(Object.fromEntries(ACTIVITIES.map(a => [a.key, a])));

  /**
   * Reversible classification of ALL 76 Executive Functions open-written exercises (IN bank).
   * - A: Converted to deterministic structured interaction in P2 (15 cases: IN01..IN14, IN-06 complete-data).
   * - B: Convertible with editorial redesign pending explicit approval (58 cases: IN15, IN193-01, 56 IN193-B3/B9).
   *      Reversibly excluded from the ordinary Executive Functions catalog until distractors are approved.
   * - C: Not convertible satisfactorily without losing cognitive validity or repeating another case (3 cases).
   *      Reversibly excluded from the ordinary catalog while preserving historical IDs and tests.
   */
  const OPEN_IN_CATEGORY_A = Object.freeze([
    'IN01', 'IN02', 'IN03', 'IN04', 'IN05', 'IN06', 'IN-06 complete-data',
    'IN07', 'IN08', 'IN09', 'IN10', 'IN11', 'IN12', 'IN13', 'IN14'
  ]);
  const OPEN_IN_CATEGORY_C = Object.freeze([
    'IN193-B3-05', // Redundant with IN02 (brushes/children) & transparent lexical match in options
    'IN193-B9-02', // Literal prompt echo ("caja que ya tiene piezas") collapses inference in choices
    'IN193-B9-07'  // Literal landmark match ("bandeja de Teo") requires spatial board, not text choices
  ]);
  const OPEN_IN_EXCLUDED_B_SINGLETONS = Object.freeze([
    'IN15',     // Distractors contain giveaway quantifier "siempre es mejor" -> needs editorial rewrite
    'IN193-01'  // Author-crafted scenario without structured distractors -> needs editorial options
  ]);

  const CATEGORY_A_SET = new Set(OPEN_IN_CATEGORY_A);
  const CATEGORY_C_SET = new Set(OPEN_IN_CATEGORY_C);

  function classifyOpenIn(id) {
    if (CATEGORY_A_SET.has(id)) return 'A';
    if (CATEGORY_C_SET.has(id)) return 'C';
    if (OPEN_IN_EXCLUDED_B_SINGLETONS.includes(id) || /^IN193-B[39]-\d{2}$/.test(String(id || ''))) return 'B';
    return 'unknown';
  }

  function isOrdinaryStructuredIn(item) {
    if (!item || typeof item !== 'object') return false;
    if (item.inquiryEditorial) return false;
    if (classifyOpenIn(item.id) !== 'A') return false;
    return Array.isArray(item.answerModel?.options) && item.answerModel.options.length >= 2;
  }

  function ageIdentity(ageBand) {
    if (ageBand === 'early' || ageBand === 'junior') return 'explora';
    if (ageBand === 'primary') return 'desafia';
    return 'resuelve';
  }

  function familyForKey(key) {
    const entry = ACTIVITY_BY_KEY[key];
    return entry ? FAMILY_BY_ID[entry.family] : null;
  }

  function activityForKey(key) {
    return ACTIVITY_BY_KEY[key] || null;
  }

  function activitiesByFamily(familyId) {
    return ACTIVITIES.filter(a => a.family === familyId);
  }

  const api = {
    FAMILIES,
    FAMILY_BY_ID,
    ACTIVITIES,
    ACTIVITY_BY_KEY,
    OPEN_IN_CATEGORY_A,
    OPEN_IN_CATEGORY_C,
    OPEN_IN_EXCLUDED_B_SINGLETONS,
    classifyOpenIn,
    isOrdinaryStructuredIn,
    ageIdentity,
    familyForKey,
    activityForKey,
    activitiesByFamily
  };

  root.GliaxExecutiveFamilies = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
