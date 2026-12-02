"""GLIAX Package A: real Chromium visual acceptance with synthetic profiles only.

Uses the local review-preview server. Never contacts hosted Supabase or Cloudflare.
Screenshots are CI artifacts, not deployments or editorial validation.
"""
import importlib.util
import os
import tempfile
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from browser_support import ROOT, workspace, area, wait_for_area

spec=importlib.util.spec_from_file_location('review',ROOT/'tools/review-preview.py')
review=importlib.util.module_from_spec(spec)
spec.loader.exec_module(review)
server=review.ReviewServer(('127.0.0.1',0),review.prepare())
threading.Thread(target=server.serve_forever,daemon=True).start()

proof=Path(os.environ.get('GLIAX_DESIGN_A_CAPTURES') or tempfile.mkdtemp(prefix='gliax-design-a-'))
proof.mkdir(parents=True,exist_ok=True)
browsers=[]
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or
       ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else p.chromium.executable_path),
       args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
  errors=[]
  page.on('pageerror',lambda error: errors.append(str(error)))
  page.goto(f'http://127.0.0.1:{server.server_port}',wait_until='networkidle')
  expect(page.locator('#profileSelect')).to_be_visible()

  colors={}
  for band in ['early','junior','teen']:
   workspace(page).locator('#profileSelect').select_option(band)
   page.wait_for_function('(band)=>document.querySelector("#appShell").dataset.ageRoute===band',arg=band,polling=100)
   shell=page.locator('#appShell')
   colors[band]=shell.evaluate('(e)=>getComputedStyle(e).getPropertyValue("--gx-age-icon-bg").trim()')
   assert colors[band] and colors[band]!='',band

   # Professional chrome: capture both desktop and responsive layouts.
   for width in [1440,390]:
    page.set_viewport_size({'width':width,'height':1000})
    expect(page.locator('#appShell')).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'),(band,width,'home overflow')
    page.screenshot(path=str(proof/f'{band}-home-{width}.png'),full_page=True)

   page.set_viewport_size({'width':1440,'height':1000})
   workspace(page).locator('#navMenu [data-section="training"]').click()
   expect(page.locator('#training')).to_be_visible()
   page.screenshot(path=str(proof/f'{band}-training-1440.png'),full_page=True)

   area(page,'executive').click()
   expect(page.locator('#exercise')).to_be_visible()
   expect(page.locator('#exercisePrompt')).not_to_be_empty()
   page.screenshot(path=str(proof/f'{band}-exercise-1440.png'),full_page=True)

  assert len(set(colors.values()))==3,('age tokens do not vary',colors)
  assert not errors,errors
  print('PASS: Package A browser 3 synthetic age bands, age tokens, professional home/training/exercise and 390px overflow')
  print('SCREENSHOTS:',str(proof))
  browser.close()
finally:
 server.shutdown()
 server.server_close()
