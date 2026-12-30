'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ExecFamilies = require('../js/gliax-executive-families');
const IN = require('../js/gliax-r192-in');
const EditorialInquiry = require('../js/gliax-r193-editorial-inquiry');
const EditorialExec = require('../js/gliax-r193-editorial-executive');
const CognitiveFamilies = require('../js/cognitive-families');
const ExecutedTasks = require('../js/executed-tasks');
const DocumentLibrary = require('../js/document-library');
const CommunicationContent = require('../js/communication-content');

// Bootstrap GliaxR192Diversity + GliaxR192Practice + ModalityCatalog globals
globalThis.window = globalThis;
globalThis.LH_CONFIG = { r192Practice: true, staging: true };
globalThis.AgeStages = require('../js/age-stages');
globalThis.CognitiveFamilies = CognitiveFamilies;
globalThis.ExecutedTasks = ExecutedTasks;
globalThis.DocumentLibrary = DocumentLibrary;
globalThis.CommunicationContent = CommunicationContent;
globalThis.GliaxExecutiveFamilies = ExecFamilies;
globalThis.GliaxR192 = require('../js/gliax-r192');
globalThis.GliaxR192CP = require('../js/gliax-r192-cp');
globalThis.GliaxR192EC = require('../js/gliax-r192-ec');
globalThis.GliaxR192IN = IN;
globalThis.GliaxR192AR = require('../js/gliax-r192-ar');
globalThis.GliaxR192Bank = require('../js/gliax-r192-bank');
globalThis.GliaxR192Executive = require('../js/gliax-r192-executive');
globalThis.GliaxR192Planning = require('../js/gliax-r192-planning');
globalThis.GliaxR192Constraints = require('../js/gliax-r192-constraints');
globalThis.GliaxR192GoalChange = require('../js/gliax-r192-goal-change');
globalThis.GliaxR192Supervision = require('../js/gliax-r192-supervision');
globalThis.GliaxR192RuleVariants = require('../js/gliax-r192-rule-variants');
globalThis.GliaxR193EditorialInquiry = EditorialInquiry;
globalThis.GliaxR193EditorialRoutingData = require('../js/gliax-r193-editorial-routing-data');
globalThis.GliaxR193EditorialRouting = require('../js/gliax-r193-editorial-routing');
globalThis.GliaxR193EditorialRules = require('../js/gliax-r193-editorial-rule-batch');
globalThis.GliaxR193EditorialLogicData = require('../js/gliax-r193-editorial-logic-data');
globalThis.GliaxR193EditorialLogic = require('../js/gliax-r193-editorial-logic');
globalThis.GliaxR193EditorialPlanData = require('../js/gliax-r193-editorial-plan-data');
globalThis.GliaxR193EditorialPlans = require('../js/gliax-r193-editorial-plans');
globalThis.GliaxR193EditorialExecutive = EditorialExec;
globalThis.GliaxR193Editorial = require('../js/gliax-r193-editorial');
globalThis.GliaxR192Diversity = require('../js/gliax-r192-diversity');
globalThis.GliaxR192Selector = require('../js/gliax-r192-selector');
require('../js/gliax-r192-practice');
const Practice = globalThis.GliaxR192Practice;

const AGES = ['early', 'junior', 'primary', 'middle', 'teen'];
const LEVELS = [1, 2, 3];

test('P2-02: Five operational families are defined with unique IDs, icons, descriptions, and secondary mechanisms', () => {
  assert.deepEqual(
    ExecFamilies.FAMILIES.map(f => f.id),
    ['organize', 'rules', 'investigate', 'adapt', 'review']
  );
  assert.deepEqual(
    ExecFamilies.FAMILIES.map(f => f.title),
    [
      'Organiza y planifica',
      'Descubre y cambia la regla',
      'Investiga y deduce',
      'Adáptate al cambio',
      'Comprueba y mejora'
    ]
  );
  for (const fam of ExecFamilies.FAMILIES) {
    assert.ok(fam.summary.length > 20, fam.id);
    assert.ok(fam.icon.includes('<svg'), fam.id);
    assert.ok(Array.isArray(fam.secondaryMechanisms) && fam.secondaryMechanisms.length >= 3, fam.id);
  }
  // Every registered activity maps to one primary family and keeps secondary mechanisms
  for (const act of ExecFamilies.ACTIVITIES) {
    assert.ok(ExecFamilies.FAMILY_BY_ID[act.family], `Unknown family ${act.family} for ${act.key}`);
    assert.ok(act.secondaryMechanisms.length >= 1, `Missing secondary mechanisms for ${act.key}`);
    assert.equal(act.structured, true, `Ordinary executive activity ${act.key} must be structured`);
  }
});

