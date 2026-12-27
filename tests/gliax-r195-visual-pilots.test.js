const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const Model = require('../js/gliax-r195-visual-model');
const Locale = require('../js/locale-content');

test('RouteBoard CP195-J2-04 accepts all enumerated valid routes, rejects violations, and maps age themes', () => {
  const def = Model.define('RouteBoard', { ageBand: 'junior', level: 2 });
  assert.equal(def.caseId, 'CP195-J2-04');
  assert.equal(def.validationStatus, 'draft');
  assert.equal(def.visualPreviewOnly, true);
  assert.equal(def.mechanismId, 'planning-route-revision');
  assert.equal(def.structureId, 'grid4-obstacles4');
  assert.equal(def.semanticClusterId, 'route-with-new-obstacles');
  assert.doesNotMatch(def.prompt, /casillas rojas/i);
  assert.match(def.prompt, /obstáculos/i);

  const routes = Model.enumerateRoutes(def);
  assert.equal(routes.length, 2);
  for (const r of routes) {
    const verdict = Model.evaluate(def, { path: r });
    assert.equal(verdict.status, 'valid', JSON.stringify({ r, verdict }));
  }

  // Violations
  assert.equal(Model.evaluate(def, { path: [] }).status, 'incomplete');
  assert.equal(Model.evaluate(def, { path: [12, 13, 14] }).status, 'incomplete');
  assert.equal(Model.evaluate(def, { path: [12, 8, 9, 10, 11, 7, 3] }).reason, 'obstacle');
  assert.equal(Model.evaluate(def, { path: [12, 14, 15, 11, 7, 3] }).reason, 'non_adjacent');
  assert.equal(Model.evaluate(def, { path: [13, 14, 15, 11, 7, 3] }).reason, 'wrong_start');
  assert.equal(Model.evaluate(def, { path: [12, 13, 12, 13, 14, 15, 11, 7, 3] }).reason, 'repeated_cell');
  assert.equal(Model.evaluate(def, { path: [12, 13, 14, 15, 11, 7, 3, 2] }).reason, 'continued_after_goal');
  assert.equal(Model.evaluate(def, { path: ['12', 3] }).status, 'uninterpretable');

  // Theme mapping for all 5 age bands
  assert.equal(Model.themeForAge('early'), 'explora');
  assert.equal(Model.themeForAge('junior'), 'explora');
  assert.equal(Model.themeForAge('primary'), 'explora');
  assert.equal(Model.themeForAge('middle'), 'desafia');
  assert.equal(Model.themeForAge('teen'), 'resuelve');
});

test('ObjectBoard CP195-J1-13 accepts all 45 valid configurations, rejects collisions, and uses neutral Spanish', () => {
  const def = Model.define('ObjectBoard', { ageBand: 'junior', level: 2 });
  assert.equal(def.caseId, 'CP195-J1-13');
  assert.equal(def.validationStatus, 'draft');
  assert.equal(def.mechanismId, 'spatial-reorganization');
  assert.doesNotMatch(def.prompt, /\bhabíais\b|\bvuestr/i);

  // Verify pan-Hispanic locale neutrality across all 8 variants
  for (const country of Object.keys(Locale.labels)) {
    const localized = Locale.localizeItem({ id: def.caseId, q: def.prompt }, country, 'executive');
    assert.ok(localized.q.length > 20);
  }

  const solutions = Model.enumerateObjectSolutions(def);
  assert.equal(solutions.length, 45);
  for (const pair of solutions) {
    assert.equal(Model.evaluate(def, { added: pair, fixed: [...def.fixed] }).status, 'valid');
    assert.equal(Model.evaluate(def, { added: [pair[1], pair[0]], fixed: [...def.fixed] }).status, 'valid');
  }

  // Violations: door, fixed chair, furniture, counts, duplicates, moved fixed chair
  assert.equal(Model.evaluate(def, { added: [0] }).status, 'incomplete');
  assert.equal(Model.evaluate(def, { added: [0, 4, 10] }).reason, 'too_many_chairs');
  assert.equal(Model.evaluate(def, { added: [0, 0] }).reason, 'duplicate_position');
  for (const cell of def.door) {
    assert.equal(Model.evaluate(def, { added: [0, cell] }).reason, 'door_blocked');
  }
  for (const cell of def.fixed) {
    assert.equal(Model.evaluate(def, { added: [0, cell] }).reason, 'existing_chair_collision');
  }
  for (const cell of def.blocked.filter(c => !def.door.includes(c) && !def.fixed.includes(c))) {
    assert.equal(Model.evaluate(def, { added: [0, cell] }).reason, 'fixed_obstacle_collision');
  }
  assert.equal(Model.evaluate(def, { added: [0, 4], fixed: [5, 9, 15, 20] }).reason, 'existing_chairs_moved');
  assert.equal(Model.evaluate(def, { added: [0, 99] }).status, 'uninterpretable');
});

