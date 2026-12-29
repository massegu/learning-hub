const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const Model = require('../js/gliax-r195-visual-model');
const Locale = require('../js/locale-content');

test('RouteBoard differentiated variants (A visible, B memory, C dynamic) validate all alternative routes and enforce scope', () => {
  // A. Visible planning — CP195-J2-04 (early N2-N3, junior N1)
  const visible = Model.define('RouteBoard', { ageBand: 'junior', level: 1 });
  assert.equal(visible.caseId, 'CP195-J2-04');
  assert.equal(visible.mode, 'visible');
  assert.equal(visible.validationStatus, 'draft');
  assert.equal(visible.visualPreviewOnly, true);
  assert.doesNotMatch(visible.prompt, /casillas rojas/i);
  assert.match(visible.prompt, /obstáculos/i);

  const visibleRoutes = Model.enumerateRoutes(visible);
  assert.equal(visibleRoutes.length, 2);
  for (const r of visibleRoutes) {
    assert.equal(Model.evaluate(visible, { path: r }).status, 'valid');
  }
  assert.equal(Model.evaluate(visible, { path: [] }).status, 'incomplete');
  assert.equal(Model.evaluate(visible, { path: [12, 13, 14] }).status, 'incomplete');
  assert.equal(Model.evaluate(visible, { path: [12, 8, 9, 10, 11, 7, 3] }).reason, 'obstacle');
  assert.equal(Model.evaluate(visible, { path: [12, 14, 15, 11, 7, 3] }).reason, 'non_adjacent');
  assert.equal(Model.evaluate(visible, { path: [13, 14, 15, 11, 7, 3] }).reason, 'wrong_start');
  assert.equal(Model.evaluate(visible, { path: [12, 13, 12, 13, 14, 15, 11, 7, 3] }).reason, 'repeated_cell');
  assert.equal(Model.evaluate(visible, { path: [12, 13, 14, 15, 11, 7, 3, 2] }).reason, 'continued_after_goal');
  assert.equal(Model.evaluate(visible, { path: ['12', 3] }).status, 'uninterpretable');

  // B. Visuospatial memory — CP195-J2-04-MEM (junior N2, primary N1)
  const memory = Model.define('RouteBoard', { ageBand: 'junior', level: 2 });
  assert.equal(memory.caseId, 'CP195-J2-04-MEM');
  assert.equal(memory.mode, 'memory');
  assert.equal(memory.previousRoute.length, 0);
  const memRoutes = Model.enumerateRoutes(memory);
  assert.equal(memRoutes.length, 2);
  for (const r of memRoutes) {
    assert.equal(Model.evaluate(memory, { path: r }).status, 'valid');
  }
  // Outer borders are blocked so naive edge-hugging fails against real hidden obstacles
  assert.equal(Model.evaluate(memory, { path: [12, 8, 4, 0, 1, 2, 3] }).reason, 'hidden_obstacle');
  assert.equal(Model.evaluate(memory, { path: [12, 13, 14, 15, 11, 7, 3] }).reason, 'hidden_obstacle');

  // C. Dynamic flexibility — CP195-J2-04-FLEX (junior N3, primary N2, middle N1)
  const dynamic = Model.define('RouteBoard', { ageBand: 'junior', level: 3 });
  assert.equal(dynamic.caseId, 'CP195-J2-04-FLEX');
  assert.equal(dynamic.mode, 'dynamic');
  assert.equal(Model.resolveDynamicBlock(dynamic, [12, 8, 4]), 5);
  assert.equal(Model.resolveDynamicBlock(dynamic, [12, 8, 9]), 5);
  assert.equal(Model.resolveDynamicBlock(dynamic, [12, 13, 9]), 5);
  assert.equal(Model.resolveDynamicBlock(dynamic, [12, 13, 14]), 15);

  // Both default dynamic blocks preserve multiple valid alternative routes
  const routesIfCenterBlocked = Model.enumerateRoutes(dynamic, { dynamicBlocked: [5] });
  const routesIfCornerBlocked = Model.enumerateRoutes(dynamic, { dynamicBlocked: [15] });
  assert.ok(routesIfCenterBlocked.length >= 4, `Expected >=4 routes when cell 5 is blocked, got ${routesIfCenterBlocked.length}`);
  assert.ok(routesIfCornerBlocked.length >= 8, `Expected >=8 routes when cell 15 is blocked, got ${routesIfCornerBlocked.length}`);
  for (const r of routesIfCenterBlocked) {
    assert.equal(Model.evaluate(dynamic, { path: r, dynamicBlocked: [5] }).status, 'valid');
  }
  for (const r of routesIfCornerBlocked) {
    assert.equal(Model.evaluate(dynamic, { path: r, dynamicBlocked: [15] }).status, 'valid');
  }
  // Ignoring the dynamic obstacle is rejected, and forging an arbitrary or duplicate dynamic cell is uninterpretable
  assert.equal(Model.evaluate(dynamic, { path: [12, 8, 4, 5, 6, 2, 3], dynamicBlocked: [5] }).reason, 'dynamic_obstacle');
  assert.equal(Model.evaluate(dynamic, { path: [12, 13, 14, 15, 11, 7, 3], dynamicBlocked: [15] }).reason, 'dynamic_obstacle');
  assert.equal(Model.evaluate(dynamic, { path: [12, 13, 14, 15, 11, 7, 3], dynamicBlocked: [0] }).status, 'uninterpretable');
  assert.equal(Model.evaluate(dynamic, { path: [12, 13, 14, 15, 11, 7, 3], dynamicBlocked: [5, 15] }).status, 'uninterpretable');

  // Exhaustive reachability & zero-deadlock verification across different obstacle trigger moments (L = 2..6)
  const enumeratePrefixes = (blockedList, targetLen) => {
    const blockedSet = new Set(blockedList);
    const out = [];
    const walk = (p) => {
      if (p.length === targetLen) { out.push(p.slice()); return; }
      const tip = p[p.length - 1];
      if (tip === dynamic.goal) return;
      for (const delta of [-dynamic.cols, -1, 1, dynamic.cols]) {
        const next = tip + delta;
        if (next < 0 || next >= dynamic.rows * dynamic.cols) continue;
        const adj = Math.abs(Math.floor(tip / dynamic.cols) - Math.floor(next / dynamic.cols)) + Math.abs((tip % dynamic.cols) - (next % dynamic.cols)) === 1;
        if (!adj || blockedSet.has(next) || p.includes(next)) continue;
        walk([...p, next]);
      }
    };
    walk([dynamic.start]);
    return out;
  };
  for (const triggerLen of [2, 3, 4, 5, 6]) {
    const prefixes = enumeratePrefixes(dynamic.blocked, triggerLen);
    assert.ok(prefixes.length > 0, `Expected prefixes for triggerLen=${triggerLen}`);
    for (const prefix of prefixes) {
      if (prefix[prefix.length - 1] === dynamic.goal) continue;
      const block = Model.resolveDynamicBlock(dynamic, prefix, { triggerPathLength: triggerLen });
      assert.notEqual(block, null, `No safe dynamic block found for triggerLen=${triggerLen}, prefix=${prefix}`);
      assert.ok(!prefix.includes(block), `Dynamic block ${block} landed on active path ${prefix}`);
      assert.ok(block !== dynamic.start && block !== dynamic.goal && !dynamic.blocked.includes(block));
      assert.equal(Model.hasReachableRoute(dynamic, prefix, [block]), true, `Unsolvable state for ${prefix} with block ${block}`);
      const pops = Model.minBacktrackSteps(dynamic, prefix, [block]);
      assert.notEqual(pops, null);
      if (triggerLen === 3) {
        assert.ok(pops <= 1, `Default trigger L=3 should need <=1 backtrack step, got ${pops} for ${prefix} -> ${block}`);
        assert.ok(prefix.length - pops >= 2, `Default trigger L=3 must preserve progress (>=2 cells) for ${prefix} -> ${block}`);
      }
      const allValid = Model.enumerateRoutes(dynamic, { dynamicBlocked: [block] });
      assert.ok(allValid.length >= 2, `Expected >=2 valid alternative routes after block ${block}`);
      const keptPrefix = prefix.slice(0, prefix.length - pops);
      const matchingAlternative = allValid.find((r) => keptPrefix.every((cell, idx) => r[idx] === cell));
      assert.ok(matchingAlternative, `No valid alternative route preserves kept prefix ${keptPrefix} after block ${block}`);
      assert.equal(Model.evaluate(dynamic, { path: matchingAlternative, dynamicBlocked: [block] }).status, 'valid');
    }
  }

  // Aligned age-to-theme mapping (matches Panel V2: primary=10-12 -> desafia, middle=13-15 -> resuelve)
  assert.equal(Model.themeForAge('early'), 'explora');
  assert.equal(Model.themeForAge('junior'), 'explora');
  assert.equal(Model.themeForAge('primary'), 'desafia');
  assert.equal(Model.themeForAge('middle'), 'resuelve');
  assert.equal(Model.themeForAge('teen'), 'resuelve');
});