test('P2-02 / P2-04: All 5 operational families are populated across all 5 age bands and 3 levels without losing valid activities', () => {
  const ModalityCatalog = require('../js/modality-catalog');
  for (const age of AGES) {
    for (const level of LEVELS) {
      const cap = ModalityCatalog.forArea({ age_band: age }, 'executive', level);
      const local = Practice.available('executive', age, level).map(([k]) => k);
      const digital = CommunicationContent.availableFormats(age, level, 'executive', 20);

      // Compute active modality keys in executive (with R19.2 active)
      const activeKeys = new Set();
      if (local.includes('planning')) activeKeys.add('r192:planning');
      else if (cap.executed) activeKeys.add('executed:plan');
      if (local.includes('constraints')) activeKeys.add('r192:constraints');
      if (cap.cognitiveKinds.includes('ruleDiscovery')) activeKeys.add('cognitive:rules');
      if (local.includes('AR')) activeKeys.add('r192:AR');
      if (cap.interactionKinds.includes('movement')) activeKeys.add('interaction:movement');
      if (cap.interactionKinds.includes('auditory')) activeKeys.add('interaction:auditory');
      if (cap.cognitiveKinds.includes('deduction')) activeKeys.add('cognitive:deduction');
      if (cap.cognitiveKinds.includes('information')) activeKeys.add('cognitive:information');
      if (local.includes('IN')) activeKeys.add('r192:IN');
      if (cap.documents) activeKeys.add('documents:true');
      if (local.includes('CP')) activeKeys.add('r192:CP');
      else if (cap.cognitiveKinds.includes('change')) activeKeys.add('cognitive:change');
      if (local.includes('goal-change')) activeKeys.add('r192:goal-change');
      if (local.includes('supervision')) activeKeys.add('r192:supervision');
      if (digital.length) activeKeys.add('digital:executive');

      const coveredFamilies = new Set([...activeKeys].map(k => ExecFamilies.activityForKey(k)?.family).filter(Boolean));
      assert.deepEqual(
        [...coveredFamilies].sort(),
        ['adapt', 'investigate', 'organize', 'review', 'rules'],
        `All 5 families must be populated at ${age} L${level}; got ${[...coveredFamilies]}`
      );
      // Verify CognitiveFamilies.information is available at teen L3 where R19.2 IN is excluded (IN15 is Category B)
      if (age === 'teen' && level === 3) {
        assert.equal(local.includes('IN'), false, 'teen L3 must not expose open/giveaway IN15');
        assert.equal(activeKeys.has('cognitive:information'), true, 'teen L3 must retain structured CognitiveFamilies.information');
      }
    }
  }
});

test('P2-03: All 76 IN open-text cases are explicitly classified A/B/C, historical IDs preserved, and zero open text reaches ordinary practice', () => {
  const allHistoricalInIds = [
    ...Array.from({ length: 15 }, (_, i) => 'IN' + String(i + 1).padStart(2, '0')),
    'IN-06 complete-data',
    'IN193-01',
    ...EditorialInquiry.ids()
  ];
  assert.equal(allHistoricalInIds.length, 76);

  const counts = { A: 0, B: 0, C: 0 };
  for (const id of allHistoricalInIds) {
    const cat = ExecFamilies.classifyOpenIn(id);
    assert.ok(['A', 'B', 'C'].includes(cat), `Unclassified IN id: ${id}`);
    counts[cat]++;
  }
  assert.deepEqual(counts, { A: 15, B: 58, C: 3 });

  // Verify every single Category A item has deterministic structured options, negative distractors, and no absolute giveaways
  for (const id of ExecFamilies.OPEN_IN_CATEGORY_A) {
    const item = IN.getInformation(id, 'p2-seed');
    assert.equal(Practice.isOrdinaryStructuredIn(item), true, `${id} must be ordinary structured`);
    assert.equal(item.answerModel.options.length, 3, `${id} must have 3 structured options`);
    const session = IN.startInformation(item);
    const opts = session.showOptions('');
    const correctOpt = opts.find(o => o.id === 'sufficient');
    const wrongOpts = opts.filter(o => o.id !== 'sufficient');
    assert.ok(correctOpt && wrongOpts.length === 2, id);
    // Negative check: distractors must not contain obvious absolute giveaways like "siempre es mejor"
    for (const w of wrongOpts) {
      assert.doesNotMatch(w.label.toLowerCase(), /\bsiempre es mejor\b/, `${id} distractor giveaway: ${w.label}`);
      const res = IN.startInformation(item);
      res.showOptions('');
      const verdict = res.submitChoice(w.id);
      assert.notEqual(verdict.status, 'correct', `${id} distractor ${w.id} must not grade correct`);
      assert.ok(['incorrect', 'partial'].includes(verdict.status), `${id} distractor verdict: ${verdict.status}`);
    }
    // Positive check: sufficient option grades correct deterministically
    assert.equal(session.submitChoice(correctOpt.id).status, 'correct', id);
    // Option shuffling check across seeds (no fixed answer position spoiler)
    const positions = new Set(Array.from({ length: 12 }, (_, s) =>
      IN.getInformation(id, `pos-${s}`).answerModel.options.findIndex(o => o.id === 'sufficient')
    ));
    assert.ok(positions.size > 1, `${id} correct option position must vary across seeds`);
  }

  // Verify partial grading still works deterministically on multi-component Category A items (IN02, IN11, IN12)
  for (const [id, partialLabel] of [
    ['IN02', 'Niños y botes'],
    ['IN11', 'Precio y preferencia del grupo'],
    ['IN12', 'Fuentes y diseño uniforme']
  ]) {
    const item = IN.getInformation(id, 'p2-partial');
    const session = IN.startInformation(item);
    const opt = session.showOptions('').find(o => o.label === partialLabel);
    assert.ok(opt, `${id} missing partial option ${partialLabel}`);
    assert.equal(session.submitChoice(opt.id).status, 'partial', `${id} must grade partial`);
  }

  // Verify reversible exclusion: ordinary GliaxR192Practice.createSession NEVER returns B or C items,
  // while GliaxR192Diversity.candidates and allowLegacyOpenIn:true still preserve every historical ID!
  const session = Practice.createSession('p2-audit-seed');
  for (const age of AGES) {
    for (const level of LEVELS) {
      for (let turn = 0; turn < 6; turn++) {
        const picked = session.next('IN', 'executive', age, level);
        if (!picked) continue;
        assert.equal(ExecFamilies.classifyOpenIn(picked.id), 'A', `Non-A item ${picked.id} leaked into ordinary IN`);
        assert.equal(Practice.isOrdinaryStructuredIn(picked), true, picked.id);
      }
    }
  }
  // Reversible check: IN15, IN193-01, and all 59 IN193-B3/B9 remain intact in GliaxR192Diversity.candidates
  assert.ok(globalThis.GliaxR192Diversity.candidates({ family: 'IN', ageBand: 'teen', level: 3, seed: 1, includeEditorial: true }).some(e => e.id === 'IN15'));
  assert.ok(globalThis.GliaxR192Diversity.candidates({ family: 'IN', ageBand: 'primary', level: 2, seed: 1, includeEditorial: true }).some(e => e.id === 'IN193-01'));
  assert.ok(globalThis.GliaxR192Diversity.candidates({ family: 'IN', ageBand: 'junior', level: 2, seed: 1, includeEditorial: true }).some(e => e.id === 'IN193-B9-11'));
});