test('TryAndRevise CP195-J1-07 recognizes valid first attempts as well as revisions after observed falls', () => {
  const def = Model.define('TryAndRevise', { ageBand: 'junior', level: 2 });
  assert.equal(def.caseId, 'CP195-J1-07');
  assert.equal(def.validationStatus, 'draft');
  assert.equal(def.mechanismId, 'trial-feedback-plan-revision');

  // Deterministic simulation
  assert.equal(Model.simulateTower(def, 'narrow').stable, false);
  assert.equal(Model.simulateTower(def, 'medium').stable, true);
  assert.equal(Model.simulateTower(def, 'wide').stable, true);
  assert.equal(Model.simulateTower(def, 'unknown').status, 'uninterpretable');

  // First-attempt valid solution receives positive recognition (no forced artificial error)
  for (const baseId of ['medium', 'wide']) {
    const firstTry = Model.evaluate(def, { selectedBaseId: baseId, trials: [{ baseId, stable: true }] });
    assert.equal(firstTry.status, 'valid');
    assert.equal(firstTry.reason, 'valid_first_attempt');
    assert.equal(firstTry.revised, false);
  }

  // Fall followed by revision also succeeds
  const revised = Model.evaluate(def, {
    selectedBaseId: 'wide',
    trials: [{ baseId: 'narrow', stable: false }, { baseId: 'wide', stable: true }]
  });
  assert.equal(revised.status, 'valid');
  assert.equal(revised.reason, 'revised_after_observed_fall');
  assert.equal(revised.revised, true);

  // Fall without revision -> invalid; untested selection -> incomplete; forged trial -> uninterpretable
  assert.equal(Model.evaluate(def, { selectedBaseId: 'narrow', trials: [{ baseId: 'narrow', stable: false }] }).reason, 'tower_falls');
  assert.equal(Model.evaluate(def, { selectedBaseId: 'wide', trials: [{ baseId: 'narrow', stable: false }] }).reason, 'selection_not_tested');
  assert.equal(Model.evaluate(def, { selectedBaseId: 'medium', trials: [] }).reason, 'no_trials');
  assert.equal(Model.evaluate(def, { selectedBaseId: 'narrow', trials: [{ baseId: 'narrow', stable: true }] }).reason, 'trial_not_reproducible');
});

test('Lot 4 review gate is fail-closed in production and all V3 assets/wiring are intact', () => {
  // Fail-closed on production hosts even with query flag
  assert.equal(Model.enabled({ location: { hostname: 'gliax.app', search: '?visualPreview=1' }, LH_CONFIG: { staging: false } }), false);
  assert.equal(Model.enabled({ location: { hostname: 'learning-hub-5n9.pages.dev', search: '?visualPreview=1' }, LH_CONFIG: { staging: false, r195VisualPreview: true } }), false);
  // Off by default even on localhost
  assert.equal(Model.enabled({ location: { hostname: '127.0.0.1', search: '' }, LH_CONFIG: { staging: false } }), false);
  // Explicitly enabled on localhost with ?visualPreview=1 or Staging with explicit flag
  assert.equal(Model.enabled({ location: { hostname: '127.0.0.1', search: '?visualPreview=1' }, LH_CONFIG: { staging: false } }), true);
  assert.equal(Model.enabled({ location: { hostname: 'gliax-staging.pages.dev', search: '' }, LH_CONFIG: { staging: true, r195VisualPreview: true } }), true);

  // Professional must select valid age and level
  assert.throws(() => Model.define('RouteBoard', { ageBand: 'unknown', level: 2 }));
  assert.throws(() => Model.define('RouteBoard', { ageBand: 'junior', level: 4 }));

  // All 6 original V3 RouteBoard assets and 2 Lot 4B illustrated textures exist
  for (const file of ['parque.webp', 'plaza.webp', 'nocturno.webp', 'explora.png', 'desafia.png', 'resuelve.png']) {
    const full = path.join('assets', 'routeboard', file);
    assert.ok(fs.existsSync(full) && fs.statSync(full).size > 1000, `Missing asset ${full}`);
  }
  for (const file of ['room-floor.webp', 'tower-workbench.webp']) {
    const full = path.join('assets', 'visual', file);
    assert.ok(fs.existsSync(full) && fs.statSync(full).size > 1000, `Missing visual texture ${full}`);
  }

  // index.html wires stylesheets, scripts, and toolbar container without exposing technical labels
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('css/gliax-r195-visual.css'));
  assert.ok(html.includes('css/gliax-r195-routeboard-v3.css'));
  assert.ok(html.includes('id="r195VisualModalities"'));
  assert.ok(html.includes('js/gliax-r195-visual-model.js'));
  assert.ok(html.includes('js/gliax-r195-visual-components.js'));
  assert.doesNotMatch(html, /CP195-J/);
});
