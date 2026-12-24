"""Plays Storywood in the iPad simulator's own Safari. Temporary."""
import json, subprocess, sys, time, urllib.request
D='http://localhost:4445'; U='http://localhost:4173'
def rq(m,p,b=None):
    r=urllib.request.Request(D+p,method=m,data=None if b is None else json.dumps(b).encode(),headers={'content-type':'application/json'})
    try: return json.load(urllib.request.urlopen(r,timeout=240))['value']
    except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:400])
for go_again in range(4):
    try:
        s=rq('POST','/session',{'capabilities':{'alwaysMatch':{'browserName':'safari','platformName':'iOS','safari:useSimulator':True,'safari:deviceUDID':sys.argv[1]}}}); break
    except Exception as e: print('no session yet',e,flush=True); time.sleep(10)
print(json.dumps(s['capabilities'])); S='/session/'+s['sessionId']
def js(c,*a): return rq('POST',S+'/execute/sync',{'script':c,'args':list(a)})
def tap(css,n=0):
    els=rq('POST',S+'/elements',{'using':'css selector','value':css}); e=list(els[n].values())[0]
    rq('POST',S+f'/element/{e}/click',{}); return e
def shot(n): subprocess.run(['xcrun','simctl','io','booted','screenshot',f'shots/{n}.png'],check=False)
WATCH="""if(!window.log){window.log=[];const L=(...a)=>log.push([Math.round(performance.now()),...a].join(' '));
const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const u=this.src.slice(-14);const r=p.call(this);r.then(()=>L('play ok',u),e=>L('play refused',u,e.name));
 if(!this.w){this.w=1;for(const n of ['playing','ended','pause','error'])this.addEventListener(n,()=>L('audio',n,this.src.slice(-14)))}return r};
const k=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{L('speak',u.text);for(const n of ['start','end','error'])u.addEventListener(n,e=>L('speech',n,u.text,e.error||''));k(u)};
document.addEventListener('visibilitychange',()=>L('visible',!document.hidden))}"""
def log(n): print('---',n); print('\n'.join(js('const l=log.splice(0);return l')),flush=True)
def go(h): rq('POST',S+'/url',{'url':U+'/#/'+h}); js(WATCH)
def step(name,f):
    try: f()
    except Exception as e: print('!!',name,repr(e)[:500],flush=True)
    shot(name)
print(js('return [innerWidth,innerHeight,navigator.userAgent,navigator.maxTouchPoints,!!navigator.canShare&&navigator.canShare({files:[new File(["{}"],"a.json",{type:"application/json"})]}),speechSynthesis.getVoices().length]'))
def children():
    go('children'); time.sleep(1); e=tap('input'); rq('POST',S+f'/element/{e}/value',{'text':'Ada'}); print('typed',js('return document.querySelector("input").value'))
    tap('.big-button'); time.sleep(5); print('unheard',js('return !!document.querySelector("[data-unheard]")'),'open',js('return !!document.querySelector(".word-choice:not(:disabled)")')); log('first question')
step('starting-check',children)
def check():
    for i in range(20):
        if not js('return !!document.querySelector(".word-choice")'): break
        if js('return !!document.querySelector(".word-choice:not(:disabled)")'): tap('.word-choice')
        time.sleep(3)
    print('check finished',js('return document.querySelector("h1")?.textContent')); log('check')
step('check-done',check)
def lesson():
    go('pattern/short-a'); time.sleep(4); log('lesson')
    for i in range(3): tap('.lesson-word button',i); time.sleep(5)
    print('tapped',js('return document.querySelectorAll("[data-tapped]").length')); log('words')
step('lesson',lesson)
def away():
    tap('.next-button'); time.sleep(.3)
    subprocess.run(['xcrun','simctl','launch','booted','com.apple.Preferences']); time.sleep(6); shot('away')
    subprocess.run(['xcrun','simctl','launch','booted','com.apple.mobilesafari']); time.sleep(6)
    print('ready',js('return document.querySelector(".word-card")?.getAttribute("aria-disabled")'),'unheard',js('return !!document.querySelector("[data-unheard]")')); log('away and back')
step('away-and-back',away)
for h in ['','clearing/short-vowels','sentences/short-a','treehouse','story/the-cake','grown-ups']:
    step('screen-'+(h.replace('/','-') or 'wood'),lambda:(go(h),time.sleep(2)))
print('saved',js('return localStorage.storywood?.length'))
rq('DELETE',S)
