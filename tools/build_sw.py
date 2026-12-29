#!/usr/bin/env python3
"""Stamp version.js + sw.js with a content hash of the core files (same pattern as Wesley's Reading Adventure)."""
import hashlib, os, json
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORE = ['index.html', 'css/style.css', 'js/geo.js', 'js/geomaps.js', 'js/data.js', 'js/audio.js', 'js/art.js', 'js/art2.js', 'js/geoart.js', 'js/game.js', 'js/ui.js', 'audio/manifest.js', 'manifest.webmanifest', 'fonts/baloo2.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png']
h = hashlib.sha1()
for f in CORE: h.update(open(os.path.join(R, f), 'rb').read())
v = h.hexdigest()[:10]
open(os.path.join(R, 'version.js'), 'w').write(f"window.APP_BUILD='{v}';\n")
tpl = open(os.path.join(R, 'tools', 'sw.template.js')).read()
open(os.path.join(R, 'sw.js'), 'w').write(tpl.replace('__VERSION__', v).replace('__CORE__', json.dumps(['./', 'version.js'] + CORE)))
print('build', v)
