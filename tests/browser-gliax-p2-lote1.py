import http.server
import socketserver
import threading
import sys
from playwright.sync_api import sync_playwright
from browser_support import SDK

PORT = 8794

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

def start_server():
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), QuietHandler)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd

def main():
    httpd = start_server()
    errors = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            context = browser.new_context(viewport={"width": 1280, "height": 900})
            page = context.new_page()
            page.route("**/@supabase/**", lambda route: route.fulfill(body=SDK, content_type="application/javascript"))
            page.route("**/js/config.js", lambda route: route.fulfill(
                body="window.LH_CONFIG={supabaseUrl:'http://127.0.0.1',supabaseAnonKey:'test',r192Practice:true,staging:true};",
                content_type="application/javascript",
            ))
            page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
            page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)

            page.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")

            # 1. Confirm module loaded, 37 items staged, zero active catalog leakage
            info = page.evaluate("""() => {
                const L1 = window.GliaxP2InLote1;
                const EF = window.GliaxExecutiveFamilies;
                if (!L1) return { ok: false, reason: 'GliaxP2InLote1 missing' };
                const leaked = L1.ITEMS.filter(it => EF.isOrdinaryStructuredIn(it)).map(it => it.id);
                return { ok: true, count: L1.ITEMS.length, status: L1.CATALOG_STATUS, leaked };
            }""")
            assert info["ok"], info
            assert info["count"] == 37, f"Expected 37, got {info['count']}"
            assert info["status"] == "staged", info
            assert info["leaked"] == [], f"Leaked into active catalog: {info['leaked']}"

            # Create an isolated test host inside the real app document (with real GLIAX styles)
            page.evaluate("""() => {
                const host = document.createElement('section');
                host.id = 'p2Lote1TestHost';
                host.innerHTML = '<h3 id="l1Prompt"></h3><div id="l1Visual"></div><div id="l1Area"></div><div id="l1Feedback" class="feedback"></div>';
                document.body.prepend(host);
            }""")

            # 2. Smoke-mount ALL 37 exercises, check zero Phase 2 leak on initial mount & >=44px touch targets
            all_check = page.evaluate("""() => {
                const L1 = window.GliaxP2InLote1;
                const ui = {
                    prompt: document.getElementById('l1Prompt'),
                    visual: document.getElementById('l1Visual'),
                    area: document.getElementById('l1Area'),
                    feedback: document.getElementById('l1Feedback')
                };
                const issues = [];
                for (const item of L1.ITEMS) {
                    const ctrl = L1.mount(item, ui);
                    const domText = (ui.prompt.textContent + ' ' + ui.visual.textContent + ' ' + ui.area.textContent);
                    if (item.phases === 2) {
                        if (ui.area.querySelector('.p2-lote1-phase2')) {
                            issues.push(`${item.id}: phase2 DOM mounted before phase1`);
                        }
                        if (domText.includes(item.answerModel.phase2.revealedData)) {
                            issues.push(`${item.id}: revealedData leaked into initial DOM`);
                        }
                    }
                    const choices = [...ui.area.querySelectorAll('.p2-lote1-choice')];
                    if (choices.length !== item.answerModel.options.length) {
                        issues.push(`${item.id}: option count mismatch`);
                    }
                    for (const ch of choices) {
                        const rect = ch.getBoundingClientRect();
                        if (rect.height < 44) {
                            issues.push(`${item.id}: touch target height ${rect.height} < 44px`);
                        }
                    }
                    ctrl.unmount();
                }
                return issues;
            }""")
            assert all_check == [], f"Mount/leak/a11y issues: {all_check}"

            # 3. Interactive 2-phase lifecycle + keyboard + reset test on IN193-B9-13 (multi-select P1 -> P2)
            page.evaluate("""() => {
                const ui = {
                    prompt: document.getElementById('l1Prompt'),
                    visual: document.getElementById('l1Visual'),
                    area: document.getElementById('l1Area'),
                    feedback: document.getElementById('l1Feedback')
                };
                window.__l1Ctrl = window.GliaxP2InLote1.mount('IN193-B9-13', ui);
            }""")

            # Wrong Phase 1 (distractor C) -> feedback bad, Phase 2 STILL hidden
            page.locator('#l1Area input[data-option-id="C"]').check()
            page.locator('#l1Area .p2-lote1-submit').click()
            assert page.locator('#l1Feedback').get_attribute('data-status') == 'incorrect'
            assert page.locator('#l1Area .p2-lote1-phase2').count() == 0

            # Partial Phase 1 (only A) -> feedback partial, Phase 2 STILL hidden
            page.locator('#l1Area input[data-option-id="C"]').uncheck()
            page.locator('#l1Area input[data-option-id="A"]').check()
            page.locator('#l1Area .p2-lote1-submit').click()
            assert page.locator('#l1Feedback').get_attribute('data-status') == 'partial'
            assert page.locator('#l1Area .p2-lote1-phase2').count() == 0

            # Complete Phase 1 (A + B) -> reveals Phase 2 & focuses Phase 2 heading
            page.locator('#l1Area input[data-option-id="B"]').check()
            page.locator('#l1Area .p2-lote1-submit').click()
            assert page.locator('#l1Feedback').get_attribute('data-status') == 'phase1_complete'
            assert page.locator('#l1Area .p2-lote1-phase2').count() == 1
            focused_cls = page.evaluate("() => document.activeElement?.className || ''")
            assert 'p2-lote1-p2-heading' in focused_cls, f"Expected focus on Phase 2 heading, got {focused_cls}"

            # Wrong Phase 2 (P2_1) -> partial
            page.locator('#l1Area .p2-lote1-phase2 input[data-option-id="P2_1"]').check()
            page.locator('#l1Area .p2-lote1-p2-submit').click()
            assert page.locator('#l1Feedback').get_attribute('data-status') == 'partial'

            # Correct Phase 2 (P2_2: "No, faltan 5 minutos") -> complete
            page.locator('#l1Area .p2-lote1-phase2 input[data-option-id="P2_2"]').check()
            page.locator('#l1Area .p2-lote1-p2-submit').click()
            assert page.locator('#l1Feedback').get_attribute('data-status') == 'correct'

            # Reset -> unmounts Phase 2 cleanly and restores Phase 1
            page.locator('#l1Area .p2-lote1-reset').click()
            assert page.locator('#l1Area .p2-lote1-phase2').count() == 0
            assert page.locator('#l1Area').get_attribute('data-phase-state') == 'phase1'

            # 4. Interactive keyboard test on 1-phase multi-alternative item IN193-B3-08 ({C} alone is valid)
            page.evaluate("""() => {
                const ui = {
                    prompt: document.getElementById('l1Prompt'),
                    visual: document.getElementById('l1Visual'),
                    area: document.getElementById('l1Area'),
                    feedback: document.getElementById('l1Feedback')
                };
                window.__l1Ctrl = window.GliaxP2InLote1.mount('IN193-B3-08', ui);
            }""")
            opt_c = page.locator('#l1Area input[data-option-id="C"]')
            opt_c.focus()
            page.keyboard.press('Space')
            submit_btn = page.locator('#l1Area .p2-lote1-submit')
            submit_btn.focus()
            page.keyboard.press('Enter')
            assert page.locator('#l1Feedback').get_attribute('data-status') == 'correct'

            browser.close()
    finally:
        httpd.shutdown()

    assert errors == [], f"Browser console/page errors: {errors}"
    print("PASS: browser-gliax-p2-lote1.py (37/37 mounted, zero P2 leakage, >=44px touch targets, 2-phase lifecycle + reset + keyboard + active catalog exclusion)")

if __name__ == "__main__":
    main()
