import os
H=os.path.dirname(os.path.abspath(__file__));FB=H+"/node_modules/firebase/";APP=H+"/../app/index.html";BILD=H+"/bilder/"
from playwright.sync_api import sync_playwright
import base64,json,time
b64=lambda o:base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
t=int(time.time());TOK=b64({'alg':'none'})+'.'+b64({'sub':'u1','user_id':'u1','iat':t,'exp':t+3600,'firebase':{'sign_in_provider':'anonymous'}})+'.x'
def route(r):
    u=r.request.url
    if 'firebasejs' in u:return r.fulfill(path=FB+u.split('/')[-1],content_type='text/javascript')
    if 'accounts:signUp' in u:return r.fulfill(json={'idToken':TOK,'refreshToken':'r','localId':'u1','expiresIn':'3600'})
    if 'accounts:lookup' in u:return r.fulfill(json={'users':[{'localId':'u1'}]})
    if u.split('#')[0].split('?')[0].endswith('/zuhause/'):return r.fulfill(body=open(APP).read().replace('live=!s.metadata.fromCache','live=true'),content_type='text/html')
    if 'localhost' in u:return r.continue_()
    return r.abort()
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(timezone_id='Europe/Berlin',viewport={'width':390,'height':760},device_scale_factor=2,has_touch=True,is_mobile=True,service_workers='block',color_scheme='light');c.route('**/*',route);c.add_init_script("Object.defineProperty(Navigator.prototype,'onLine',{get:()=>false})")
    g=c.new_page();er=[];g.on('pageerror',lambda e:(er.append(str(e)),print('FEHLER',e.stack[:300])));U='http://localhost:8125/zuhause/#haus=testtesttesttesttest1470'
    T=lambda q:g.inner_text(q).replace('\n',' ');S=lambda n:(g.wait_for_timeout(400),g.evaluate("document.getElementById('undo').hidden=true"),g.screenshot(path=f'{BILD}{n}.png'))
    g.goto(U,wait_until='domcontentloaded');g.wait_for_selector('#v-profil:not([hidden])',timeout=20000)
    g.fill('#pn-a','Anna');g.fill('#pn-b','Ben');g.locator('#pn-b').blur();g.tap('[data-me=a]')
    K='testtesttesttesttest1470'
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    last=lambda x:g.locator('.v:not([hidden]) .task',has_text=x).first
    W=lambda js:g.evaluate("async()=>{const h=firebase.firestore().collection('s').doc('"+K+"');const T=async x=>(await h.collection('tasks').get({source:'cache'})).docs.find(d=>d.data().text===x);const Y=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};"+js+"}")
    iso=lambda n:g.evaluate(f"(()=>{{const d=new Date();d.setDate(d.getDate()+({n}));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}})()")
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    cell=lambda q:g.locator('.v:not([hidden]) .task',has_text=q).first
    ck=lambda q:cell(q).locator('.ck').get_attribute('aria-checked')
    ad=lambda x,**d:W("h.collection('tasks').doc('t'+Math.random().toString(36).slice(2,10)).set("+json.dumps({**dict(text=x,g=2,pts=10,c=1766000000000),**d})+")")
    ad('Basis',room='ku',f='o');ad('KTick',room='ku',f='i');ad('BadTag',room='bz',f='d');ad('Gross',room='bz',f='o');ad('Woche',room='wz',f='w');ad('Monat',room='fl',f='m');ad('Tick',room='gb',f='i');ad('Geplant',room='sz',f='w',date=iso(1));ad('Mor',room='sz',f='m')
    g.wait_for_timeout(500);g.tap('[data-tab=haus]')
    P=lambda q:q.evaluate("[...document.querySelectorAll('#v-haus [data-r]')].map(b=>b.dataset.r+' '+b.querySelector('b').textContent).join(', ')+' | '+document.getElementById('pct').textContent")
    print('So',P(g))
    g.tap('[data-r=ku]');print(T('[data-mode=o]'),T('[data-mode=r]'));g.locator('#rl .task',has_text='Basis').locator('.ck').tap();g.wait_for_timeout(200);g.tap('[data-tab=haus]');print('Basis erledigt',P(g));S('pz1')
    g.tap('[data-r=wz]');g.tap('[data-mode=r]');print(T('[data-mode=r]'));S('pz2');g.locator('#rl .task').first.locator('.ck').tap();g.wait_for_timeout(200);print(T('[data-mode=r]'));g.tap('[data-tab=haus]');print('Woche erledigt',P(g))
    for d in('2026-12-28','2026-12-31','2027-01-03'):
        q=c.new_page();q.on('pageerror',lambda e:print('FEHLER',e));q.clock.set_fixed_time(d+'T10:00:00');q.goto(U,wait_until='domcontentloaded');q.wait_for_function('!document.getElementById("act").disabled',timeout=60000);q.wait_for_timeout(300);q.tap('[data-tab=haus]');q.wait_for_timeout(100);print(d,P(q));q.close()
    print(er)
