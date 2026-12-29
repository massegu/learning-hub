'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const VisualModel = require('../js/gliax-r195-visual-model');
const Routing = require('../js/gliax-r193-editorial-routing');
const Logic = require('../js/gliax-r193-editorial-logic');
const LogicData = require('../js/gliax-r193-editorial-logic-data');
const IN = require('../js/gliax-r192-in');
const { evaluateRuleTrials } = require('../js/gliax-r192-ar');

test('P1-01: RouteBoard dynamic obstacle guarantees reachability, partial backtracking, and all valid alternatives', () => {
  const dynamic = VisualModel.define('RouteBoard', { ageBand: 'middle', level: 1 });
  assert.equal(dynamic.caseId, 'CP195-J2-04-FLEX');
  assert.deepEqual([...dynamic.blocked], [1, 10]);

  for (const [prefix, expectedBlock] of [
    [[12, 8, 4], 5],
    [[12, 8, 9], 5],
    [[12, 13, 9], 5],
    [[12, 13, 14], 15],
  ]) {
    const block = VisualModel.resolveDynamicBlock(dynamic, prefix);
    assert.equal(block, expectedBlock);
    assert.equal(VisualModel.hasReachableRoute(dynamic, prefix, [block]), true);
    const pops = VisualModel.minBacktrackSteps(dynamic, prefix, [block]);
    assert.ok(pops <= 1 && prefix.length - pops >= 2, `Expected partial backtrack preserving progress for ${prefix}`);
    const routes = VisualModel.enumerateRoutes(dynamic, { dynamicBlocked: [block] });
    assert.ok(routes.length >= 4);
    for (const r of routes) {
      assert.equal(VisualModel.evaluate(dynamic, { path: r, dynamicBlocked: [block] }).status, 'valid');
    }
  }
});

