'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

const Lote1 = require('../js/gliax-p2-in-lote1');
const ExecFamilies = require('../js/gliax-executive-families');
const IN = require('../js/gliax-r192-in');
const EditorialInquiry = require('../js/gliax-r193-editorial-inquiry');
const EditorialExec = require('../js/gliax-r193-editorial-executive');

// Bootstrap active practice session globals to verify strict catalog exclusion
globalThis.window = globalThis;
globalThis.LH_CONFIG = { r192Practice: true, staging: true };
globalThis.AgeStages = require('../js/age-stages');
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

const EXPECTED_LOTE1_IDS = [
  'IN193-B3-01', 'IN193-B3-03', 'IN193-B3-04', 'IN193-B9-03', 'IN193-B9-06',
  'IN193-B3-06', 'IN193-B9-08', 'IN193-B9-09', 'IN193-B3-07', 'IN193-B3-08',
  'IN193-B9-10', 'IN193-B9-11', 'IN193-B3-09', 'IN193-B9-13',
  'IN193-B3-11', 'IN193-B9-16', 'IN193-B3-13', 'IN193-B9-17', 'IN193-B3-14',
  'IN193-B3-15', 'IN193-B9-21',
  'IN193-B3-16', 'IN193-B9-22', 'IN193-B9-23', 'IN193-B3-17', 'IN193-B9-24',
  'IN193-B9-26', 'IN193-B3-20', 'IN193-B9-27', 'IN193-B9-28',
  'IN193-B3-21', 'IN193-B9-29', 'IN193-B9-30', 'IN193-B9-32', 'IN15',
  'IN193-B3-23', 'IN193-B3-24'
];

test('Lote 1 inventory: exact 37 Category B IDs, zero duplicates, valid modalities M1/M3/M4/M6, primary = 11–12', () => {
  assert.equal(Lote1.LOTE, 1);
  assert.equal(Lote1.CATALOG_STATUS, 'staged');
  assert.equal(Lote1.ITEMS.length, 37);
  const ids = Lote1.ids();
  assert.equal(new Set(ids).size, 37, 'Zero duplicate IDs');
  assert.deepEqual([...ids].sort(), [...EXPECTED_LOTE1_IDS].sort());

  const spoilerRe = /(elige|selecciona|marca|señala|clasifica)\s+(las\s+|los\s+)?(dos|tres|cuatro|2|3|4)\s+(opciones|respuestas|datos|condiciones|elementos|pistas|tarjetas|factores|preguntas|comprobaciones)/i;

  for (const item of Lote1.ITEMS) {
    assert.equal(item.category, 'B', item.id);
    assert.equal(item.lote, 1, item.id);
    assert.equal(item.catalogStatus, 'staged', item.id);
    assert.ok(['M1', 'M3', 'M4', 'M6'].includes(item.modality), `${item.id} modality ${item.modality}`);
    assert.ok([1, 2].includes(item.phases), `${item.id} phases`);
    assert.equal(/10[–-]12/.test(item.ageLabel), false, `${item.id} must not use legacy 10-12`);
    if (item.ageBand === 'primary') {
      assert.equal(item.ageLabel, '11–12 · Desafía', item.id);
      assert.equal(item.ageIdentity, 'desafia', item.id);
    }
    assert.equal(spoilerRe.test(item.presentation.prompt), false, `Answer-count spoiler in ${item.id}`);
    // Ensure Phase 2 text does not leak into Phase 1 prompt
    if (item.phases === 2) {
      assert.equal(/Fase 2:/i.test(item.presentation.prompt), false, `Phase 2 leaked into Phase 1 prompt for ${item.id}`);
      assert.ok(item.answerModel.phase2?.options?.length >= 3, `${item.id} phase2 options`);
    }
  }
});

