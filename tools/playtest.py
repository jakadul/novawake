"""Plays Novawake in headless Chromium with real key and mouse events: launch, plot and commit burns,
scan, hold E in orbit, open the chart. Prints the run state after each step and saves frames to /tmp/novawake-play.

Usage: python3 tools/playtest.py [--seed N]
"""
import argparse, os, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE = """() => { const G = window.__game; if (!G) return null; const s = G.ship;
  return { mode: G.mode, t: +G.t.toFixed(1), x: Math.round(s.x), y: Math.round(s.y), v: Math.round(Math.hypot(s.vx, s.vy)),
    fuel: Math.round(s.fuel), hull: Math.round(s.hull), orbit: s.orbit ? G.sites[s.orbit.siteId].name : null,
    charted: G.stats.charted, keys: G.keys, data: G.data, burns: G.stats.burns, scans: G.stats.scans,
    plan: G.plan.path ? G.plan.path.end.kind : null, log: G.log.slice(0, 2).map(e => e.text) }; }"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--seed', type=int, default=4128)
    ap.add_argument('--port', type=int, default=8762)
    a = ap.parse_args()
    out = '/tmp/novawake-play'
    os.makedirs(out, exist_ok=True)
    srv = subprocess.Popen([os.environ.get('NODE', 'node'), 'serve.ts', '--port', str(a.port)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2)
    errs = []
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page(viewport={'width': 1024, 'height': 640})
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(f'http://localhost:{a.port}/?seed={a.seed}')
            pg.wait_for_timeout(800)
            pg.screenshot(path=f'{out}/0-title.jpg', type='jpeg')
            pg.keyboard.press('Enter')
            pg.wait_for_timeout(600)
            print('launch', pg.evaluate(STATE))
            pg.keyboard.press('Space')
            pg.wait_for_timeout(1500)
            print('scan', pg.evaluate(STATE))
            # Plot toward the waypoint with the right mouse, look for an ORBIT ending, then commit with a left click.
            for attempt in range(6):
                tx, ty = pg.evaluate("""() => { const G = window.__game, c = window.__cam; const w = G.sites[G.waypoint] || G.gate;
                    return [(w.x - c.x) * c.zoom + c.w / 2, (w.y - c.y) * c.zoom + c.h / 2]; }""")
                tx, ty = min(1015, max(8, tx)), min(632, max(8, ty))
                sx, sy = 512, 320
                found = None
                for k in [0.15, 0.25, 0.35, 0.5, 0.65]:
                    mx, my = sx + (tx - sx) * k, sy + (ty - sy) * k
                    pg.mouse.move(mx, my)
                    pg.mouse.down(button='right')
                    pg.wait_for_timeout(120)
                    end = pg.evaluate('() => window.__game.plan.path && window.__game.plan.path.end.kind')
                    if end == 'orbit':
                        found = (mx, my)
                        pg.mouse.down(button='left'); pg.mouse.up(button='left')
                        pg.mouse.up(button='right')
                        break
                    pg.mouse.up(button='right')
                if not found:
                    pg.mouse.move(sx + (tx - sx) * 0.3, sy + (ty - sy) * 0.3)
                    pg.mouse.down(button='right'); pg.wait_for_timeout(100)
                    pg.mouse.down(button='left'); pg.mouse.up(button='left'); pg.mouse.up(button='right')
                pg.wait_for_timeout(9000)
                st = pg.evaluate(STATE)
                print('burn', attempt, 'orbit-plan' if found else 'plain', st)
                if st['orbit']:
                    pg.keyboard.down('KeyE'); pg.wait_for_timeout(2800); pg.keyboard.up('KeyE')
                    pg.wait_for_timeout(300)
                    print('survey', pg.evaluate(STATE))
                    pg.screenshot(path=f'{out}/survey-{attempt}.jpg', type='jpeg')
                    pg.keyboard.press('Digit1')
                if st['mode'] != 'play':
                    break
            pg.keyboard.press('KeyM'); pg.wait_for_timeout(300)
            pg.screenshot(path=f'{out}/chart.jpg', type='jpeg')
            pg.keyboard.press('KeyM')
            pg.screenshot(path=f'{out}/last.jpg', type='jpeg')
            print('final', pg.evaluate(STATE))
            b.close()
    finally:
        srv.terminate()
    for e in errs:
        print('PAGE ERROR:', e)
    return 1 if errs else 0


if __name__ == '__main__':
    sys.exit(main())
