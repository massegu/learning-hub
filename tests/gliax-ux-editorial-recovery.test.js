'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const families = require('../js/cognitive-families.js');
const panel = require('../js/gliax-v2-panel.js');

const ages = ['early', 'junior', 'primary', 'middle', 'teen'];

test('Lot 1: child UI contains no internal R19.2 headings and Panel V2 removes duplicate session card & CTA wording', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /Práctica en memoria R19\.2/i);
  assert.doesNotMatch(html, /Actividades R19\.2/i);
  assert.match(html, /css\/gliax-activity-shell\.css/);
  assert.match(html, /id="exerciseBreadcrumb"/);
  assert.match(html, /id="r192ProfessionalNote"/);

  const profiles = [{ id: 'p1', name: 'P-0001', age_band: 'primary', progress: { ageRoute: 'junior' } }];
  const fake = { innerHTML: '', querySelectorAll: () => [] };
  const actions = { areaTitle: () => 'Atención', action: () => {}, selectProfile: () => {}, openArea: () => {} };
  panel.render({ container: fake, profile: profiles[0], profiles, areas: [{ id: 'attention', label: 'Atención' }], actions, recent: { status: 'ready', items: [] }, independent: false });
  assert.doesNotMatch(fake.innerHTML, /Iniciar entrenamiento/);
  assert.match(fake.innerHTML, /Elegir actividad/);
  assert.equal((fake.innerHTML.match(/data-v2-action="session"/g) || []).length, 1);

  const practiceJs = fs.readFileSync(path.join(ROOT, 'js/gliax-r192-practice.js'), 'utf8');
  assert.match(practiceJs, /#r192ProfessionalNote/);
  assert.doesNotMatch(practiceJs, /visual\.append\(note\)/);
});

test('Lot 2: information family uses natural prompts without answer-count spoilers, plausible distractors, and shuffled order', () => {
  let nonPrefixAnswerCount = 0;
  let totalChecked = 0;
  for (const age of ages) {
    for (const level of [1, 2, 3]) {
      const items = families.pool(age, 'executive', level, 'information');
      assert.equal(items.length, 8);
      for (const item of items) {
        totalChecked++;
        assert.doesNotMatch(item.q, /Marca exactamente/i, `answer-count spoiler in ${item.id}`);
        assert.doesNotMatch(item.q, /^Situación:/i, `robotic prefix in ${item.id}`);
        const factsText = item.cognitiveTask.facts.join(' | ');
        assert.doesNotMatch(factsText, /treinta plazas|junto a un árbol|balón es azul|tiene ventanas|tiene sillas|se inauguró en mayo/i, `trivial distractor in ${item.id}`);
        const distractors = item.cognitiveTask.facts.length - item.cognitiveTask.answer.length;
        assert.ok(distractors >= 2, `expected >=2 distractors at level ${level} in ${item.id}, got ${distractors}`);
        const prefixIds = item.cognitiveTask.answer.map((_, i) => 'f' + i);
        if (JSON.stringify(item.cognitiveTask.answer) !== JSON.stringify(prefixIds)) nonPrefixAnswerCount++;
        assert.equal(families.grade(item, item.cognitiveTask.answer), true);
        assert.equal(families.grade(item, item.cognitiveTask.answer.slice(0, 1)), false);
      }
      // Strictly progressive distractor count across levels
      if (level === 1) {
        const l3 = families.pool(age, 'executive', 3, 'information')[0];
        assert.ok(l3.cognitiveTask.facts.length > items[0].cognitiveTask.facts.length);
      }
    }
  }
  assert.ok(nonPrefixAnswerCount > totalChecked * 0.5, `expected shuffled answer positions, got ${nonPrefixAnswerCount}/${totalChecked}`);

  // Specific check for the bus-card scenario
  const busItem = families.pool('junior', 'executive', 1, 'information').find(x => x.scenarioFamily === 'information.bus');
  assert.ok(busItem);
  assert.match(busItem.q, /autobús.*tarjeta/i);
  assert.doesNotMatch(busItem.q, /exactamente|dos datos|2 datos/i);
  assert.equal(busItem.cognitiveTask.facts.length, 4); // 2 needed + 2 plausible distractors at level 1
});

test('Lot 2: contradiction rows are deterministically shuffled and Edge/client cognitive-families stay byte-identical', () => {
  let nonTopConflictCount = 0;
  let total = 0;
  for (const age of ages) {
    for (const level of [1, 2, 3]) {
      const items = families.pool(age, 'attention', level, 'contradiction');
      for (const item of items) {
        total++;
        const docs = item.cognitiveTask.sourceDocs;
        assert.equal(docs.length, 2);
        const answerSet = new Set(item.cognitiveTask.answer);
        const idxA = docs[0].rows.findIndex(r => answerSet.has(r.id));
        const idxB = docs[1].rows.findIndex(r => answerSet.has(r.id));
        assert.ok(idxA >= 0 && idxB >= 0);
        if (idxA !== 0 || idxB !== 0) nonTopConflictCount++;
        assert.equal(families.grade(item, item.cognitiveTask.answer), true);
      }
    }
  }
  assert.ok(nonTopConflictCount > total * 0.4, `expected shuffled contradiction rows, got ${nonTopConflictCount}/${total}`);

  const clientSrc = fs.readFileSync(path.join(ROOT, 'js/cognitive-families.js'));
  const edgeSrc = fs.readFileSync(path.join(ROOT, 'supabase/functions/request-learning-content/cognitive-families.js'));
  assert.equal(Buffer.compare(clientSrc, edgeSrc), 0, 'js/cognitive-families.js and Edge mirror must stay identical');
});

test('Lot 2 & 3: executed-renderer uses ExecutedTasks.grade and ActivityShell CSS enforces AA focus and 44px touch targets', () => {
  const execRenderer = fs.readFileSync(path.join(ROOT, 'js/executed-renderer.js'), 'utf8');
  assert.match(execRenderer, /root\.ExecutedTasks\.grade\(item,\s*response\)/);

  const cogRenderer = fs.readFileSync(path.join(ROOT, 'js/cognitive-renderer.js'), 'utf8');
  assert.doesNotMatch(cogRenderer, /status\.textContent=contradiction\?'Compara los dos cuadros/);

  const css = fs.readFileSync(path.join(ROOT, 'css/gliax-activity-shell.css'), 'utf8');
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
