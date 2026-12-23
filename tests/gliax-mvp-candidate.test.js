'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');

function loadApi(config, hostname) {
  const client = {
    auth: { getSession: async () => ({ data: { session: null } }) },
    from: () => ({ select: () => ({ single: async () => ({ data: null, error: null }) }) })
  };
  let created = 0;
  const ctx = {
    structuredClone,
    LH_CONFIG: config,
    location: hostname ? { hostname, origin: 'https://' + hostname, pathname: '/' } : { hostname: '', origin: '', pathname: '/' },
    supabase: {
      createClient() {
        created++;
        return client;
      }
    }
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/api.js'), 'utf8'), ctx, { filename: 'js/api.js' });
  return { api: ctx.LearningAPI, created };
}

test('environment guard blocks production config on Cloudflare Pages preview and staging hosts', () => {
  const prodConfig = {
    environment: 'production',
    supabaseUrl: 'https://example-prod.supabase.co',
    supabaseKey: 'sb_publishable_example_prod'
  };
  for (const host of [
    'release-gliax-mvp-enero-2027-candidate.learning-hub-5n9.pages.dev',
    'pruebas.learning-hub-5n9.pages.dev',
    'ab35d33a.learning-hub-5n9.pages.dev',
    'gliax-staging.pages.dev',
    'staging.gliax.es',
    'preview.gliax.es',
    'qa.gliax.es'
  ]) {
    assert.throws(
      () => loadApi(prodConfig, host),
      /GLIAX ENV GUARD/,
      `expected ${host} to refuse production config`
    );
  }
  assert.throws(
    () => loadApi({ ...prodConfig, staging: true }, 'learning-hub-5n9.pages.dev'),
    /GLIAX ENV GUARD/
  );
});

test('environment guard allows canonical production host and properly built staging config', () => {
  const prodConfig = {
    environment: 'production',
    productionOrigin: 'https://example-prod.supabase.co',
    supabaseUrl: 'https://example-prod.supabase.co',
    supabaseKey: 'sb_publishable_example_prod'
  };
  assert.equal(loadApi(prodConfig, 'learning-hub-5n9.pages.dev').created, 1);
  assert.equal(loadApi(prodConfig, 'app.gliax.es').created, 1);
  assert.equal(loadApi(prodConfig, '127.0.0.1').created, 1);

  const stagingConfig = {
    staging: true,
    supabaseUrl: 'https://wejcfaralctolzxjbcil.supabase.co',
    supabaseKey: 'sb_publishable_synthetic_staging'
  };
  assert.equal(loadApi(stagingConfig, 'gliax-staging.pages.dev').created, 1);
  assert.equal(loadApi(stagingConfig, 'preview.learning-hub-5n9.pages.dev').created, 1);

  const overriddenStaging = {
    ...prodConfig,
    staging: true,
    supabaseUrl: 'https://wejcfaralctolzxjbcil.supabase.co'
  };
  assert.equal(loadApi(overriddenStaging, 'gliax-staging.pages.dev').created, 1);
});

test('MVP candidate keeps verifiable bank copy, V2 panel, preserved modules, and experimental flags OFF', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const config = fs.readFileSync(path.join(ROOT, 'js/config.js'), 'utf8');

  assert.doesNotMatch(html, /más de 800 actividades/i);
  assert.match(html, /<span class="bank-size-hint">Actividades graduadas por edad y nivel<\/span>/);

  // Panel V2 integrated; rejected Design System Package A excluded.
  assert.match(html, /css\/gliax-v2-panel\.css/);
  assert.match(html, /js\/gliax-v2-panel\.js/);
  assert.doesNotMatch(html, /css\/gliax-foundations\.css/);

  // Preserved core banks and R19.2-R19.5 modules remain wired.
  for (const asset of [
    'js/early-content.js',
    'js/functional-content.js',
    'js/cognitive-families.js',
    'js/gliax-r192-practice.js',
    'js/gliax-r193-digital.js',
    'js/gliax-r193-editorial.js',
    'js/gliax-r194-rule-discovery.js',
    'js/gliax-r195-antirepetition.js'
  ]) {
    assert.ok(html.includes(asset), `missing expected module ${asset} in index.html`);
  }

  // Experimental flags stay OFF in source config.
  assert.doesNotMatch(config, /r195AntiRepetition\s*:\s*true/);
  assert.doesNotMatch(config, /r193Longitudinal\s*:\s*true/);
  assert.doesNotMatch(config, /r192Practice\s*:\s*true/);
  assert.match(config, /environment\s*:\s*["']production["']/);
});
