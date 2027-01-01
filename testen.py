"""Alle Tests: python3 testen.py   Einzelne: python3 testen.py t30 t35"""
import os, sys, glob, subprocess, threading, http.server
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from starten import Server
os.makedirs(os.path.join(H, 'tests', 'bilder'), exist_ok=True)
s = http.server.ThreadingHTTPServer(('127.0.0.1', 8125), Server); threading.Thread(target=s.serve_forever, daemon=True).start()
namen = sys.argv[1:] or sorted((os.path.basename(f)[:-3] for f in glob.glob(os.path.join(H, 'tests', 't*.py'))), key=lambda n: int(n[1:]))
from concurrent.futures import ThreadPoolExecutor
def lauf(n):
    for versuch in (1, 2):  # Ein zweiter Versuch fängt langsame Rechner ab
        r = subprocess.run([sys.executable, os.path.join(H, 'tests', n + '.py')], capture_output=True, text=True, encoding='utf-8', env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})
        z = (r.stdout.strip().splitlines() or [''])[-1]
        if r.returncode == 0 and z.endswith('[]') and 'FEHLER' not in r.stdout: return n, True, r.stdout, versuch
    return n, False, (r.stdout + r.stderr)[-2500:], versuch
schlecht = []
with ThreadPoolExecutor(max(1, min(4, (os.cpu_count() or 2)))) as pool:
    for n, ok, aus, versuch in pool.map(lauf, namen):
        print(n, ('in Ordnung' + (' (zweiter Versuch)' if versuch > 1 else '')) if ok else 'FEHLER\n' + aus, flush=True)
        if not ok: schlecht.append(n)
        elif sys.argv[1:]: print(aus)
print('Alles in Ordnung' if not schlecht else 'Fehlgeschlagen: ' + ', '.join(schlecht)); sys.exit(bool(schlecht))