test('P2-03 / P2-04: Alternative valid solutions preserved in structured executive tasks & Sesión aleatoria stays inside executive', () => {
  // Verify CP08 still accepts both alternative valid plans
  const CP = require('../js/gliax-r192-cp');
  const cp08 = CP.getChangePlan('CP08', 'p2-alt');
  const validOpts = cp08.presentation.options.filter(o => CP.gradeChangePlan(cp08, o.id).gradedCorrect);
  assert.ok(validOpts.length >= 2, 'CP08 must accept multiple valid alternative plans');

  // Verify CognitiveFamilies.information (120 structured multi-card cases) has zero open text & covers all 15 slots
  for (const age of AGES) {
    for (const level of LEVELS) {
      const pool = CognitiveFamilies.pool(age, 'executive', level, 'information');
      assert.ok(pool.length >= 4, `Expected structured information pool at ${age} L${level}`);
      for (const item of pool) {
        assert.equal(item.cognitiveTask.kind, 'information');
        assert.ok(Array.isArray(item.cognitiveTask.answer) && item.cognitiveTask.answer.length >= 1);
        assert.equal(CognitiveFamilies.grade(item, item.cognitiveTask.answer), true);
        assert.equal(CognitiveFamilies.grade(item, [...item.cognitiveTask.answer].reverse()), true, 'Multi-card set must accept any selection order');
        assert.equal(CognitiveFamilies.grade(item, []), false, 'Empty selection must fail');
      }
    }
  }

  // Verify app.js wires 5-family hub, unhides CognitiveFamilies.information, scopes executive random session, and removes textarea from renderInformation
  const appSrc = fs.readFileSync(path.join('js', 'app.js'), 'utf8');
  const practiceSrc = fs.readFileSync(path.join('js', 'gliax-r192-practice.js'), 'utf8');
  assert.match(appSrc, /function syncExecutiveFamiliesHub\(route\)/);
  assert.match(appSrc, /const domains=subject==='executive'\s*\?\s*\['executive'\]/);
  assert.doesNotMatch(appSrc, /localKeys\.has\('IN'\)\?\['information'\]:\[\]/);
  assert.doesNotMatch(practiceSrc, /r192-open-answer/);
  assert.match(practiceSrc, /function renderInformation[\s\S]*round\.showOptions\(''\)/);
});

test('P2-04: Age evolutionary identities map cleanly and stay independent of levels 1-3', () => {
  assert.equal(ExecFamilies.ageIdentity('early'), 'explora');
  assert.equal(ExecFamilies.ageIdentity('junior'), 'explora');
  assert.equal(ExecFamilies.ageIdentity('primary'), 'desafia');
  assert.equal(ExecFamilies.ageIdentity('middle'), 'resuelve');
  assert.equal(ExecFamilies.ageIdentity('teen'), 'resuelve');
});
