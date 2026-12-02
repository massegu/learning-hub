'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(root,'css/gliax-foundations.css'), 'utf8');
const html = fs.readFileSync(path.join(root,'index.html'), 'utf8');
const baseline = fs.readFileSync(path.join(root,'css/gliax-theme.css'), 'utf8');

function contrast(foreground, background) {
  function luminance(hex) {
    const channels=hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255);
    const linear=channels.map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
    return linear[0]*0.2126+linear[1]*0.7152+linear[2]*0.0722;
  }
  const a=luminance(foreground), b=luminance(background);
  return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
}

test('age-aware foundations are loaded after the historical brand stylesheet',()=>{
  const brand=html.indexOf('css/gliax-theme.css');
  const foundations=html.indexOf('css/gliax-foundations.css');
  const cognitive=html.indexOf('css/gliax-r194-rule-discovery.css');
  assert.ok(brand>0 && foundations>brand && cognitive>foundations);
  assert.equal(html.split('css/gliax-foundations.css').length-1,1);
});

test('professional call to action uses accessible text contrast',()=>{
  assert.ok(contrast('#ffffff','#b91f66')>=4.5,'white on primary action must pass AA');
  assert.ok(contrast('#ffffff','#a91f65')>=4.5,'white on hover action must pass AA');
  assert.ok(contrast('#ffffff','#e6338b')<4.5,
    'brand fuchsia is decorative, not a button background with white text');
});

test('every configured GLIAX age band has a presentation token context',()=>{
  for(const band of ['early','junior','primary','middle','teen']){
    assert.ok(css.includes('data-age-route="'+band+'"'),'missing age band '+band);
  }
  assert.ok(css.includes('--gx-age-icon-bg:'));
  assert.ok(css.includes('--gx-age-frame:'));
});

test('foundation styles cannot recolor or reinterpret cognitive stimuli',()=>{
  assert.doesNotMatch(css,/#[a-zA-Z]*exercise\b|\.r192-(?:rule|response|choice)|\.option-btn|\.exercise-option|\.stimulus|\.r194-rule/);
  assert.doesNotMatch(css,/\b(?:animation-duration|transition-duration)\s*:/);
  assert.match(baseline,/\.r192-rule-glyph\[data-color="rojo"\]/);
  assert.match(baseline,/\.r192-rule-glyph\[data-color="azul"\]/);
});

test('responsive and keyboard support remain in the design baseline',()=>{
  assert.match(css,/:focus-visible/);
  assert.match(css,/prefers-reduced-motion:\s*reduce/);
  assert.match(css,/--gx-control-min-size:\s*44px/);
});
