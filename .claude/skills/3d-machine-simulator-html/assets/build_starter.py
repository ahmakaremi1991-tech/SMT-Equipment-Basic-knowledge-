"""Build starter.html — one self-contained, offline HTML page (three.js r147 inlined) in the house style.
Usage: python3 build_starter.py <three-package-dir> [out.html]
   e.g. npm install three@0.147.0 --prefix lib && python3 build_starter.py lib/node_modules/three
Copy this script and starter_cell.js for a new machine; keep page.py / shell.* / common.js / perf.js as they are."""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D)
from page import page
L=sys.argv[1] if len(sys.argv)>1 else os.path.join(D,'lib','node_modules','three')
OUT=sys.argv[2] if len(sys.argv)>2 else os.path.join(D,'starter.html')
rd=lambda p:open(p,encoding='utf-8').read()
LIBS=''.join('<script>'+rd(os.path.join(L,*p))+'</script>\n' for p in [('build','three.min.js'),('examples','js','controls','OrbitControls.js'),('examples','js','utils','BufferGeometryUtils.js')])
bar=('<button id="bStart">START</button>'
     '<div class="sep"></div><span class="lbl">Speed</span><button data-s="1" class="on">1×</button><button data-s="2">2×</button><button data-s="4">4×</button>'
     '<div class="sep"></div><button data-v="over">Overview</button><button data-v="robot">Robot</button>'
     '<div class="sep"></div><button id="bHood">Open hood</button><button id="bXray">X-ray</button>')
stage=('<div id="hint" data-ov="hint">Drag = rotate · Wheel = zoom · Right-drag = pan</div>'
       '<div id="perf" class="panel" data-ov="perf"></div>'
       '<div id="hud" class="panel" data-ov="hud"><h2>CELL STATUS</h2><div id="hudBody"></div><div id="log" data-ov="log"></div></div>')
quality=('<div class="sec"><h3>Graphics quality</h3><div class="seg2" style="display:grid;grid-template-columns:repeat(3,1fr)"><button data-q="auto">Auto</button><button data-q="high">High</button><button data-q="low">Low</button></div>'
         '<p class="note">Auto switches to Low (no shadows, lower resolution) if the device is too slow.</p></div>')
css="#perf{left:12px;top:150px;padding:6px 10px;font:11px/1.5 Consolas,Menlo,monospace;color:var(--mut)}#perf b{color:var(--tx)}#hud{width:300px}"
js=("<script>\n'use strict';\nwindow.SMT_CFG={shadow:2200,shadowFar:9000,shadowMap:2048,maxDist:12000,esd:4200,contact:[3000,2000]};\n"
    +rd(os.path.join(D,'common.js')).replace("'use strict';\n","",1)+rd(os.path.join(D,'perf.js'))+rd(os.path.join(D,'starter_cell.js'))+"\n</script>")
html=page(dict(title='ROBOT CELL — starter · 3D machine simulator',fn='ROBOT CELL',
  sub='Starter template: a conveyor brings boxes, a 4-axis arm picks and places them on a tray. Replace the model with your machine.',
  overlays=[('title','Title',True),('cycle','Cycle time',True),('hud','Status panel',True),('log','Event log',True),('hint','Mouse hint',True),('perf','Performance',False)],
  specs=[('Units','mm, Y up, flow left → right'),('Robot reach','≈ 980 mm (L1 520 + L2 460)'),('Conveyor','233 mm/s (14 m/min)')],
  extra_side=quality,flow=['CONVEYOR','ROBOT','TRAY'],flow_title='Cell flow',stage_html=stage,toolbar=bar,libs=LIBS,script=js,css=css))
open(OUT,'w',encoding='utf-8').write(html);print(OUT,len(html)//1024,'KB')