test('ObjectBoard spatial constraint variants accept all valid solutions, reject trivial corners, and use neutral Spanish', () => {
  // 1. Access + table adjacency (15 valid pairs; rejects bottom wall corners 20,21,23,24)
  const near = Model.define('ObjectBoard', { ageBand: 'junior', level: 1 });
  assert.equal(near.caseId, 'CP195-J1-13');
  assert.doesNotMatch(near.prompt, /\bhabíais\b|\bvuestr/i);
  const nearSols = Model.enumerateObjectSolutions(near);
  assert.equal(nearSols.length, 15);
  for (const pair of nearSols) {
    assert.equal(Model.evaluate(near, { added: pair, fixed: [...near.fixed] }).status, 'valid');
    assert.equal(Model.evaluate(near, { added: [pair[1], pair[0]], fixed: [...near.fixed] }).status, 'valid');
  }
  assert.equal(Model.evaluate(near, { added: [20, 24], fixed: [...near.fixed] }).reason, 'not_near_table');
  assert.equal(Model.evaluate(near, { added: [0] }).status, 'incomplete');
  assert.equal(Model.evaluate(near, { added: [0, 4, 10] }).reason, 'too_many_chairs');
  assert.equal(Model.evaluate(near, { added: [0, 0] }).reason, 'duplicate_position');
  for (const cell of near.door) {
    assert.equal(Model.evaluate(near, { added: [0, cell] }).reason, 'door_blocked');
  }
  for (const cell of near.fixed) {
    assert.equal(Model.evaluate(near, { added: [0, cell] }).reason, 'existing_chair_collision');
  }
  for (const cell of near.blocked.filter(c => !near.door.includes(c) && !near.fixed.includes(c))) {
    assert.equal(Model.evaluate(near, { added: [0, cell] }).reason, 'fixed_obstacle_collision');
  }
  assert.equal(Model.evaluate(near, { added: [0, 4], fixed: [5, 9, 15, 20] }).reason, 'existing_chairs_moved');

  // 2. Balanced tables (9 valid pairs: 1 left table + 1 right table)
  const bal = Model.define('ObjectBoard', { ageBand: 'junior', level: 2 });
  assert.equal(bal.caseId, 'CP195-J1-13-BAL');
  const balSols = Model.enumerateObjectSolutions(bal);
  assert.equal(balSols.length, 9);
  for (const pair of balSols) {
    assert.equal(Model.evaluate(bal, { added: pair, fixed: [...bal.fixed] }).status, 'valid');
  }
  assert.equal(Model.evaluate(bal, { added: [0, 10], fixed: [...bal.fixed] }).reason, 'tables_not_balanced');
  assert.equal(Model.evaluate(bal, { added: [4, 18], fixed: [...bal.fixed] }).reason, 'tables_not_balanced');

  // 3. Three guests with both tables & no squeeze between two fixed chairs (4 valid triples)
  const dist = Model.define('ObjectBoard', { ageBand: 'junior', level: 3 });
  assert.equal(dist.caseId, 'CP195-J1-13-DIST');
  assert.equal(dist.addCount, 3);
  const distSols = Model.enumerateObjectSolutions(dist);
  assert.equal(distSols.length, 4);
  for (const triple of distSols) {
    assert.equal(Model.evaluate(dist, { added: triple, fixed: [...dist.fixed] }).status, 'valid');
  }
  // Placing a chair at cell 10 (squeezed between fixed 5 and 15) is rejected
  assert.equal(Model.evaluate(dist, { added: [0, 10, 4], fixed: [...dist.fixed] }).reason, 'squeezed_between_chairs');
  // Placing all 3 on left table fails balance check
  assert.equal(Model.evaluate(dist, { added: [0, 10, 16], fixed: [...dist.fixed] }).reason, 'tables_not_balanced');

  // Locale neutrality across all 8 Spanish variants
  for (const def of [near, bal, dist]) {
    for (const country of Object.keys(Locale.labels)) {
      const localized = Locale.localizeItem({ id: def.caseId, q: def.prompt }, country, 'executive');
      assert.ok(localized.q.length > 20);
    }
  }
});