test('Matrix C acceptance per exercise: complete, equivalent alternatives, partial, distractors, 2-phase locking, unverifiable', () => {
  for (const item of Lote1.ITEMS) {
    const distractorIds = Object.keys(item.answerModel.distractors);
    assert.ok(distractorIds.length >= 1, `${item.id} must have distractors`);
    const partialSetStrings = new Set((item.answerModel.partialSets || []).map(s => [...s].sort().join(',')));

    // 1. Every acceptedSet must pass
    for (const accSet of item.answerModel.acceptedSets) {
      const p1Input = item.answerModel.mode === 'multi_select' ? accSet : accSet[0];
      if (item.phases === 1) {
        const res = Lote1.grade(item, { phase1: p1Input });
        assert.equal(res.status, 'correct', `${item.id} acceptedSet ${accSet} must be correct`);
        assert.equal(res.revealPhase2, false, `${item.id} 1-phase revealPhase2=false`);
        assert.equal(res.feedback, item.feedback.correct, `${item.id} correct feedback`);
      } else {
        // Phase 1 only -> unlocks Phase 2
        const resP1 = Lote1.grade(item, { phase1: p1Input });
        assert.equal(resP1.status, 'phase1_complete', `${item.id} P1 complete`);
        assert.equal(resP1.revealPhase2, true, `${item.id} reveals P2 after valid P1`);

        // Valid Phase 2 -> complete
        for (const p2Id of item.answerModel.phase2.acceptedIds) {
          const resFull = Lote1.grade(item, { phase1: p1Input, phase2: p2Id });
          assert.equal(resFull.status, 'correct', `${item.id} P1+P2 valid must be correct`);
          assert.equal(resFull.feedback, item.feedback.correct, `${item.id} complete feedback`);
        }

        // Wrong Phase 2 -> partial (not incorrect, because Phase 1 succeeded)
        const wrongP2 = item.answerModel.phase2.options.find(o => !item.answerModel.phase2.acceptedIds.includes(o.id));
        const resWrongP2 = Lote1.grade(item, { phase1: p1Input, phase2: wrongP2.id });
        assert.equal(resWrongP2.status, 'partial', `${item.id} P1 valid + P2 wrong -> partial`);
        assert.equal(resWrongP2.feedback, item.feedback.partial, `${item.id} partial feedback on wrong P2`);
      }
    }

    // 2. Explicit partialSets -> partial & Phase 2 stays LOCKED
    for (const partSet of item.answerModel.partialSets || []) {
      const p1Input = item.answerModel.mode === 'multi_select' ? partSet : partSet[0];
      const res = Lote1.grade(item, { phase1: p1Input });
      assert.equal(res.status, 'partial', `${item.id} partialSet ${partSet} must be partial`);
      assert.equal(res.revealPhase2, false, `${item.id} must NOT reveal Phase 2 on partial`);
    }

    // 3. Valid set + distractor -> partial (multi-select) & Phase 2 stays LOCKED
    if (item.answerModel.mode === 'multi_select') {
      const mixed = [...item.answerModel.acceptedSets[0], distractorIds[0]];
      const resMix = Lote1.grade(item, { phase1: mixed });
      assert.equal(resMix.status, 'partial', `${item.id} valid + distractor must be partial`);
      assert.equal(resMix.revealPhase2, false, `${item.id} must NOT reveal Phase 2 on mixed`);
    }

    // 4. Every non-partial distractor alone -> incorrect & Phase 2 stays LOCKED
    for (const dId of distractorIds) {
      if (partialSetStrings.has(dId)) continue; // e.g. IN193-B3-07 B, IN193-B9-32 C
      const p1Input = item.answerModel.mode === 'multi_select' ? [dId] : dId;
      const res = Lote1.grade(item, { phase1: p1Input });
      assert.equal(res.status, 'incorrect', `${item.id} distractor ${dId} must be incorrect`);
      assert.equal(res.revealPhase2, false, `${item.id} must NOT reveal Phase 2 on distractor`);
      assert.equal(res.feedback, item.feedback.incorrect, `${item.id} incorrect feedback`);
    }

    // 5. Empty or unknown option ID -> unverifiable (NEVER scored as incorrect)
    const resEmpty = Lote1.grade(item, { phase1: [] });
    assert.equal(resEmpty.status, 'unverifiable', `${item.id} empty -> unverifiable`);
    const resUnknown = Lote1.grade(item, { phase1: ['ZZ_UNKNOWN'] });
    assert.equal(resUnknown.status, 'unverifiable', `${item.id} unknown -> unverifiable`);
    assert.notEqual(resUnknown.status, 'incorrect');
  }
});

