"""End-to-end Chromium Playwright verification for GLIAX R19.5 Lot 4 visual pilots.

Covers the complete R2 test matrix (02_MATRIZ_PRUEBAS.md), ActivityShell integration,
keyboard & focus retention, reduced motion, forced-colors, zero persistence,
1440px desktop + 390px mobile responsive layouts, and optional screenshot capture.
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
    # Single header/breadcrumb, single prompt, single feedback zone, zero technical IDs in child UI
    expect(page.locator('#exerciseBreadcrumb')).to_contain_text(pilot_label)
    assert page.locator('#exerciseVisual h3').count() == 0
    assert page.locator('#exerciseVisual .gliax-r195-prompt').count() == 0
    assert page.locator('#exerciseFeedback').inner_text().strip() == ''
    assert not page.locator('#exerciseFeedback').is_visible()
    assert page.locator('#exerciseVisual .gliax-r195-feedback').count() == 1
    visible_text = page.locator('#exercise .exercise-card').inner_text()
    for forbidden in ('CP195', 'R19.2', 'R19.5', 'draft', 'RouteBoard', 'ObjectBoard', 'TryAndRevise'):
        assert forbidden not in visible_text, f'Technical token {forbidden!r} leaked into child UI'


def set_level(page, value):
    settings = page.locator('#activityOptions')
    if not settings.evaluate('e => e.open'):
        settings.locator('summary').click()
    settings.locator('#exerciseLevelSelect').select_option(str(value))
    settings.locator('summary').click()


def open_pilot(page, profile_age, pilot_type):
    workspace(page).locator('#profileSelect').select_option(profile_age)
    area(page, 'executive').click()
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


def run_suite(shot_dir=None):
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(PilotHandler, directory=str(ROOT)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    url = f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(
                executable_path=os.environ.get('CHROMIUM_EXECUTABLE', '/usr/bin/google-chrome'),
                headless=True,
                args=['--no-sandbox'],
            )
            try:
                # 0. Verify OFF by default without ?visualPreview=1
                plain = browser.new_page(viewport={'width': 1440, 'height': 900})
                plain.goto(url, wait_until='networkidle')
                workspace(plain).locator('#profileSelect').select_option('junior')
                area(plain, 'executive').click()
                assert plain.locator('#r195VisualModalities button').count() == 0
                plain.close()

                # Main review page with ?visualPreview=1
                page = browser.new_page(viewport={'width': 1440, 'height': 960})
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.goto(url + '?visualPreview=1', wait_until='networkidle')

                # 1. RouteBoard CP195-J2-04 — Explora (junior), Desafía (middle), Resuelve (teen)
                open_pilot(page, 'junior', 'RouteBoard')
                assert_single_shell_chrome(page, 'Cambiar una ruta')
                expect(page.locator('#exerciseVisual')).to_have_attribute('data-route-theme', 'explora')
                assert 'casillas rojas' not in page.locator('#exercisePrompt').inner_text().lower()
                assert page.locator('#exerciseVisual canvas.route-traces').count() == 1
                assert_touch_targets(page, '#exerciseVisual button')
                assert_no_overflow(page, 'routeboard-explora-1440')

                saved_before = page.evaluate('() => __saved.length')
                req_before = page.evaluate('() => __requests.length')

                # Clicking obstacle gives constructive notice without leaving route invalid
                page.locator('#exerciseVisual [data-cell="9"]').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_contain_text('obstáculo')
                # Trace partial path, undo last step, trace alternative Route 1: 12->13->14->10->11->7->3
                for cell in (13, 14):
                    page.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                maybe_shot(page, shot_dir, 'routeboard-explora-desktop')
                page.get_by_role('button', name='Retroceder un paso').click()
                expect(page.locator('#exerciseVisual [data-cell="14"]')).to_have_attribute('data-route', 'false')
                for cell in (14, 10, 11, 7, 3):
                    page.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                page.get_by_role('button', name='Comprobar ruta').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')

                # Reset and trace alternative Route 2: 12->13->14->15->11->7->3 via keyboard Enter + focus check
                page.get_by_role('button', name='Empezar de nuevo').click()
                for cell in (13, 14, 15, 11, 7, 3):
                    btn = page.locator(f'#exerciseVisual [data-cell="{cell}"]')
                    btn.focus()
                    btn.press('Enter')
                    assert page.evaluate(f'() => document.activeElement?.dataset?.cell === "{cell}"')
                page.get_by_role('button', name='Comprobar ruta').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                # Zero persistence or Edge requests during RouteBoard interaction
                assert page.evaluate('() => __saved.length') == saved_before
                assert page.evaluate('() => __requests.length') == req_before

                # Verify Desafía (middle) and Resuelve (teen) themes automatically follow age
                open_pilot(page, 'middle', 'RouteBoard')
                expect(page.locator('#exerciseVisual')).to_have_attribute('data-route-theme', 'desafia')
                for cell in (13, 14):
                    page.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                maybe_shot(page, shot_dir, 'routeboard-desafia-desktop')

                open_pilot(page, 'teen', 'RouteBoard')
                expect(page.locator('#exerciseVisual')).to_have_attribute('data-route-theme', 'resuelve')
                for cell in (13, 14):
                    page.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                maybe_shot(page, shot_dir, 'routeboard-resuelve-desktop')

                # 2. ObjectBoard CP195-J1-13 — illustrated 1:1 room, no pre-disabled cells, evaluates full proposal on Check
                open_pilot(page, 'junior', 'ObjectBoard')
                saved_obj = page.evaluate('() => __saved.length')
                req_obj = page.evaluate('() => __requests.length')
                assert_single_shell_chrome(page, 'Dos invitados más')
                expect(page.locator('#exerciseVisual')).to_have_attribute('data-visual-theme', 'explora')
                assert page.locator('#exerciseVisual .r195-room-scene-svg').count() == 1
                assert 'habíais' not in page.locator('#exercisePrompt').inner_text().lower()
                assert page.locator('#exerciseVisual .gliax-r195-room button').count() == 25
                assert page.locator('#exerciseVisual .gliax-r195-room button:disabled').count() == 0
                assert_touch_targets(page, '#exerciseVisual button')
                assert_no_overflow(page, 'objectboard-1440')

                # Invalid proposal on door corridor -> accepted visually until Check, then rejected cleanly
                page.locator('#exerciseVisual [data-cell="0"]').click()
                page.locator('#exerciseVisual [data-cell="2"]').click()
                page.get_by_role('button', name='Comprobar colocación').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'invalid')
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_contain_text('puerta')

                # Remove invalid chair via keyboard and place on valid space (cell 24) -> valid
                c2 = page.locator('#exerciseVisual [data-cell="2"]')
                c2.focus()
                c2.press('Enter')
                c24 = page.locator('#exerciseVisual [data-cell="24"]')
                c24.focus()
                c24.press('Enter')
                assert page.evaluate('() => document.activeElement?.dataset?.cell === "24"')
                page.get_by_role('button', name='Comprobar colocación').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                maybe_shot(page, shot_dir, 'objectboard-desktop')

                # Clear and verify alternative valid configuration (cells 16 & 20)
                page.get_by_role('button', name='Quitar sillas nuevas').click()
                page.locator('#exerciseVisual [data-cell="16"]').click()
                page.locator('#exerciseVisual [data-cell="20"]').click()
                page.get_by_role('button', name='Comprobar colocación').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                assert page.evaluate('() => __saved.length') == saved_obj
                assert page.evaluate('() => __requests.length') == req_obj

                # 3. TryAndRevise CP195-J1-07 — studio workbench, initial fallen construction, first-attempt recognition, and revision
                open_pilot(page, 'junior', 'TryAndRevise')
                saved_tower = page.evaluate('() => __saved.length')
                req_tower = page.evaluate('() => __requests.length')
                assert_single_shell_chrome(page, 'Construir una torre')
                expect(page.locator('#exerciseVisual')).to_have_attribute('data-visual-theme', 'explora')
                assert page.locator('#exerciseVisual .gliax-r195-tower.has-fallen').count() == 1
                assert_touch_targets(page, '#exerciseVisual button')
                assert_no_overflow(page, 'tryandrevise-1440')
                maybe_shot(page, shot_dir, 'tryandrevise-initial-desktop')

                # First-attempt valid solution (Ancha) gets positive recognition without forced error
                page.locator('#exerciseVisual [data-base-id="wide"]').click()
                page.get_by_role('button', name='Probar torre').click()
                assert page.locator('#exerciseVisual .gliax-r195-tower.is-stable').count() == 1
                page.get_by_role('button', name='Comprobar revisión').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                page.wait_for_timeout(450)
                maybe_shot(page, shot_dir, 'tryandrevise-desktop')

                # Reset -> narrow falls -> revise to medium -> stands -> valid
                page.get_by_role('button', name='Empezar de nuevo').click()
                assert page.locator('#exerciseVisual .gliax-r195-tower.has-fallen').count() == 1
                page.locator('#exerciseVisual [data-base-id="narrow"]').click()
                page.get_by_role('button', name='Probar torre').click()
                assert page.locator('#exerciseVisual .gliax-r195-tower.has-fallen').count() == 1
                page.get_by_role('button', name='Comprobar revisión').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'invalid')

                # Change base resets stale fallen state; must re-test before checking
                page.locator('#exerciseVisual [data-base-id="medium"]').click()
                assert page.locator('#exerciseVisual .gliax-r195-tower.has-fallen').count() == 0
                page.get_by_role('button', name='Comprobar revisión').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'incomplete')
                page.get_by_role('button', name='Probar torre').click()
                page.get_by_role('button', name='Comprobar revisión').click()
                expect(page.locator('#exerciseVisual .gliax-r195-feedback')).to_have_attribute('data-status', 'valid')
                assert page.evaluate('() => __saved.length') == saved_tower
                assert page.evaluate('() => __requests.length') == req_tower

                # Verify shared visual theme adaptation on ObjectBoard & TryAndRevise for teen (resuelve)
                open_pilot(page, 'teen', 'ObjectBoard')
                expect(page.locator('#exerciseVisual')).to_have_attribute('data-visual-theme', 'resuelve')
                open_pilot(page, 'teen', 'TryAndRevise')
                expect(page.locator('#exerciseVisual')).to_have_attribute('data-visual-theme', 'resuelve')

                # Professional controls level (1/2/3); performance never alters level
                set_level(page, 3)
                expect(page.locator('#exerciseLevelSelect')).to_have_value('3')
                saved_after_level = page.evaluate('() => __saved.length')
                req_after_level = page.evaluate('() => __requests.length')
                page.locator('#exerciseVisual [data-base-id="narrow"]').click()
                page.get_by_role('button', name='Probar torre').click()
                page.get_by_role('button', name='Comprobar revisión').click()
                expect(page.locator('#exerciseLevelSelect')).to_have_value('3')
                assert page.evaluate('() => __saved.length') == saved_after_level
                assert page.evaluate('() => __requests.length') == req_after_level
                assert page.evaluate('async () => (await LearningAPI.listResults("junior")).length') == 0

                # 4. Mobile 390px layout & screenshot checks for all 3 pilots (and all 3 RouteBoard themes)
                page.set_viewport_size({'width': 390, 'height': 844})
                for age, theme in (('junior', 'explora'), ('middle', 'desafia'), ('teen', 'resuelve')):
                    open_pilot(page, age, 'RouteBoard')
                    expect(page.locator('#exerciseVisual')).to_have_attribute('data-route-theme', theme)
                    for cell in (13, 14):
                        page.locator(f'#exerciseVisual [data-cell="{cell}"]').click()
                    assert_no_overflow(page, f'routeboard-{theme}-mobile-390')
                    assert_touch_targets(page, '#exerciseVisual button')
                    maybe_shot(page, shot_dir, f'routeboard-{theme}-mobile')

                open_pilot(page, 'junior', 'ObjectBoard')
                page.locator('#exerciseVisual [data-cell="0"]').click()
                page.locator('#exerciseVisual [data-cell="24"]').click()
                assert_no_overflow(page, 'objectboard-mobile-390')
                assert_touch_targets(page, '#exerciseVisual button')
                maybe_shot(page, shot_dir, 'objectboard-mobile')

                open_pilot(page, 'junior', 'TryAndRevise')
                assert_no_overflow(page, 'tryandrevise-mobile-390')
                assert_touch_targets(page, '#exerciseVisual button')
                maybe_shot(page, shot_dir, 'tryandrevise-mobile')

                # 5. Reduced motion & forced-colors accessibility checks
                page.emulate_media(reduced_motion='reduce', forced_colors='active')
                open_pilot(page, 'junior', 'TryAndRevise')
                anim = page.locator('#exerciseVisual .gliax-r195-block.top').evaluate(
                    'el => [getComputedStyle(el).transitionDuration, getComputedStyle(el).animationName]'
                )
                assert anim[0] in ('0s', '0ms') and anim[1] == 'none', anim
                open_pilot(page, 'junior', 'RouteBoard')
                assert page.locator('#exerciseVisual [data-obstacle="true"]').first.get_attribute('aria-label').find('obstáculo') >= 0
                assert page.locator('#exerciseVisual [data-obstacle="true"]').first.inner_text().strip() == '×'

                assert not errors, f'Page errors: {errors}'
                page.close()
                print('PASS: Lot 4B visual pilots (RouteBoard V3, ObjectBoard room, TryAndRevise workbench) R2 matrix, a11y, zero persistence, 1440px & 390px')
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    run_suite(os.environ.get('LOT4_SCREENSHOT_DIR'))