test('TryAndRevise strategy variants eliminate obvious widest-base shortcut and give causal feedback', () => {
  // 1. Zone trade-off (CP195-J1-07): 4 bases, only 'medium' is both stable and inside workbench zone
  const zone = Model.define('TryAndRevise', { ageBand: 'junior', level: 1 });
  assert.equal(zone.caseId, 'CP195-J1-07');
  assert.equal(Model.enumerateTowerSolutions(zone).length, 1);
  assert.equal(Model.simulateTower(zone, 'xnarrow').outcome, 'base_too_narrow');
  assert.equal(Model.simulateTower(zone, 'narrow').outcome, 'base_too_narrow');
  assert.equal(Model.simulateTower(zone, 'medium').outcome, 'valid');
  assert.equal(Model.simulateTower(zone, 'wide').outcome, 'base_exceeds_zone');
  // First-attempt valid recognition works without forcing an error
  const firstOk = Model.evaluate(zone, {
    selectedBaseId: 'medium',
    trials: [{ baseId: 'medium', stable: true }]
  });
  assert.equal(firstOk.status, 'valid');
  assert.equal(firstOk.reason, 'valid_first_attempt');
  // Picking widest base triggers zone-overflow error (not valid!)
  const wideFail = Model.evaluate(zone, {
    selectedBaseId: 'wide',
    trials: [{ baseId: 'wide', stable: false }]
  });
  assert.equal(wideFail.status, 'invalid');
  assert.equal(wideFail.reason, 'base_exceeds_zone');
  // Revising from wide overflow to medium succeeds as revised_after_observed_fall
  const revisedZone = Model.evaluate(zone, {
    selectedBaseId: 'medium',
    trials: [{ baseId: 'wide', stable: false }, { baseId: 'medium', stable: true }]
  });
  assert.equal(revisedZone.status, 'valid');
  assert.equal(revisedZone.reason, 'revised_after_observed_fall');

  // 2. Combined strategy: base + upper block order (2 valid combinations of 6)
  const ord = Model.define('TryAndRevise', { ageBand: 'junior', level: 2 });
  assert.equal(ord.caseId, 'CP195-J1-07-ORD');
  const ordSols = Model.enumerateTowerSolutions(ord);
  assert.equal(ordSols.length, 2);
  assert.equal(Model.simulateTower(ord, 'wide', 'narrow_middle').outcome, 'top_imbalance');
  assert.equal(Model.simulateTower(ord, 'narrow', 'wide_middle').outcome, 'base_too_narrow');
  assert.equal(Model.simulateTower(ord, 'medium', 'wide_middle').outcome, 'valid');
  assert.equal(Model.simulateTower(ord, 'wide', 'wide_middle').outcome, 'valid');
  const topFail = Model.evaluate(ord, {
    selectedBaseId: 'wide',
    selectedOrderId: 'narrow_middle',
    trials: [{ baseId: 'wide', orderId: 'narrow_middle', stable: false }]
  });
  assert.equal(topFail.reason, 'top_imbalance');

  // 3. Double constraint: base + upper order + workbench zone (2 valid combinations of 8)
  const eq = Model.define('TryAndRevise', { ageBand: 'junior', level: 3 });
  assert.equal(eq.caseId, 'CP195-J1-07-EQ');
  const eqSols = Model.enumerateTowerSolutions(eq);
  assert.equal(eqSols.length, 2);
  assert.equal(Model.simulateTower(eq, 'wide', 'wide_middle').outcome, 'base_exceeds_zone');
  assert.equal(Model.simulateTower(eq, 'medium', 'narrow_middle').outcome, 'top_imbalance');
  assert.equal(Model.simulateTower(eq, 'compact', 'wide_middle').outcome, 'valid');
  assert.equal(Model.simulateTower(eq, 'medium', 'wide_middle').outcome, 'valid');

  // Untested selection & forged trial checks
  assert.equal(Model.evaluate(eq, { selectedBaseId: 'compact', selectedOrderId: 'wide_middle', trials: [] }).reason, 'no_trials');
  assert.equal(Model.evaluate(eq, {
    selectedBaseId: 'compact', selectedOrderId: 'wide_middle',
    trials: [{ baseId: 'wide', orderId: 'wide_middle', stable: false }]
  }).reason, 'selection_not_tested');
  assert.equal(Model.evaluate(eq, {
    selectedBaseId: 'wide', selectedOrderId: 'wide_middle',
    trials: [{ baseId: 'wide', orderId: 'wide_middle', stable: true }]
  }).reason, 'trial_not_reproducible');
});

