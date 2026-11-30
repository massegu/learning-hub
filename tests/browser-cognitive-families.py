"""Authenticated browser coverage for the six active cognitive families, persistence and print."""
import importlib.util,threading,os,tempfile,zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from browser_support import workspace,ROOT, area, training_areas, wait_for_area
spec=importlib.util.spec_from_file_location('review',ROOT/'tools/review-preview.py');review=importlib.util.module_from_spec(spec);spec.loader.exec_module(review)
server=review.ReviewServer(('127.0.0.1',0),review.prepare());threading.Thread(target=server.serve_forever,daemon=True).start()
proof=Path(os.environ['GLIAX_AC_CAPTURAS']) if os.environ.get('GLIAX_AC_CAPTURAS') else None
try:
 with sync_playwright() as p,tempfile.TemporaryDirectory() as tmp:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else p.chromium.executable_path),args=['--no-sandbox']);page=browser.new_page(viewport={'width':1440,'height':1050});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  # A virtual clock freezes requestAnimationFrame until explicitly advanced.
  # All wait_for_function checks below must therefore poll by time, not RAF.
  page.goto(f'http://127.0.0.1:{server.server_port}',wait_until='networkidle');page.wait_for_selector('#profileSelect',state='attached');page.clock.install()
  page.evaluate('''()=>{window.__saves=0;window.__savedResults=[];window.__current=null;window.__mountedCognitive=null;window.__mountRevision=0;window.__requestRevision=0;const save=LearningAPI.saveResult;LearningAPI.saveResult=(id,row)=>{if(row.itemId?.startsWith('cognitive-v')){window.__saves++;window.__savedResults.push(structuredClone(row));}return save(id,row);};const request=LearningAPI.requestContent;LearningAPI.requestContent=async body=>{window.__requestRevision++;const response=await request(body);window.__current=response.items?.[0];window.__lastPayload=body;return response;};const mount=CognitiveRenderer.mount;CognitiveRenderer.mount=(item,ui)=>{const stop=mount(item,ui);window.__mountedCognitive=item;window.__mountRevision++;return stop;};}''')
  def open_level_options():
   options=page.locator('#activityOptions')
   if not options.evaluate('(element)=>element.open'):options.locator('summary').click()
  for age in ['early','junior','primary','middle','teen']:
   workspace(page).locator('#profileSelect').select_option(age);reading_domain={'middle':'literacy','primary':'literacy','teen':'literacy'}.get(age,'reading');wait_for_area(page, reading_domain);area(page, reading_domain).click();assert not page.locator('#cognitiveMode').is_visible();area(page, 'executive').click()
   page.locator('#cognitiveFamilyModes [data-cognitive-family="rules"]').click()
   page.wait_for_function('()=>window.__mountedCognitive?.cognitiveTask?.kind==="ruleDiscovery"',polling=100)
   for level in [1,2,3]:
    for kind in ['rules','words','deduction','change','information','contradiction']:
     family_domain=({'middle':'middleLanguage','teen':'teenLanguage'}.get(age,'language') if kind=='words' else 'attention' if kind=='contradiction' else 'executive')
     area(page, family_domain).click()
     open_level_options()
     # Level changes await persist() before starting their exercise request.
     # Do not click a family while that delayed handler can still start a
     # competing load after the family request.
     level_selector=page.locator('#exerciseLevelSelect')
     current_level=level_selector.input_value()
     if current_level!=str(level):
      request_before_level=page.evaluate('__requestRevision')
      level_selector.select_option(str(level))
      page.wait_for_function('(baseline)=>window.__requestRevision>baseline',
        arg=request_before_level,polling=100,timeout=10000)
     baseline=page.evaluate('__mountRevision')
     if kind=='words':page.locator('#wordFitMode').click()
     else:page.locator(f'#cognitiveFamilyModes [data-cognitive-family="{kind}"]').click()
     page.wait_for_function("""({kind,level,baseline})=>
       window.__mountRevision>baseline &&
       window.__mountedCognitive?.type==='cognitiveTask' &&
       window.__mountedCognitive.level===level &&
       window.__mountedCognitive.cognitiveTask.kind===(kind==='rules'?'ruleDiscovery':kind)
     """,arg={'kind':kind,'level':level,'baseline':baseline},polling=100)
     item=page.evaluate('__mountedCognitive');task=item['cognitiveTask'];before=page.evaluate('__saves')
     if kind=='rules':
      assert task['kind']=='ruleDiscovery'
      assert task['cognitiveContract']=='inductive_hypothesis_testing'
      # The mount hook is authoritative; verify visible hypotheses correspond
      # exactly to the mounted cognitive item before interacting.
      expected_labels=[h['label'] for h in task['hypotheses']]
      # Assert directly on the DOM; installed virtual clocks can stall JS polling.
      try:
       expect(page.locator('#exerciseOptions .r194-rule-options button')).to_have_text(expected_labels,timeout=5000)
      except Exception as error:
       diagnostic=page.evaluate("""() => ({
         mounted:{id:window.__mountedCognitive?.id,
           kind:window.__mountedCognitive?.cognitiveTask?.kind,
           level:window.__mountedCognitive?.level,
           hypothesisLabels:window.__mountedCognitive?.cognitiveTask?.hypotheses?.map(h=>h.label)},
         request:{id:window.__current?.id,kind:window.__current?.cognitiveTask?.kind},
         revision:window.__mountRevision,
         renderedOptions:[...document.querySelectorAll('#exerciseOptions .r194-rule-options button')].map(b=>b.textContent),
         optionMarkup:document.querySelector('#exerciseOptions')?.innerHTML.slice(0,2000),
         prompt:document.querySelector('#exercisePrompt')?.textContent,
         pageErrors:window.__r192PageErrors||[]
       })""")
       raise AssertionError(f'R19.4 rule rendering mismatch: age={age} level={level} '+str(diagnostic)) from error
      assert page.locator('.r194-rule-group').count()==2
      assert page.locator('#printCognitive').count()==0
     else:
      assert page.locator('#printCognitive').count()==1
      page.locator('.cognitive-area').get_by_role('button',name='Empezar',exact=True).press('Enter')
     assert page.evaluate('__lastPayload.client_revision')==19
     if kind=='rules':
      # Inductive discovery is not the former timed go/no-go family.
      # Require evidence before the final choice and verify transfer of learning.
      assert len(task['examples'])>=3
      assert page.locator('.r194-rule-sample').count()==2
      for _ in range(len(task['examples'])-2):
       page.get_by_role('button',name='Ver otro ejemplo',exact=True).click()
      assert page.locator('.r194-rule-sample').count()==len(task['examples'])
      correct=next(h['label'] for h in task['hypotheses'] if h['id']==task['correctId'])
      page.get_by_role('button',name=correct,exact=True).click()
      page.get_by_role('button',name='Comprobar mi idea',exact=True).click()
      assert page.locator('.gliax-instruction').last.inner_text()=='¿Este dibujo cumple la regla?'
      page.get_by_role('button',name='Sí' if task['transfer']['belongs'] else 'No',exact=True).click()
     elif kind=='words':
      if age in ['early','junior'] and level<=2:
       valid=page.evaluate('(item)=>CognitiveFamilies.wordChoices(item).filter(word=>CognitiveFamilies.wordFits(word,item.cognitiveTask))',item)
       for word in valid:page.locator('.cognitive-word-choice input').filter(visible=True).evaluate_all('(fields,word)=>fields.find(field=>field.value===word).click()',word)
       page.get_by_role('button',name='Comprobar selección').click()
      else:
       page.locator('#cognitiveWord').fill('inexistente xyz')
       page.get_by_role('button',name='Comprobar palabra',exact=True).click()
       assert 'No puedo comprobar esta palabra automáticamente' in page.locator('.cognitive-status').inner_text()
       assert page.evaluate('__saves')==before
       page.locator('#cognitiveWord').fill(task['answer'][0].upper());page.get_by_role('button',name='Comprobar palabra',exact=True).click()
     elif kind=='deduction':
      for _ in range(len(task['clues'])-1):page.locator('.cognitive-area').get_by_role('button',name='Ver siguiente pista',exact=True).click()
      target=int(task['answer'][0][1:])
      for index in range(len(task['candidates'])):
       if index!=target:page.locator('.cognitive-area').get_by_role('button',name=f'Tachar tarjeta {index+1}',exact=True).click()
      assert page.locator('.cognitive-candidate.cognitive-answer-correct').count()==1
     elif kind=='change':
      page.locator('.cognitive-area').get_by_role('button',name=task['replacement'],exact=True).click()
      for step in task['answer']:page.locator('.cognitive-choices').get_by_role('button',name=step,exact=True).click()
      page.locator('.cognitive-area').get_by_role('button',name='Comprobar plan',exact=True).click()
     else:
      for answer in task['answer']:page.locator(f'.cognitive-fact input[value={answer}]').check()
      page.locator('.cognitive-area').get_by_role('button',name='Comprobar',exact=True).click()
     assert 'ok' in page.locator('#exerciseFeedback').get_attribute('class'),(age,kind,level,page.locator('#exerciseFeedback').inner_text())
     assert page.locator('.cognitive-solution').count()==0
     if kind!='rules':assert page.locator('.cognitive-answer-correct').count()>0
     if kind=='change':assert page.locator('.cognitive-plan-step-changed').count()>0
     assert page.evaluate('__saves')==before+1
     assert page.locator('#exerciseNext').is_visible()
     page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(age,kind,level)
     page.set_viewport_size({'width':1440,'height':1050})
     if proof and age=='teen' and level==2:page.locator('#exercise').screenshot(path=str(proof/(kind+'.png')))
     if age=='teen' and level==2 and kind!='rules':
      with page.expect_download() as dl:page.locator('#printCognitive').click()
      file=Path(tmp)/(kind+'.docx');dl.value.save_as(file)
      expected_q=page.evaluate('(item)=>CognitiveFamilies.printable(item).question',item)
      with zipfile.ZipFile(file) as z:assert expected_q[:25] in z.read('word/document.xml').decode()
  # Removed modalities do not reappear in the controls or the active bank.
  area(page, 'executive').click()
  assert page.locator('#cognitiveFamilyModes [data-cognitive-family="wait"]').count()==0
  assert page.evaluate('CognitiveFamilies.pool("teen","executive",1).every(it=>it.cognitiveTask.kind!=="guidedWait")')
  assert not errors,errors
  # The six currently supported families remain available; no guided-wait results are produced.
  workspace(page).locator('#navMenu [data-section="progress"]').click()
  assert 'Espera guiada ·' not in page.locator('body').inner_text()
  browser.close();print('PASS: 90 authenticated tasks across six current cognitive families, inductive rule discovery, no guided-wait mode, word review, 390px layouts, saved results and Word export')
finally:server.shutdown();server.server_close()
