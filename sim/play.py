"""Plays the built app in the iPad simulator's Safari with real touches (idb). The page reports to this script. Temporary."""
import json, subprocess, sys, threading, time, http.server, functools, os
ID=sys.argv[1]; state={}; log=[]
INJECT='''<script>(()=>{const L=(...a)=>navigator.sendBeacon('/log',JSON.stringify({log:[Math.round(performance.now()),...a].join(' ')}));
const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const u=this.src.slice(0,5)==='data:'?'silence':this.src.split('/voice/')[1];const r=p.call(this);r.then(()=>L('play ok',u),e=>L('play refused',u,e.name));
if(!this.w){this.w=1;for(const n of ['ended','error'])this.addEventListener(n,()=>L('audio',n,(this.src.split('/voice/')[1]||'silence')))}return r};
for(const n of ['touchstart','pointercancel','click','contextmenu'])addEventListener(n,e=>L('event',n,e.target.getAttribute?.('aria-label')||e.target.className?.baseVal||e.target.className),true);
document.addEventListener('visibilitychange',()=>L('visible',!document.hidden));addEventListener('error',e=>L('ERROR',e.message));
setInterval(()=>{const q={};for(const s of ['input','.big-button','.back-to-wood','.hear-button','.word-choice','.sounded-word','.next-button','.word-card','.tile','.board','.tap','.story-button','.quiet-button']){q[s]=[...document.querySelectorAll(s)].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,t:e.getAttribute('aria-label')||e.textContent,off:e.disabled||e.getAttribute('aria-disabled')==='true'}})}
fetch('/state',{method:'POST',body:JSON.stringify({q,hash:location.hash,top:screen.height-innerHeight,inner:[innerWidth,innerHeight],tapped:document.querySelectorAll('[data-tapped]').length,unheard:!!document.querySelector('[data-unheard]'),value:document.querySelector('input')?.value,board:document.querySelector('.board')?.getAttribute('aria-label'),sel:String(getSelection()),saved:localStorage.storywood?.length})}).catch(()=>{})},300)})()</script>'''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        if self.path.split('?')[0]=='/':
            b=open('dist/index.html').read().replace('<head>','<head>'+INJECT,1).encode(); self.send_response(200); self.send_header('content-type','text/html'); self.send_header('content-length',str(len(b))); self.end_headers(); self.wfile.write(b)
        else: super().do_GET()
    def do_POST(self):
        d=json.loads(self.rfile.read(int(self.headers['content-length']))); 
        if 'log' in d: log.append(d['log'])
        else: state.update(d,at=time.time())
        self.send_response(204); self.end_headers()
s=http.server.ThreadingHTTPServer(('',4173),functools.partial(H,directory='dist')); threading.Thread(target=s.serve_forever,daemon=True).start()
def sh(*a):
    r=subprocess.run(a,capture_output=True,text=True,timeout=240)
    if r.returncode: print('  sh',a[:4],r.stderr[-300:])
def shot(n): sh('xcrun','simctl','io',ID,'screenshot',f'shots/{n}.png')
def open_(h): sh('xcrun','simctl','openurl',ID,'http://localhost:4173/#/'+h); time.sleep(5)
def els(sel): return state.get('q',{}).get(sel,[])
def at(e): return str(round(e['x'])),str(round(e['y']+state['top']))
def tap(sel,n=0,text=None,hold=None):
    time.sleep(.7); es=[e for e in els(sel) if text is None or e['t']==text]
    if len(es)<=n: raise RuntimeError(f'no {sel} {text}; at '+state.get('hash',''))
    sh('idb','ui','tap','--udid',ID,*at(es[n]),*(['--duration',str(hold)] if hold else []))
def out(n):
    time.sleep(.6); print('---',n,{k:v for k,v in state.items() if k not in('q','at')}); print('\n'.join('   '+l for l in log)); log.clear(); sys.stdout.flush()
def step(n,f):
    try: f()
    except Exception as e: print('!!',n,repr(e)[:300])
    out(n)
    try: shot(n)
    except Exception as e: print('no picture',repr(e)[:80])
def new():
    open_(''); time.sleep(8); print(state.get('inner')); tap('input'); time.sleep(2); sh('idb','ui','text','--udid',ID,'Ada'); time.sleep(1); shot('typing'); out('typed'); tap('.big-button'); time.sleep(5)
def check():
    for i in range(12):
        if not els('.word-choice'): break
        for _ in range(12):
            if els('.word-choice') and not els('.word-choice')[0]['off']: break
            time.sleep(.5)
        tap('.word-choice'); time.sleep(1)
def lesson():
    open_('pattern/short-a'); time.sleep(6)
    for i in range(3): tap('.sounded-word',i); time.sleep(5)
def held(): tap('.sounded-word',0,hold=1.5); time.sleep(2)
def away():
    tap('.next-button'); time.sleep(.2); sh('xcrun','simctl','launch',ID,'com.apple.Preferences'); time.sleep(5); out('away'); sh('xcrun','simctl','launch',ID,'com.apple.mobilesafari'); time.sleep(5)
def lock():
    tap('.hear-button'); time.sleep(.3); sh('idb','ui','button','--udid',ID,'LOCK'); time.sleep(4); sh('idb','ui','button','--udid',ID,'LOCK'); time.sleep(1); sh('idb','ui','button','--udid',ID,'HOME'); time.sleep(5)
def wood(): open_(''); tap('.tap',0); time.sleep(3)
for i in range(6):
    try: open_('')
    except Exception as e: print('slow start',repr(e)[:80])
    time.sleep(15)
    if state: break
print('page reporting',bool(state),flush=True)
for n,f in [('new-child',new),('check',check),('lesson',lesson),('held-word',held),('away-and-back',away),('wood',wood),('lock-and-back',lock)]: step(n,f)