test('Editorial scope matrix does not force uncalibrated age/level pairs, keeps fail-closed gate, and removes title vertical bar', () => {
  // Uncalibrated slots are explicitly not supported rather than forced
  assert.equal(Model.isSupported('RouteBoard', { ageBand: 'early', level: 1 }), false);
  assert.equal(Model.isSupported('RouteBoard', { ageBand: 'teen', level: 1 }), false);
  assert.equal(Model.isSupported('ObjectBoard', { ageBand: 'middle', level: 1 }), false);
  assert.equal(Model.isSupported('ObjectBoard', { ageBand: 'teen', level: 2 }), false);
  assert.equal(Model.isSupported('TryAndRevise', { ageBand: 'middle', level: 1 }), false);
  assert.equal(Model.isSupported('TryAndRevise', { ageBand: 'primary', level: 3 }), false);
  assert.throws(() => Model.define('ObjectBoard', { ageBand: 'teen', level: 3 }), RangeError);
  assert.throws(() => Model.define('RouteBoard', { ageBand: 'unknown', level: 2 }), TypeError);
  assert.throws(() => Model.define('RouteBoard', { ageBand: 'junior', level: 4 }), TypeError);

  // available() returns only calibrated pilots for the chosen (age, level)
  assert.equal(Model.available({ area: 'executive', ageBand: 'junior', level: 2 }).length, 3);
  assert.equal(Model.available({ area: 'executive', ageBand: 'middle', level: 1 }).length, 1);
  assert.equal(Model.available({ area: 'executive', ageBand: 'teen', level: 1 }).length, 0);

  // Fail-closed review gate
  assert.equal(Model.enabled({ location: { hostname: 'gliax.app', search: '?visualPreview=1' }, LH_CONFIG: { staging: false } }), false);
  assert.equal(Model.enabled({ location: { hostname: '127.0.0.1', search: '' }, LH_CONFIG: { staging: false } }), false);
  assert.equal(Model.enabled({ location: { hostname: '127.0.0.1', search: '?visualPreview=1' }, LH_CONFIG: { staging: false } }), true);
  assert.equal(Model.enabled({ location: { hostname: 'gliax-staging.pages.dev', search: '' }, LH_CONFIG: { staging: true, r195VisualPreview: true } }), true);

  // Decorative vertical line before activity titles removed cleanly
  const redesignCss = fs.readFileSync(path.join('css', 'redesign-2026.css'), 'utf8');
  assert.doesNotMatch(redesignCss, /\.language-topic\{[^}]*border-left:\s*4px/i);
  const stylesCss = fs.readFileSync(path.join('css', 'styles.css'), 'utf8');
  assert.match(stylesCss, /#exerciseTopic\.language-topic\{[^}]*border-left:0!important/i);

  // All V3 RouteBoard assets and Lot 4B textures remain intact
  for (const file of ['parque.webp', 'plaza.webp', 'nocturno.webp', 'explora.png', 'desafia.png', 'resuelve.png']) {
    const full = path.join('assets', 'routeboard', file);
    assert.ok(fs.existsSync(full) && fs.statSync(full).size > 1000, `Missing asset ${full}`);
  }
  for (const file of ['room-floor.webp', 'tower-workbench.webp']) {
    const full = path.join('assets', 'visual', file);
    assert.ok(fs.existsSync(full) && fs.statSync(full).size > 1000, `Missing visual texture ${full}`);
  }

  // Phase 0: catalog() exposes all 9 calibrated draft variants for the private review gallery
  const cat = Model.catalog();
  assert.equal(cat.length, 9);
  for (const entry of cat) {
    assert.equal(entry.validationStatus, 'draft');
    assert.equal(entry.visualPreviewOnly, true);
    assert.ok(entry.scopes.length >= 1);
    const def = Model.define(entry.componentType, { ageBand: entry.defaultAgeBand, level: entry.defaultLevel });
    assert.equal(def.caseId, entry.caseId);
  }

  // Phase 0: Home V2 uses orderedAreas(), #printCognitive passes {professional:true}, and gallery section exists
  const appJs = fs.readFileSync(path.join('js', 'app.js'), 'utf8');
  assert.match(appJs, /function renderV2Panel\(\)\{[\s\S]*const subjects=orderedAreas\(ageData\(\)\.subjects\)/);
  assert.match(appJs, /WorksheetGenerator\.generate\(\[response\.items\],exportProfile,undefined,\{professional:true\}\)/);
  const indexHtml = fs.readFileSync('index.html', 'utf8');
  assert.ok(indexHtml.includes('id="r195VisualReviewBanner"'));
  assert.ok(indexHtml.includes('id="visualReviewGallery"'));
});
