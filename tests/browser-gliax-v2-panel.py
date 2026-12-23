"""GLIAX V2 professional dashboard: browser QA with synthetic profiles only.

Local review server, no production credentials / Supabase access.
"""
import importlib.util
import os
import tempfile
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from browser_support import ROOT, workspace
spec=importlib.util.spec_from_file_location('review',ROOT/'tools/review-preview.py')
review=importlib.util.module_from_spec(spec);spec.loader.exec_module(review)
server=review.ReviewServer(('127.0.0.1',0),review.prepare())
threading.Thread(target=server.serve_forever,daemon=True).start()
proof=Path(os.environ.get('GLIAX_V2_CAPTURES') or tempfile.mkdtemp(prefix='gliax-v2-'))
proof.mkdir(parents=True,exist_ok=True)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else p.chromium.executable_path),args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1440,'height':940},device_scale_factor=1)
  errors=[]
  page.on('pageerror',lambda error:errors.append(str(error)))
  page.goto(f'http://127.0.0.1:{server.server_port}',wait_until='networkidle')
  expect(page.locator('#v2ProfessionalPanel .v2-dashboard')).to_be_visible()
  assert page.locator('#v2ProfessionalPanel .v2-profile').count()==4
  assert page.locator('#v2ProfessionalPanel .v2-profile-more').count()==1
  assert page.locator('#v2ProfessionalPanel .v2-profile-add').count()==0
  assert page.locator('#v2ProfessionalPanel .v2-action-icon svg').count()==3
  assert page.locator('#signOutBtn').count()==1
  assert page.locator('#signOutBtn').evaluate('(e)=>!e.closest("details")'), 'sign out must stay outside settings dropdown'
  assert page.locator('.topbar').is_hidden(), 'home topbar must not duplicate active profile'
  assert page.locator('#v2ProfessionalPanel .v2-footer-tile').count()==2
  assert page.locator('#v2ProfessionalPanel [data-v2-action="session"]').count()==2
  assert page.locator('#v2ProfessionalPanel').get_by_text('Novedades').count()==0
  assert page.locator('#v2ProfessionalPanel').get_by_text('Sesiones planificadas').count()==0
  assert page.locator('#v2ProfessionalPanel').get_by_text('Progreso global').count()==0
  assert page.locator('#v2ProfessionalPanel').get_by_text('+12 %').count()==0
  # The top-level desktop layout has exactly two main columns, then footer band.
  n=page.locator('#v2ProfessionalPanel .v2-workspace-grid').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").length')
  assert n==2,('expected two main columns',n)
  for age in ['early','junior','primary','middle','teen']:
   workspace(page).locator('#profileSelect').select_option(age)
   expect(page.locator('.v2-active-profile strong')).to_have_text({'early':'Sol','junior':'Alex','primary':'Luis','middle':'Clara','teen':'Nora'}[age])
   expect(page.locator('#v2ProfessionalPanel .v2-dashboard')).to_be_visible()
   page.wait_for_function('()=>["ready","error","empty","independent"].includes(document.querySelector("#v2ProfessionalPanel .v2-dashboard")?.dataset.recentStatus)',timeout=15000)
   if age in ['early','junior']:
    assert page.locator('.v2-profile.is-active .v2-avatar svg').count()==1
   else:
    assert page.locator('.v2-profile.is-active .v2-avatar svg').count()==0
   assert page.locator('meta[name="theme-color"]').get_attribute('content').upper()=='#19243A'
   # Return from the QA helper's expanded account menu to a genuine default
   # professional dashboard before taking presentation screenshots.
   page.evaluate("""()=>{
    const tools=document.querySelector('.account-tools');
    if(tools) tools.open=false;
    const shell=document.querySelector('#appShell');
    if(shell) shell.classList.remove('mobile-nav-open');
    const toggle=document.querySelector('#workspaceMenu');
    if(toggle) toggle.setAttribute('aria-expanded','false');
   }""")
   for width in [1440,768,390]:
    page.set_viewport_size({'width':width,'height':940})
    expect(page.locator('.v2-dashboard')).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+1'),(age,width,'horizontal overflow')
    page.screenshot(path=str(proof/f'{age}-home-{width}.png'),full_page=True)
   # 320px with enlarged text is a supported accessibility layout,
   # including long profile identifiers and the lower information band.
   page.evaluate("document.documentElement.style.fontSize='20px'")
   page.set_viewport_size({'width':320,'height':844})
   assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+1'),(age,'320px at 20px font',page.evaluate('document.documentElement.scrollWidth'))
   page.screenshot(path=str(proof/f'{age}-home-320-large-type.png'),full_page=True)
   page.evaluate("document.documentElement.style.fontSize=''")
   page.set_viewport_size({'width':1440,'height':940})
  # Select a profile using the new tiles: changes persistent profile, not only label.
  page.locator('.v2-profile[data-v2-profile="junior"]').click()
  expect(page.locator('.v2-active-profile strong')).to_have_text('Alex')
  assert page.locator('#profileSelect').input_value()=='junior'
  # Explicit controls route to existing implementation, without fabricating a planner calendar.
  page.locator('.v2-actions [data-v2-action="session"]').click()
  expect(page.locator('#sessionBuilder')).to_be_visible()
  workspace(page).locator('#navMenu [data-section="home"]').click()
  page.locator('.v2-actions [data-v2-action="worksheets"]').click()
  expect(page.locator('#homework')).to_be_visible()
  workspace(page).locator('#navMenu [data-section="home"]').click()
  page.locator('.v2-footer-tile[data-v2-action="progress"]').click()
  expect(page.locator('#progress')).to_be_visible()
  workspace(page).locator('#navMenu [data-section="home"]').click()
  # A navigable area must not be a decorative card.
  area=page.locator('.v2-area').first
  area.click()
  expect(page.locator('#exercise')).to_be_visible()
  assert not errors,errors
  print('PASS: GLIAX V2 dashboard 1440/768/390/320; 5 synthetic age bands; v16 theme-color; profile switching; true routes; 2-column structure; no fictional data')
  print('Visual artifacts:',proof)
  browser.close()
finally:
 server.shutdown();server.server_close()
