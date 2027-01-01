"""Startet die App lokal unter http://localhost:8125/zuhause/ : python3 starten.py"""
import http.server, os
H = os.path.dirname(os.path.abspath(__file__))
class Server(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split('?')[0].split('#')[0]
        if p.startswith('/zuhause'): p = p[len('/zuhause'):] or '/'
        self.directory = os.path.join(H, 'app')
        return super().translate_path(p)
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
if __name__ == '__main__':
    print('Läuft: http://localhost:8125/zuhause/  (Beenden mit Strg+C)')
    http.server.ThreadingHTTPServer(('127.0.0.1', 8125), Server).serve_forever()