test('P1-02: AR removes No-Go exclusive timer cue and AR193 routing fixes masculine color agreement across all cases', () => {
  const practiceSrc = fs.readFileSync(path.join('js', 'gliax-r192-practice.js'), 'utf8');
  assert.doesNotMatch(practiceSrc, /if\s*\(\s*expectedById\.get\([^)]+\)\s*===\s*['"]wait['"]\s*\)/);
  assert.ok(practiceSrc.includes("remaining.setAttribute('aria-label','Tiempo de respuesta restante')"));

  const routingIds = Routing.ids();
  assert.ok(routingIds.length >= 20, 'Expected full AR193 routing catalog');
  const seenAges = new Set();
  const seenLevels = new Set();
  for (const id of routingIds) {
    const item = Routing.get(id, 'p1-seed');
    seenAges.add(item.ageBand);
    seenLevels.add(item.level);
    assert.doesNotMatch(item.presentation.prompt, /\bes roja\b/i, `Gender mismatch still present in ${id}`);
    const trials = Routing.trials(item);
    const canonical = Object.fromEntries(trials.map(t => [t.id, t.expected === 'W' ? 'wait' : t.expected]));
    assert.equal(Routing.grade(item, canonical).status, 'correct', id);

    // Negative case: commission on a No-Go trial or wrong Go key must fail
    const noGo = trials.find(t => t.expected === 'W');
    if (noGo) {
      assert.equal(Routing.grade(item, { ...canonical, [noGo.id]: 'A' }).status, 'incorrect', `${id} commission`);
    }
    const goTrial = trials.find(t => t.expected === 'A' || t.expected === 'B');
    if (goTrial) {
      assert.equal(
        Routing.grade(item, { ...canonical, [goTrial.id]: goTrial.expected === 'A' ? 'B' : 'A' }).status,
        'incorrect',
        `${id} wrong key`
      );
    }
  }
  assert.deepEqual([...seenAges].sort(), ['junior', 'middle', 'primary', 'teen']);
  assert.deepEqual([...seenLevels].sort(), [1, 2, 3]);
});

test('P1-03: Open answers normalize superficial typography (diacritics, case, spacing, punctuation) without accepting semantic drift', () => {
  // 1. Verify digitalCompletion normalizer extracted from js/app.js
  const appSrc = fs.readFileSync(path.join('js', 'app.js'), 'utf8');
  const m = appSrc.match(/if\(it\.type==='digitalCompletion'\)\{[\s\S]*?const normalized=(value=>[^\n]+);/);
  assert.ok(m, 'digitalCompletion normalizer must exist in js/app.js');
  const normalized = new Function(`return (${m[1]});`)();

  const target = 'sala de edición';
  for (const okInput of [
    'sala de edición',
    'sala de edicion',
    'SALA DE EDICIÓN',
    '  sala   de   edicion.  ',
    '«Sala de edición»!',
    '(sala de edición):',
    'sala de edición...',
  ]) {
    assert.equal(normalized(okInput), normalized(target), `Expected superficial match for ${okInput}`);
  }
  for (const badInput of ['laboratorio', 'el estudio', 'sala de reuniones', 'sala', '']) {
    assert.notEqual(normalized(badInput), normalized(target), `Must reject semantically different input ${badInput}`);
  }

  assert.notEqual(normalized('año'), normalized('ano'), 'Must preserve ñ in Spanish');

  // 2. Verify CognitiveFamilies.productionVerdict superficial punctuation/spacing normalization
  const CognitiveFamilies = require('../js/cognitive-families');
  const wordItem = CognitiveFamilies.pool('primary', 'language', 2, 'words')[0];
  assert.ok(wordItem, 'Expected primary language level 2 words item');
  const acceptedSample = wordItem.cognitiveTask.accepted ? wordItem.cognitiveTask.accepted[0] : wordItem.cognitiveTask.answer[0];
  const strippedSample = acceptedSample.normalize('NFD').replace(/\p{Mark}/gu, '').toUpperCase();
  assert.equal(
    CognitiveFamilies.productionVerdict(wordItem, `  «${strippedSample.replace(/\s+/g, '   ')}»!  `).status,
    'correct',
    'CognitiveFamilies should tolerate superficial case, diacritics, spacing, and punctuation'
  );
  assert.equal(
    CognitiveFamilies.productionVerdict(wordItem, 'respuesta sin sentido').status,
    'unverifiable',
    'CognitiveFamilies must not auto-accept semantically unrelated input'
  );
  // Transcription tasks must still enforce exact Spanish orthography
  assert.equal(CognitiveFamilies.matchesTranscription('limón', 'limon'), false);
  assert.equal(CognitiveFamilies.matchesTranscription('año', 'ano'), false);

  // 3. Verify GliaxR192IN superficial punctuation & diacritics handling across IN01..IN14
  for (let i = 1; i <= 14; i++) {
    const id = 'IN' + String(i).padStart(2, '0');
    const item = IN.getInformation(id, 'p1-seed');
    const canonical = item.answerModel.options.find(o => o.id === 'sufficient').label;
    const stripped = canonical.normalize('NFD').replace(/\p{Mark}/gu, '').toUpperCase();
    assert.equal(IN.gradeOpenInformation(item, `  «${stripped}»...:  `).classification, 'sufficient', id);
    assert.equal(IN.gradeOpenInformation(item, '   ').classification, 'no_response', `${id} blank`);
    assert.equal(IN.gradeOpenInformation(item, 'respuesta completamente distinta').classification, 'uninterpretable', `${id} semantic drift`);
  }
});

test('P1-04: Mira y actúa selects active visible movement modality when AR replaces symbols without duplicating engines', () => {
  const appSrc = fs.readFileSync(path.join('js', 'app.js'), 'utf8');
  assert.match(appSrc, /if\(localKeys\.has\('AR'\)\)\{[\s\S]*if\(supportedInteractionKinds\.includes\('movement'\)\)interactionKind='movement'/);
  assert.match(appSrc, /\$\('#miraModeButton'\)\.onclick=\(\)=>\{[\s\S]*const arActive=localModes\.some\(\(\[key\]\)=>key==='AR'\)[\s\S]*available\.interactionKinds\.includes\('movement'\)\?'movement':''/);
});

test('P1-05: All EC193 logic cases clarify non-empty selection rule, give unambiguous counterexamples, and preserve historical IDs', () => {
  const ecRecords = LogicData.filter(r => r.family === 'EC');
  assert.equal(ecRecords.length, 75);
  assert.ok(ecRecords.some(r => r.id === 'EC193-B2-02'), 'Historical ID EC193-B2-02 must be preserved');

  const agesSeen = new Set();
  const levelsSeen = new Set();
  let impossibleCount = 0;
  let emptySatisfiesCount = 0;

  for (const rec of ecRecords) {
    agesSeen.add(rec.ageBand);
    levelsSeen.add(rec.level);
    const item = Logic.get(rec.id, 'p1-seed');
    assert.match(item.presentation.prompt, /de al menos un elemento/i, `Prompt must clarify non-empty rule in ${rec.id}`);

    const allEvidence = item.presentation.rows.map(r => r.id);
    const possibleRes = Logic.grade(item, { choice: 'possible', evidence: allEvidence });
    const impossibleRes = Logic.grade(item, { choice: 'impossible', evidence: allEvidence });
    const unknownRes = Logic.grade(item, { choice: 'unknown', evidence: allEvidence });
    assert.equal(unknownRes.status, 'incorrect', `${rec.id} unknown must be incorrect`);

    if (impossibleRes.status === 'correct') {
      impossibleCount++;
      assert.equal(possibleRes.status, 'incorrect', `${rec.id} possible must be incorrect when impossible`);
      assert.doesNotMatch(impossibleRes.feedback, /Por ejemplo,\s+incumple/i, `Empty counterexample in ${rec.id}`);
      assert.doesNotMatch(impossibleRes.feedback, /undefined/i, `Undefined in feedback for ${rec.id}`);
      assert.match(impossibleRes.feedback, /al menos un elemento/i, `Non-empty rule missing in feedback for ${rec.id}`);
      if (impossibleRes.feedback.includes('selección vacía')) emptySatisfiesCount++;
      // Missing evidence at levels 2-3 must grade as partial
      if (item.level > 1) {
        assert.equal(Logic.grade(item, { choice: 'impossible', evidence: allEvidence.slice(1) }).status, 'partial', `${rec.id} partial`);
      }
    } else {
      assert.equal(possibleRes.status, 'correct', `${rec.id} possible must be correct`);
      assert.equal(impossibleRes.status, 'incorrect', `${rec.id} impossible must be incorrect when possible`);
      assert.match(possibleRes.feedback, /Una selección válida/i);
    }
  }

  assert.deepEqual([...agesSeen].sort(), ['early', 'junior', 'middle', 'primary', 'teen']);
  assert.deepEqual([...levelsSeen].sort(), [1, 2, 3]);
  assert.equal(impossibleCount, 20);
  assert.equal(emptySatisfiesCount, 14);

  // Explicit check on EC193-B2-02: exposes relational clash on Tablero instead of trivial drop Fichas
  const b202 = Logic.get('EC193-B2-02', 'p1-seed');
  const b202Res = Logic.grade(b202, { choice: 'impossible', evidence: b202.presentation.rows.map(r => r.id) });
  assert.equal(b202Res.status, 'correct');
  assert.match(b202Res.feedback, /Tablero incumple esta condición: Si eliges Tablero, elige también Fichas/);
});
