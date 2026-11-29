#!/usr/bin/env python3
"""Bundles the multi-file site into ONE html file (dist/preview.html) so it can be previewed
in a single window. Home, Work, About and project case studies are all inside it and internal links
switch between them.
Run:  python3 tools/build.py      (from the site folder)
The real site does not need this: upload the HTML pages, css/, js/ and assets/."""
import re,os,json,base64,mimetypes
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def read(p):return open(os.path.join(ROOT,p),encoding='utf-8').read()
def datauri(p):
    mt=mimetypes.guess_type(p)[0] or 'application/octet-stream'
    return 'data:%s;base64,%s'%(mt,base64.b64encode(open(os.path.join(ROOT,p),'rb').read()).decode())
def inline(html):
    html=re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">',lambda m:'<style>\n'+read(m.group(1))+'\n</style>',html)
    html=re.sub(r'<script src="(js/[^"]+)"></script>',lambda m:'<script>\n'+read(m.group(1))+'\n</script>',html)
    asset_refs=set(re.findall(r'''assets/[^"')]+''',html))
    for asset in sorted(asset_refs):
        if os.path.isfile(os.path.join(ROOT,asset)):
            html=html.replace(asset,datauri(asset))
    return html
pages={}
for name in ('index','work','about','ponder','tukutuku','evanescent'):
    pages[name]=inline(read(name+'.html'))
blob=json.dumps(pages).replace('</','<\\/').replace('<!--','<\\!--')
loader='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Sumaya Abrahams</title></head>
<body><script>
var PAGES=%s;
window.__sbaPreview=function(href){var k=String(href||'').split('#').pop().split('/').pop().replace('.html','')||'index';if(!PAGES[k])k='index';
 document.open();document.write(PAGES[k]);document.close()};
window.__sbaPreview(location.hash.replace('#','')||'index');
</script></body></html>
'''%blob
os.makedirs(os.path.join(ROOT,'dist'),exist_ok=True)
open(os.path.join(ROOT,'dist','preview.html'),'w',encoding='utf-8').write(loader)
print('built dist/preview.html',len(loader),'bytes')
