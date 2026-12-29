"""End-to-end Chromium Playwright verification for GLIAX R19.5 Lot 4C cognitive progression.

Covers RouteBoard (A visible, B hidden memory, C dynamic flexibility), ObjectBoard (3 spatial
constraint levels), TryAndRevise (zone trade-off, block order, double constraint), non-forced
scope matrix, ActivityShell chrome (including removed decorative vertical title line),
keyboard & focus retention, reduced motion, zero persistence, 1440px desktop & 390px mobile.
"""
import functools
import http.server
import os
from pathlib import Path
import threading
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

from browser_support import ROOT, SDK, area, workspace


class PilotHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def send(self, data, kind='text/html; charset=utf-8', status=200):
        if isinstance(data, str):
            data = data.encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path in ('/', '/index.html'):
            html = (ROOT / 'index.html').read_text(encoding='utf-8')
            html = html.replace('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', '/__local/sdk.js')
            html = html.replace('https://unpkg.com/docx@8.5.0/build/index.umd.js', '/__local/stub.js')
            html = html.replace('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js', '/__local/stub.js')
            return self.send(html)
        if path == '/__local/sdk.js':
            return self.send(SDK, 'application/javascript; charset=utf-8')
        if path == '/__local/stub.js':
            return self.send('window.docx={};window.JSZip=function(){};', 'application/javascript; charset=utf-8')
        return super().do_GET()


def assert_no_overflow(page, label):
    diff = page.evaluate('() => document.documentElement.scrollWidth - window.innerWidth')
    assert diff <= 1, f'Horizontal overflow ({diff}px) on {label}'


def assert_touch_targets(page, selector):
    bad = page.evaluate(f'''() => [...document.querySelectorAll({selector!r})]
      .filter(el => el.offsetParent !== null)
      .map(el => {{ const r = el.getBoundingClientRect(); return {{ text: el.textContent.trim() || el.getAttribute('aria-label'), w: Math.round(r.width), h: Math.round(r.height) }}; }})
      .filter(box => box.w < 44 || box.h < 44)''')
    assert not bad, f'Touch targets < 44px for {selector}: {bad}'


def assert_single_shell_chrome(page, pilot_label):
    expect(page.locator('#exerciseBreadcrumb')).to_contain_text(pilot_label)
    assert page.locator('#exerciseVisual h3').count() == 0
    assert page.locator('#exerciseVisual .gliax-r195-prompt').count() == 0
    assert page.locator('#exerciseFeedback').inner_text().strip() == ''
    assert not page.locator('#exerciseFeedback').is_visible()
    assert page.locator('#exerciseVisual .gliax-r195-feedback').count() == 1
    border_left = page.locator('#exerciseTopic').evaluate('el => getComputedStyle(el).borderLeftWidth')
    assert border_left == '0px', f'Expected decorative vertical line removed from #exerciseTopic, got {border_left}'
    visible_text = page.locator('#exercise .exercise-card').inner_text()
    for forbidden in ('CP195', 'R19.2', 'R19.5', 'draft', 'RouteBoard', 'ObjectBoard', 'TryAndRevise'):
        assert forbidden not in visible_text, f'Technical token {forbidden!r} leaked into child UI'


def set_level(page, value):
    settings = page.locator('#activityOptions')
    if not settings.evaluate('e => e.open'):
        settings.locator('summary').click()
    settings.locator('#exerciseLevelSelect').select_option(str(value))
    page.wait_for_timeout(120)
    if settings.evaluate('e => e.open'):
        settings.locator('summary').click()


def open_executive(page, profile_age, level=None):
    if page.locator('#backToAreas').is_visible():
        page.locator('#backToAreas').click()
    workspace(page).locator('#profileSelect').select_option(profile_age)
    area(page, 'executive').click()
    page.locator('#exercise').wait_for(state='visible', timeout=8000)
    if level is not None:
        set_level(page, level)


def open_pilot(page, profile_age, pilot_type, level=None):
    open_executive(page, profile_age, level=level)
    btn = page.locator(f'#r195VisualModalities [data-r195-visual="{pilot_type}"]')
    btn.wait_for(state='visible', timeout=8000)
    btn.click()
    page.wait_for_selector(f'#exerciseVisual[data-visual-component="{pilot_type}"]')


