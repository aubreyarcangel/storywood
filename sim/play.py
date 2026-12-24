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
    x,y=js('const e=document.querySelectorAll(arguments[0])[arguments[1]],r=e.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]',css,n)
    rq('POST',S+'/actions',{'actions':[{'type':'pointer','id':'finger'+str(n),'parameters':{'pointerType':'touch'},'actions':[{'type':'pointerMove','duration':0,'x':x,'y':y},{'type':'pointerDown','button':0},{'type':'pause','duration':80},{'type':'pointerUp','button':0}]}]})
def drag(css,to):
    x,y,u,v=js('const c=q=>{const r=document.querySelector(q).getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]};return [...c(arguments[0]),...c(arguments[1])]',css,to)
    rq('POST',S+'/actions',{'actions':[{'type':'pointer','id':'dragger','parameters':{'pointerType':'touch'},'actions':[{'type':'pointerMove','duration':0,'x':x,'y':y},{'type':'pointerDown','button':0},{'type':'pointerMove','duration':500,'x':u,'y':v},{'type':'pointerUp','button':0}]}]})
def shot(n): subprocess.run(['xcrun','simctl','io','booted','screenshot',f'shots/{n}.png'],check=False)
WATCH="""if(!window.log){window.log=[];const L=(...a)=>log.push([Math.round(performance.now()),...a].join(' '));
const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const u=this.src.slice(-14);const r=p.call(this);r.then(()=>L('play ok',u),e=>L('play refused',u,e.name));
 if(!this.w){this.w=1;for(const n of ['playing','ended','pause','error'])this.addEventListener(n,()=>L('audio',n,this.src.slice(-14)))}return r};
const k=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{L('speak',u.text);for(const n of ['start','end','error'])u.addEventListener(n,e=>L('speech',n,u.text,e.error||''));k(u)};
for(const n of ['touchstart','pointerdown','pointercancel','click'])addEventListener(n,e=>L('event',n,e.target.className?.baseVal??e.target.className,Math.round(e.clientX||0),Math.round(e.clientY||0)),true);document.addEventListener('visibilitychange',()=>L('visible',!document.hidden))}"""
def log(n): print('---',n); print('\n'.join(js('const l=log.splice(0);return l')),flush=True)
def go(h): rq('POST',S+'/url',{'url':U+'/#/'+h}); js(WATCH)
def step(name,f):
    try: f()
    except Exception as e: print('!!',name,repr(e)[:500],flush=True)
    shot(name)
print(js("""const f=(n,t)=>{try{return navigator.canShare({files:[new File(['{}'],n,{type:t})]})}catch(e){return String(e)}};return [innerWidth,innerHeight,isSecureContext,typeof navigator.share,typeof navigator.canShare,f('a.json','application/json'),f('a.txt','text/plain'),f('a.png','image/png')]"""))
def children():
    go('children'); time.sleep(1); tap('input'); time.sleep(1)
    e=list(rq('POST',S+'/element',{'using':'css selector','value':'input'}).values())[0]
    try: rq('POST',S+f'/element/{e}/value',{'text':'Ada'})
    except Exception as x: print('keys',x)
    print('typed',js('return document.querySelector("input").value')); tap('.big-button'); time.sleep(5)
    print('unheard',js('return !!document.querySelector("[data-unheard]")'),'open',js('return !!document.querySelector(".word-choice:not(:disabled)")')); log('first question')
def check():
    for i in range(16):
        if not js('return !!document.querySelector(".word-choice")'): break
        if js('return !!document.querySelector(".word-choice:not(:disabled)")'): tap('.word-choice')
        time.sleep(3)
    print('check finished',js('return document.querySelector("h1")?.textContent')); log('check')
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
step('starting-check',children)
step('check-done',check)
for h in ['','clearing/short-vowels','sentences/short-a','treehouse','story/the-cake','grown-ups']:
    step('screen-'+(h.replace('/','-') or 'wood'),lambda:(go(h),time.sleep(2)))
print('saved',js('return localStorage.storywood?.length'))
rq('DELETE',S)
