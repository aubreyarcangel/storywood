"""Opens a story question in the simulator's Safari, in two versions of the app, and pictures it. Temporary."""
import functools, http.server, json, subprocess, sys, threading, time
ID=sys.argv[1]; said=[]
SCRIPT='''<script>addEventListener('load',()=>{const say=(...a)=>fetch('/log',{method:'POST',body:JSON.stringify(a)});say('open',navigator.userAgent,innerWidth,innerHeight);
if(location.hash.includes('sentences')){let n=0;const t=setInterval(()=>{const p=document.querySelector('.picture');if(p||n++>60){clearInterval(t);return say('sentence',!!p)}const b=[...document.querySelectorAll('button')].find(b=>!b.disabled&&(/^I read it/.test(b.textContent)||b.getAttribute('aria-label')==='Next'));b&&b.click()},500);return}
const go=t=>{const b=[...document.querySelectorAll('button')].find(b=>!b.disabled&&(b.getAttribute('aria-label')||b.textContent).includes(t));b&&b.click();return !!b};let n=0;
const t=setInterval(()=>{if(document.querySelector('.story-choice')||n++>80){clearInterval(t);const look=w=>say(w,[...document.querySelectorAll('.story-choice,.story-choice *,.story-hear,.story-hear *')].map(e=>{const b=e.getBoundingClientRect();return [e.className||e.tagName,Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height),e.naturalWidth,getComputedStyle(e).padding,getComputedStyle(e).appearance].join(' ')}));setTimeout(()=>look('soon'),300);setTimeout(()=>look('later'),4000);return}
go('Read by myself')||go('Next')||go('I read it')},400)})</script>'''
def serve(folder,port):
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a): pass
        def log_request(self,code='-',size='-'):
            if 'webp' in self.path and str(code)!='200': said.append([folder,self.path,str(code)])
        def do_GET(self):
            if self.path.split('?')[0]=='/':
                b=open(folder+'/index.html').read().replace('<head>','<head>'+SCRIPT,1).encode(); self.send_response(200); self.send_header('content-type','text/html'); self.send_header('content-length',str(len(b))); self.end_headers(); self.wfile.write(b)
            else: super().do_GET()
        def do_POST(self):
            said.append([folder]+json.loads(self.rfile.read(int(self.headers['content-length'])))); self.send_response(204); self.end_headers()
    s=http.server.ThreadingHTTPServer(('',port),functools.partial(H,directory=folder)); threading.Thread(target=s.serve_forever,daemon=True).start()
serve('/tmp/eight',4171); serve('/tmp/fixed',4172)
def sh(*a):
    try: r=subprocess.run(a,capture_output=True,text=True,timeout=240); r.returncode and print(a[:4],r.stderr[-200:])
    except Exception as e: print(repr(e)[:150])
for port,name in ((4172,'warm'),(4171,'eight'),(4172,'fixed')):
    for place in (['story/got-you'] if name=='warm' else ['story/got-you','sentences/short-a']):
        n=len(said); sh('xcrun','simctl','openurl',ID,f'http://localhost:{port}/?{name}{len(said)}#/{place}')
        for _ in range(60):
            if any(x[1] in('later','sentence') for x in said[n:]): break
            time.sleep(1)
        time.sleep(2); sh('xcrun','simctl','io',ID,'screenshot',f'shots/{name}-{place[:5]}.png')
        for x in said[n:]: print(name,json.dumps(x)[:900],flush=True)
