"""Setzt die Quelldateien zu app/index.html zusammen: python3 bauen.py"""
import os
H = os.path.dirname(os.path.abspath(__file__))
q = lambda n: open(os.path.join(H, 'quelle', n), encoding='utf-8').read()
o = (q('head.html') + '<script>\n' + q('cloud.js') + q('push.js') + '</script>\n<script>\n{\n'
     + q('rooms.js') + q('app.js') + '}\n</script></body></html>\n')
open(os.path.join(H, 'app', 'index.html'), 'w', encoding='utf-8', newline='\n').write(o)
print('app/index.html gebaut,', len(o), 'Zeichen')