test('Specific high-rigor checks: IN193-B3-23 rounding vs instrumental uncertainty, IN193-B9-13 autonomy, IN193-B3-13 divisibility, IN193-B9-32 re-entry', () => {
  // IN193-B3-23: idealized quantization intervals distinct from instrumental uncertainty
  const b323 = Lote1.getById('IN193-B3-23');
  assert.equal(b323.roundingModel.idealQuantizationOnly, true);
  assert.equal(b323.roundingModel.instrumentalUncertaintyExcluded, true);
  const i1 = Lote1.quantizationInterval(8.0, 0.1, 'round_half_up');
  const i2 = Lote1.quantizationInterval(8.1, 0.1, 'round_half_up');
  assert.deepEqual([i1.min, i1.max], [7.95, 8.05]);
  assert.deepEqual([i2.min, i2.max], [8.05, 8.15]);
  assert.equal(Lote1.intervalsOverlap(i1, i2), false, 'Half-up 0.1 cm intervals [7.95,8.05) and [8.05,8.15) are disjoint');

  const t1 = Lote1.quantizationInterval(8.0, 0.1, 'truncate');
  assert.deepEqual([t1.min, t1.max], [8.0, 8.1]);
  assert.equal(Lote1.intervalsOverlap(t1, i2), true, 'Truncate [8.0,8.1) and half-up [8.05,8.15) overlap on [8.05,8.1)');
  assert.equal(Lote1.grade(b323, { phase1: ['A'] }).status, 'partial');
  assert.equal(Lote1.grade(b323, { phase1: ['B'] }).status, 'partial');
  assert.equal(Lote1.grade(b323, { phase1: ['A', 'B'] }).status, 'correct');

  // IN193-B9-13: 40 + 35 = 75 > 70 -> No, faltan 5 minutos
  const b913 = Lote1.getById('IN193-B9-13');
  assert.equal(Lote1.grade(b913, { phase1: ['A', 'B'], phase2: 'P2_2' }).status, 'correct');
  assert.equal(Lote1.grade(b913, { phase1: ['A', 'B'], phase2: 'P2_1' }).status, 'partial');

  // IN193-B3-13: fixed pack -> only A in P1; 18/6=3 in P2
  const b313 = Lote1.getById('IN193-B3-13');
  assert.equal(Lote1.grade(b313, { phase1: 'B' }).status, 'incorrect');
  assert.equal(Lote1.grade(b313, { phase1: 'A', phase2: 'P2_1' }).status, 'correct');

  // IN193-B9-32: first join date alone (C) is partial due to possible drop-out/re-entry
  const b932 = Lote1.getById('IN193-B9-32');
  assert.equal(Lote1.grade(b932, { phase1: ['C'] }).status, 'partial');
  assert.equal(Lote1.grade(b932, { phase1: ['A'] }).status, 'correct');
  assert.equal(Lote1.grade(b932, { phase1: ['B'] }).status, 'correct');
  assert.equal(Lote1.grade(b932, { phase1: ['A', 'B'] }).status, 'correct');
});

test('Deterministic option shuffling preserves all options and avoids static first-slot bias', () => {
  const firstSlotCorrectCount = Lote1.ITEMS.filter(item => {
    const shuffled = Lote1.shuffleOptions(item.answerModel.options, item.id + ':p1');
    assert.equal(shuffled.length, item.answerModel.options.length);
    return item.answerModel.acceptedSets.some(s => s.includes(shuffled[0].id));
  }).length;
  // With 37 items of 4-5 options each, shuffled first-slot valid rate must NOT be 100% (unshuffled would be 37/37)
  assert.ok(firstSlotCorrectCount < 30, `Shuffling must break static A-first bias (got ${firstSlotCorrectCount}/37)`);
});

test('Strict active catalog exclusion: NONE of the 37 Lote 1 exercises enters ordinary learner sessions', () => {
  const lote1Set = new Set(Lote1.ids());
  for (const item of Lote1.ITEMS) {
    assert.equal(ExecFamilies.classifyOpenIn(item.id), 'B', `${item.id} must remain Category B`);
    assert.equal(ExecFamilies.isOrdinaryStructuredIn(item), false, `${item.id} must stay excluded from active catalog`);
  }

  const ages = ['early', 'junior', 'primary', 'middle', 'teen'];
  const levels = [1, 2, 3];
  for (const age of ages) {
    for (const level of levels) {
      const session = Practice.createSession(`excl-${age}-${level}`, { sessionOnly: true });
      for (let turn = 0; turn < 12; turn++) {
        const picked = session.next('IN', 'executive', age, level);
        if (!picked) break;
        assert.equal(lote1Set.has(picked.id), false, `Staged Lote 1 item ${picked.id} leaked into active catalog at ${age} L${level}`);
        assert.equal(ExecFamilies.classifyOpenIn(picked.id), 'A', `Active IN must only emit Category A (got ${picked.id})`);
      }
    }
  }
});
