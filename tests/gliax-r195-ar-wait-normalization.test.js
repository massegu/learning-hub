'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const routing=require('../js/gliax-r193-editorial-routing');
const rules=require('../js/gliax-r193-editorial-rule-batch');
const legacy=require('../js/gliax-r192-ar');

test('editorial routing accepts either wait or W in a no-go trial without changing A and B',()=>{
  const item=routing.get('AR193-B8-08','synthetic-qa-seed');
  const trials=routing.trials(item);
  assert.ok(trials.some(trial=>trial.expected==='W'),'fixture must include wait');
  assert.ok(trials.some(trial=>trial.expected==='A'),'fixture must include A');
  assert.ok(trials.some(trial=>trial.expected==='B'),'fixture must include B');
  const canonical=Object.fromEntries(trials.map(trial=>[trial.id,trial.expected]));
  const browser=Object.fromEntries(trials.map(trial=>[trial.id,trial.expected==='W'?'wait':trial.expected]));
  assert.equal(routing.grade(item,canonical).status,'correct');
  assert.equal(routing.grade(item,browser).status,'correct');
  const wrong={...browser};
  const actionTrial=trials.find(trial=>trial.expected==='A'||trial.expected==='B');
  wrong[actionTrial.id]=actionTrial.expected==='A'?'B':'A';
  assert.equal(routing.grade(item,wrong).status,'incorrect');
  const commission={...browser};
  commission[trials.find(trial=>trial.expected==='W').id]='A';
  assert.equal(routing.grade(item,commission).status,'incorrect');
});

test('routing aliases remain valid across every editorial no-go case',()=>{
  let checked=0;
  for(const id of routing.ids()){
    const item=routing.get(id,'synthetic-qa-seed');
    const events=routing.trials(item);
    if(!events.some(event=>event.expected==='W'))continue;
    checked++;
    const answers=Object.fromEntries(events.map(event=>[
      event.id,event.expected==='W'?'wait':event.expected
    ]));
    assert.equal(routing.grade(item,answers).status,'correct',id);
  }
  assert.ok(checked>=10,'expected a representative editorial wait pool');
});

test('other AR graders keep wait and A/B semantics unchanged',()=>{
  const batch=rules.get('AR193-B3-04');
  const evaluated=rules.evaluate(batch);
  const responses=Object.fromEntries(evaluated.map(event=>[event.id,event.expected]));
  assert.equal(rules.grade(batch,responses).status,'correct');
  const historical=legacy.getRuleAction('AR08','synthetic-qa-seed');
  const history=legacy.evaluateRuleTrials(historical).filter(event=>!event.changeEvent);
  const historicalResponses=Object.fromEntries(history.map(event=>[event.id,event.expectedAction]));
  assert.equal(legacy.gradeRuleAction(historical,historicalResponses).status,'correct');
});