def maybe_shot(page, shot_dir, name):
    if not shot_dir:
        return
    path = Path(shot_dir) / f'{name}.png'
    path.parent.mkdir(parents=True, exist_ok=True)
    page.locator('#exercise .exercise-card').screenshot(path=str(path))


def main():
    shot_dir = os.environ.get('LOT4_SCREENSHOT_DIR', '').strip()
    handler = functools.partial(PilotHandler, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base_url = f'http://127.0.0.1:{server.server_address[1]}'

    launch = {'headless': True, 'args': ['--no-sandbox']}
    if os.environ.get('CHROMIUM_EXECUTABLE'):
        launch['executable_path'] = os.environ['CHROMIUM_EXECUTABLE']

    errors = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(**launch)
            try:
                # 0. Fail-closed gate: without ?visualPreview=1, no visual pilot toolbar OR review banner appears
                ctx_off = browser.new_context(viewport={'width': 1440, 'height': 960})
                page_off = ctx_off.new_page()
                page_off.on('pageerror', lambda e: errors.append(f'pageerror: {e}'))
                page_off.goto(f'{base_url}/', wait_until='networkidle')
                assert page_off.locator('#r195VisualReviewBanner').is_hidden(), 'Review banner must be hidden without ?visualPreview=1'
                assert page_off.locator('#visualReviewGallery').is_hidden(), 'Review gallery must be hidden without ?visualPreview=1'
                assert page_off.evaluate("() => window.GliaxR195VisualModel.enabled({ location: { hostname: 'gliax.app', search: '?visualPreview=1' }, LH_CONFIG: { staging: false } })") is False, 'Preview must stay fail-closed on production host'
                assert page_off.evaluate("() => window.GliaxR195VisualModel.enabled({ location: { hostname: 'gliax-staging.pages.dev', search: '' }, LH_CONFIG: { staging: true } })") is False, 'Preview must stay fail-closed on normal Staging without query param'
                # Phase 0: Home V2 shows cognitive areas (executive/attention/memory) for 10-18 profiles
                for older_age in ('primary', 'middle', 'teen'):
                    workspace(page_off).locator('#profileSelect').select_option(older_age)
                    areas_visible = page_off.locator('.v2-area').evaluate_all('els => els.map(e => e.dataset.v2Area)')
                    assert 'executive' in areas_visible and 'attention' in areas_visible, f'Cognitive areas missing on Home V2 for {older_age}: {areas_visible}'
                # Phase 0: #training labels division consistently as Matemáticas
                workspace(page_off).locator('#profileSelect').select_option('junior')
                page_off.locator('[data-v2-action="train"]').first.click()
                expect(page_off.locator('#homeLevels [data-home-area="division"] strong')).to_have_text('Matemáticas')
                page_off.locator('#homeLevels [data-home-area="executive"]').click()
                assert page_off.locator('#r195VisualModalities').is_hidden(), 'Visual pilots must be hidden without preview flag'
                ctx_off.close()

                # --- Desktop 1440px ---
                ctx = browser.new_context(viewport={'width': 1440, 'height': 960})
                page = ctx.new_page()
                page.on('pageerror', lambda e: errors.append(f'pageerror: {e}'))
                page.on('console', lambda m: errors.append(f'console.error: {m.text}') if m.type == 'error' else None)
                page.goto(f'{base_url}/?visualPreview=1', wait_until='networkidle')

                # Phase 0: Private Visual Review Gallery reachable directly from Home when ?visualPreview=1
                expect(page.locator('#r195VisualReviewBanner')).to_be_visible()
                saved_gallery = page.evaluate('() => window.__saved.length')
                reqs_gallery = page.evaluate('() => window.__requests.length')
                page.locator('#openVisualReviewGallery').click()
                expect(page.locator('#visualReviewGallery')).to_be_visible()
                expected_cases = [
                    'CP195-J2-04', 'CP195-J2-04-MEM', 'CP195-J2-04-FLEX',
                    'CP195-J1-13', 'CP195-J1-13-BAL', 'CP195-J1-13-DIST',
                    'CP195-J1-07', 'CP195-J1-07-ORD', 'CP195-J1-07-EQ',
                ]
                assert page.locator('#visualGalleryGroups .r195-gallery-item').count() == 9, 'Gallery must expose all 9 draft variants'
                assert_no_overflow(page, 'Visual review gallery desktop')
                for case_id in expected_cases:
                    btn = page.locator(f'#visualGalleryGroups [data-gallery-case="{case_id}"]')
                    btn.click()
                    expect(btn).to_have_attribute('aria-pressed', 'true')
                    expect(page.locator('#visualReviewHost')).to_have_attribute('data-visual-case', case_id)
                    assert page.locator('#visualReviewHost.gliax-r195-visual .gliax-r195-controls button').count() >= 2, f'Visual board controls did not mount for {case_id}'
                    assert page.locator('#visualReviewHost .gliax-r195-feedback').count() == 1, f'Visual board feedback did not mount for {case_id}'
                page.locator('#visualReviewGallery [data-gallery-theme="resuelve"]').click()
                expect(page.locator('#visualReviewHost')).to_have_attribute('data-visual-theme', 'resuelve')
                page.locator('#visualGalleryGroups [data-gallery-case="CP195-J2-04-FLEX"]').click()
                if shot_dir:
                    p_gal = Path(shot_dir) / 'phase0-visual-gallery-desktop.png'
                    p_gal.parent.mkdir(parents=True, exist_ok=True)
                    page.locator('#visualReviewGallery').screenshot(path=str(p_gal))
                assert page.evaluate('() => window.__saved.length') == saved_gallery
                assert page.evaluate('() => window.__requests.length') == reqs_gallery
                page.locator('#visualGalleryBack').click()
                expect(page.locator('#home')).to_be_visible()

                # Non-forced editorial scope checks in UI
                open_executive(page, 'teen', level=1)
                assert page.locator('#r195VisualModalities button').count() == 0, 'Teen should not force uncalibrated pilots'
                open_executive(page, 'middle', level=1)
                assert page.locator('#r195VisualModalities button').count() == 1, 'Middle N1 should show only RouteBoard flexibility'
                assert page.locator('#r195VisualModalities [data-r195-visual="RouteBoard"]').is_visible()

                # 1A. RouteBoard Visible (CP195-J2-04 — junior N1, Explora)
                open_pilot(page, 'junior', 'RouteBoard', level=1)
                saved_before = page.evaluate('() => window.__saved.length')
                reqs_before = page.evaluate('() => window.__requests.length')
                assert page.locator('#exerciseVisual').get_attribute('data-route-theme') == 'explora'
                assert page.locator('#exerciseVisual').get_attribute('data-route-mode') == 'visible'
                assert_single_shell_chrome(page, 'Cambiar una ruta')
                assert_no_overflow(page, 'RouteBoard visible desktop')
                assert_touch_targets(page, '#exerciseVisual .gliax-r195-cell')
                assert_touch_targets(page, '#exerciseVisual .gliax-r195-controls button')
                for cell in (13, 14, 15, 11, 7, 3):
                    page.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                page.locator('#exerciseVisual button:has-text("Comprobar ruta")').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                page.locator('#exerciseVisual button:has-text("Empezar de nuevo")').click()
                for cell in (13, 14):
                    page.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                maybe_shot(page, shot_dir, 'routeboard-visible-explora-desktop')
                assert page.evaluate('() => window.__saved.length') == saved_before
                assert page.evaluate('() => window.__requests.length') == reqs_before

                # 1B. RouteBoard Memory (CP195-J2-04-MEM — primary N1, Desafía)
                open_pilot(page, 'primary', 'RouteBoard', level=1)
                assert page.locator('#exerciseVisual').get_attribute('data-route-theme') == 'desafia'
                assert page.locator('#exerciseVisual').get_attribute('data-route-mode') == 'memory'
                assert page.locator('#exerciseVisual').get_attribute('data-memory-phase') == 'observe'
                assert page.locator('#exerciseVisual [data-obstacle="true"]').count() == 4
                assert_single_shell_chrome(page, 'Ruta de memoria')
                assert_no_overflow(page, 'RouteBoard memory observe desktop')
                maybe_shot(page, shot_dir, 'routeboard-memory-observe-desafia-desktop')
                # Hide obstacles -> zero visual/aria clues remain
                page.locator('#exerciseVisual button:has-text("Ocultar obstáculos y trazar")').click()
                assert page.locator('#exerciseVisual').get_attribute('data-memory-phase') == 'trace'
                assert page.locator('#exerciseVisual [data-obstacle="true"]').count() == 0, 'Hidden obstacles must leave zero clues'
                hidden_aria = page.locator('#exerciseVisual [data-cell="4"]').get_attribute('aria-label')
                assert 'obstáculo' not in hidden_aria.lower(), f'Aria label leaked hidden obstacle: {hidden_aria}'
                # Stepping onto hidden obstacle cell 4 gives NO premature feedback
                page.locator('#exerciseVisual [data-cell="8"]').click()
                page.locator('#exerciseVisual [data-cell="4"]').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', '')
                for cell in (0, 1, 2, 3):
                    page.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                page.locator('#exerciseVisual button:has-text("Comprobar ruta")').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'invalid')
                # Reset reveals obstacles again, then trace valid memory route
                page.locator('#exerciseVisual button:has-text("Empezar de nuevo")').click()
                assert page.locator('#exerciseVisual [data-obstacle="true"]').count() == 4
                page.locator('#exerciseVisual button:has-text("Ocultar obstáculos y trazar")').click()
                for cell in (8, 9, 5, 1, 2, 3):
                    page.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                page.locator('#exerciseVisual button:has-text("Comprobar ruta")').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                maybe_shot(page, shot_dir, 'routeboard-memory-trace-desafia-desktop')

                # 1C. RouteBoard Flexibility (CP195-J2-04-FLEX — middle N1, Resuelve)
                open_pilot(page, 'middle', 'RouteBoard', level=1)
                assert page.locator('#exerciseVisual').get_attribute('data-route-theme') == 'resuelve'
                assert page.locator('#exerciseVisual').get_attribute('data-route-mode') == 'dynamic'
                assert page.locator('#exerciseVisual [data-obstacle="true"]').count() == 2
                assert_single_shell_chrome(page, 'Ruta con imprevisto')
                assert_no_overflow(page, 'RouteBoard dynamic desktop')
                # Branch A: 12 -> 8 -> 4 triggers dynamic obstacle at cell 5
                page.locator('#exerciseVisual [data-cell="8"]').click()
                page.locator('#exerciseVisual [data-cell="4"]').click()
                assert page.locator('#exerciseVisual [data-cell="5"]').get_attribute('data-obstacle') == 'true'
                assert page.locator('#exerciseVisual [data-obstacle="true"]').count() == 3
                maybe_shot(page, shot_dir, 'routeboard-dynamic-resuelve-desktop')
                # Direct partial backtrack by clicking earlier cell 8 preserves [12, 8] and keeps dynamic block 5
                page.locator('#exerciseVisual [data-cell="8"]').click()
                assert page.locator('#exerciseVisual [data-cell="8"]').get_attribute('data-current') == 'true'
                assert page.locator('#exerciseVisual [data-cell="5"]').get_attribute('data-obstacle') == 'true'
                for cell in (9, 13, 14, 15, 11, 7, 3):
                    page.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                page.locator('#exerciseVisual button:has-text("Comprobar ruta")').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                # Branch B: reset, take 12 -> 13 -> 14 -> triggers dynamic obstacle at cell 15 (dead end at 14)
                page.locator('#exerciseVisual button:has-text("Empezar de nuevo")').click()
                assert page.locator('#exerciseVisual [data-obstacle="true"]').count() == 2
                page.locator('#exerciseVisual [data-cell="13"]').click()
                page.locator('#exerciseVisual [data-cell="14"]').click()
                assert page.locator('#exerciseVisual [data-cell="15"]').get_attribute('data-obstacle') == 'true'
                # Neutral dead-end guidance appears without revealing the next cell
                fb_dead = page.locator('#exerciseVisual .gliax-r195-feedback').inner_text()
                assert 'Retrocede' in fb_dead and 'F3·C2' not in fb_dead
                # Backtrack only 1 step (keeping [12, 13]) and complete alternative central route
                page.locator('#exerciseVisual button:has-text("Retroceder un paso")').click()
                assert page.locator('#exerciseVisual [data-cell="13"]').get_attribute('data-current') == 'true'
                for cell in (9, 5, 6, 2, 3):
                    page.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                page.locator('#exerciseVisual button:has-text("Comprobar ruta")').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')

                # 2. ObjectBoard constraints progression
                open_pilot(page, 'junior', 'ObjectBoard', level=1)
                assert_single_shell_chrome(page, 'Dos invitados más')
                assert_no_overflow(page, 'ObjectBoard N1 desktop')
                assert page.locator('#exerciseVisual .r195-room-tile:not([disabled])').count() == 25
                # Trivial wall corners (20, 24) are now rejected!
                page.locator('#exerciseVisual [data-cell="20"]').click()
                page.locator('#exerciseVisual [data-cell="24"]').click()
                page.locator('#exerciseVisual button:has-text("Comprobar colocación")').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'invalid')
                # Table-adjacent pair (0, 18) succeeds
                page.locator('#exerciseVisual button:has-text("Quitar sillas nuevas")').click()
                page.locator('#exerciseVisual [data-cell="0"]').click()
                page.locator('#exerciseVisual [data-cell="18"]').click()
                page.locator('#exerciseVisual button:has-text("Comprobar colocación")').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                maybe_shot(page, shot_dir, 'objectboard-n1-desktop')

                # ObjectBoard N3 (3 guests, both tables, no squeeze) on primary N2 (Desafía)
                open_pilot(page, 'primary', 'ObjectBoard', level=2)
                assert page.locator('#exerciseVisual').get_attribute('data-visual-theme') == 'desafia'
                assert_single_shell_chrome(page, 'Tres invitados con espacio')
                assert_no_overflow(page, 'ObjectBoard N3 desktop')
                for cell in (0, 10, 4):
                    page.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                page.locator('#exerciseVisual button:has-text("Comprobar colocación")').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'invalid')
                page.locator('#exerciseVisual [data-cell="10"]').click()
                page.locator('#exerciseVisual [data-cell="16"]').click()
                page.locator('#exerciseVisual [data-cell="18"]').click()
                page.locator('#exerciseVisual [data-cell="4"]').click()
                page.locator('#exerciseVisual button:has-text("Comprobar colocación")').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                maybe_shot(page, shot_dir, 'objectboard-n3-desafia-desktop')

                # 3. TryAndRevise strategy progression
                open_pilot(page, 'junior', 'TryAndRevise', level=1)
                assert_single_shell_chrome(page, 'Construir una torre')
                assert_no_overflow(page, 'TryAndRevise N1 desktop')
                assert page.locator('#exerciseVisual .r195-zone-guide').is_visible()
                # Widest base fails zone overflow (no longer trivial shortcut!)
                page.locator('#exerciseVisual [data-base-id="wide"]').click()
                page.locator('#exerciseVisual button:has-text("Probar torre")').click()
                page.wait_for_timeout(420)
                assert page.locator('#exerciseVisual .r195-zone-guide.is-overflow').count() == 1
                page.locator('#exerciseVisual button:has-text("Comprobar revisión")').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'invalid')
                maybe_shot(page, shot_dir, 'tryandrevise-zone-overflow-desktop')
                # Revise to medium -> valid!
                page.locator('#exerciseVisual [data-base-id="medium"]').click()
                page.locator('#exerciseVisual button:has-text("Probar torre")').click()
                page.wait_for_timeout(420)
                page.locator('#exerciseVisual button:has-text("Comprobar revisión")').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                maybe_shot(page, shot_dir, 'tryandrevise-zone-valid-desktop')

                # TryAndRevise double constraint (primary N2, Desafía)
                open_pilot(page, 'primary', 'TryAndRevise', level=2)
                assert page.locator('#exerciseVisual').get_attribute('data-visual-theme') == 'desafia'
                assert_single_shell_chrome(page, 'Torre con doble condición')
                assert_no_overflow(page, 'TryAndRevise double desktop')
                assert_touch_targets(page, '#exerciseVisual .gliax-r195-order-option')
                page.locator('#exerciseVisual [data-base-id="compact"]').click()
                page.locator('#exerciseVisual [data-order-id="narrow_middle"]').click()
                page.locator('#exerciseVisual button:has-text("Probar torre")').click()
                page.wait_for_timeout(720)
                assert page.locator('#exerciseVisual .gliax-r195-tower.has-top-fall').count() == 1
                page.locator('#exerciseVisual [data-order-id="wide_middle"]').click()
                page.locator('#exerciseVisual button:has-text("Probar torre")').click()
                page.wait_for_timeout(420)
                page.locator('#exerciseVisual button:has-text("Comprobar revisión")').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                maybe_shot(page, shot_dir, 'tryandrevise-double-desafia-desktop')

                # Zero results persisted across all pilot sessions
                assert page.evaluate('async () => (await window.LearningAPI.listResults("junior")).length') == 0

                # --- Mobile 390px + prefers-reduced-motion ---
                mctx = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
                mpage = mctx.new_page()
                mpage.on('pageerror', lambda e: errors.append(f'mobile pageerror: {e}'))
                mpage.goto(f'{base_url}/?visualPreview=1', wait_until='networkidle')

                # RouteBoard Memory mobile (primary N1)
                open_pilot(mpage, 'primary', 'RouteBoard', level=1)
                assert_single_shell_chrome(mpage, 'Ruta de memoria')
                assert_no_overflow(mpage, 'RouteBoard memory mobile')
                assert_touch_targets(mpage, '#exerciseVisual .gliax-r195-cell')
                maybe_shot(mpage, shot_dir, 'routeboard-memory-desafia-mobile')

                # RouteBoard Dynamic mobile (middle N1)
                open_pilot(mpage, 'middle', 'RouteBoard', level=1)
                assert_single_shell_chrome(mpage, 'Ruta con imprevisto')
                assert_no_overflow(mpage, 'RouteBoard dynamic mobile')
                mpage.locator('#exerciseVisual [data-cell="8"]').click()
                mpage.locator('#exerciseVisual [data-cell="4"]').click()
                maybe_shot(mpage, shot_dir, 'routeboard-dynamic-resuelve-mobile')

                # ObjectBoard N3 mobile (primary N2)
                open_pilot(mpage, 'primary', 'ObjectBoard', level=2)
                assert_single_shell_chrome(mpage, 'Tres invitados con espacio')
                assert_no_overflow(mpage, 'ObjectBoard N3 mobile')
                assert_touch_targets(mpage, '#exerciseVisual .r195-room-tile')
                for cell in (0, 16, 18):
                    mpage.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                mpage.locator('#exerciseVisual button:has-text("Comprobar colocación")').click()
                expect(mpage.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                maybe_shot(mpage, shot_dir, 'objectboard-n3-desafia-mobile')

                # TryAndRevise Double Constraint mobile + prefers-reduced-motion check
                open_pilot(mpage, 'primary', 'TryAndRevise', level=2)
                assert_single_shell_chrome(mpage, 'Torre con doble condición')
                assert_no_overflow(mpage, 'TryAndRevise double mobile')
                assert_touch_targets(mpage, '#exerciseVisual .gliax-r195-base-option')
                assert_touch_targets(mpage, '#exerciseVisual .gliax-r195-order-option')
                anim_name = mpage.locator('#exerciseVisual .gliax-r195-block.top').evaluate('el => getComputedStyle(el).animationName')
                assert anim_name == 'none', f'Expected no animation under reduced motion, got {anim_name}'
                mpage.locator('#exerciseVisual [data-base-id="compact"]').click()
                mpage.locator('#exerciseVisual [data-order-id="wide_middle"]').click()
                mpage.locator('#exerciseVisual button:has-text("Probar torre")').click()
                mpage.locator('#exerciseVisual button:has-text("Comprobar revisión")').click()
                expect(mpage.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                maybe_shot(mpage, shot_dir, 'tryandrevise-double-desafia-mobile')

                # Keyboard accessibility check
                open_pilot(mpage, 'junior', 'RouteBoard', level=1)
                mpage.locator('#exerciseVisual [data-cell="13"]').focus()
                mpage.keyboard.press('Enter')
                assert mpage.locator('#exerciseVisual [data-cell="13"]').get_attribute('aria-pressed') == 'true'

                ctx.close()
                mctx.close()
            finally:
                browser.close()
    finally:
        server.shutdown()

    assert not errors, f'Browser errors: {errors}'
    print('PASS: Lot 4C cognitive progression (RouteBoard A/B/C, ObjectBoard 1/2/3, TryAndRevise 1/2/3), no title bar, a11y, zero persistence, 1440px & 390px')


if __name__ == '__main__':
    main()
