"""Renders Novawake's screenshot scenes in headless Chromium at 1024x640 and saves them to screenshots/.

Usage: python3 tools/take_shots.py [--seed N] [--out screenshots] [--only cover,chart]
Starts `node serve.ts` itself and prints any console error the page raised.
"""
import argparse, os, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = [('1-cover.jpg', 'cover'), ('2-chart.jpg', 'chart'), ('3-discovery.jpg', 'discovery'), ('4-escape.jpg', 'end')]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--seed', type=int, default=4128)
    ap.add_argument('--out', default=os.path.join(ROOT, 'screenshots'))
    ap.add_argument('--only', default='')
    ap.add_argument('--port', type=int, default=8761)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    node = os.environ.get('NODE', 'node')
    srv = subprocess.Popen([node, 'serve.ts', '--port', str(a.port)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2)
    errors = []
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page(viewport={'width': 1024, 'height': 640})
            pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: errors.append(str(e)))
            for fname, scene in SHOTS:
                if a.only and scene not in a.only.split(','):
                    continue
                pg.goto(f'http://localhost:{a.port}/?shot={scene}&seed={a.seed}')
                pg.wait_for_function('window.__shotReady === true', timeout=20000)
                pg.wait_for_timeout(150)
                path = os.path.join(a.out, fname)
                pg.screenshot(path=path, type='jpeg', quality=86)
                print(fname, os.path.getsize(path), 'bytes')
            b.close()
    finally:
        srv.terminate()
    for e in errors:
        print('CONSOLE ERROR:', e, file=sys.stderr)
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main())
