from pathlib import Path as P
from base64 import b64encode
import subprocess,os
deps=P(os.getenv('PAPER_MODULES','node_modules')).resolve()
js=subprocess.check_output([deps/'.bin/esbuild','paper.js','--bundle','--minify','--target=es2020'],env={**os.environ,'NODE_PATH':str(deps)}).decode()
html=P('page.html').read_text().replace('PLEX400',b64encode(P('ibm-plex-sans-0.ttf').read_bytes()).decode())
for token,file in [('PLEX700','ibm-plex-sans-2.ttf'),('MONO400','space-mono-regular.ttf'),('MONO700','space-mono-1.ttf')]:
 html=html.replace(token,b64encode(P(file).read_bytes()).decode())
P('three-LICENSE.txt').write_bytes((deps/'three/LICENSE').read_bytes())
P('index.html').write_text(html.replace('/*BUNDLE*/',js.replace('</script','<\\/script')))
import json
assets={p.name:b64encode(p.read_bytes()).decode() for p in P('cirint-motion/v1').iterdir() if p.is_file() and p.suffix!='.woff2'}
assets['source']=b64encode(P('cirint-motion/index.html').read_bytes()).decode()
P('motion-assets.js').write_text('window.ciPack='+json.dumps(assets)+';')

# Preserve inbound links to the previous site.
routes = {'join':'join-us','research':'research','zh':'home'}
for post in json.loads(P('paper.js').read_text().split('const articles=',1)[1].split('\nconst slugs=',1)[0]):
 routes['research/'+post]=post
for old,slug in list(routes.items()):
 if old!='zh':routes['zh/'+old]=slug
routes['404.html']='index'
for old,slug in routes.items():
 path=P(old) if old.endswith('.html') else P(old)/'index.html'
 path.parent.mkdir(exist_ok=True,parents=True)
 path.write_text(f'<!doctype html><html lang="en"><meta charset="utf-8"><title>CIRINT</title><meta http-equiv="refresh" content="0;url=/#{slug}"><a href="/#{slug}">Continue to CIRINT</a></html>')
