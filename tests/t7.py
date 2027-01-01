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
    if u.split('#')[0].split('?')[0].endswith('/zuhause/'):return r.fulfill(body=open(APP).read().replace('#qa,#za,.buyf{display:none!important}','').replace('live=!s.metadata.fromCache','live=true'),content_type='text/html')
    if 'localhost' in u:return r.continue_()
    return r.abort()
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(timezone_id='Europe/Berlin',viewport={'width':390,'height':760},device_scale_factor=2,has_touch=True,is_mobile=True,service_workers='block',color_scheme='light');c.route('**/*',route);c.add_init_script("Object.defineProperty(Navigator.prototype,'onLine',{get:()=>false})")
    g=c.new_page();er=[];g.on('pageerror',lambda e:(er.append(str(e)),print('FEHLER',e.stack[:300])));U='http://localhost:8125/zuhause/#haus=testtesttesttesttest4444'
    T=lambda q:g.inner_text(q).replace('\n',' ');S=lambda n:(g.wait_for_timeout(400),g.evaluate("document.getElementById('undo').hidden=true"),g.screenshot(path=f'{BILD}{n}.png'))
    g.goto(U,wait_until='domcontentloaded');g.wait_for_selector('#v-profil:not([hidden])',timeout=20000)
    g.fill('#pn-a','Lea');g.fill('#pn-b','Tom');g.locator('#pn-b').blur();g.tap('[data-me=a]')
    K='testtesttesttesttest4444'
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    last=lambda x:g.locator('.v:not([hidden]) .task',has_text=x).first
    W=lambda js:g.evaluate("async()=>{const h=firebase.firestore().collection('s').doc('"+K+"');const T=async x=>(await h.collection('tasks').get({source:'cache'})).docs.find(d=>d.data().text===x);const Y=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};"+js+"}")
    iso=lambda n:g.evaluate(f"(()=>{{const d=new Date();d.setDate(d.getDate()+({n}));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}})()")
    g.tap('[data-tab=heute]');print('0',T('#v-heute'));g.tap('[data-hz=w]');print('  ',T('#hp'),T('#hl'))
    g.tap('[data-tab=haus]');g.tap('[data-r=ku]')
    def add(x,w,d=None):
        g.fill('#qx',x);g.select_option('#qw',w)
        if d is not None:g.fill('#qd',iso(d))
        g.tap('#qb');g.wait_for_timeout(120)
    add('Müll','b',0);add('Fenster','ab',1);add('Regal','0',9);add('Ohne Datum','a');S('h_neu');print('1',T('#rl'),'| Datum geleert:',repr(g.input_value('#qd')),'Person bleibt:',g.input_value('#qw'))
    g.tap('[data-mode=r]');g.select_option('#qk','d');add('Spülmaschine','a');g.wait_for_timeout(100);last('Spülmaschine').locator('.ck').tap();add('Bad','b')
    g.tap('[data-tab=ziele]');g.fill('#zx','Lesen');g.tap('#zb')
    g.tap('[data-tab=heute]');g.tap('[data-hz=d]');g.wait_for_timeout(150);print('2 Heute',T('#hp'),'|',T('#hl'));S('h_heute');g.tap('[data-hz=w]');g.wait_for_timeout(150);print('3 Woche',T('#hp'),'|',T('#hl'));S('h_woche')
    g.tap('#hf [data-f=b]');g.wait_for_timeout(100);print('4 nur Tom',T('#hp'));g.tap('#hf [data-f=""]')
    g.tap('#act');g.fill('#ex','Termin');g.fill('#ed',iso(1));g.select_option('#ew','a');S('h_dlg');g.tap('#ef .btn');g.wait_for_timeout(200);print('5',T('#ti'),T('#ptx'))
    g.tap('#act');g.fill('#ed','');g.tap('#ef .btn');g.wait_for_timeout(200);print('6',T('#pt'));g.tap('[data-tab=heute]');last('Müll').locator('.open').tap();g.tap('#act');g.wait_for_timeout(100);print('7',g.is_disabled('#ed'),T('#edi'));g.tap('#ecan')
    for w in(320,375):g.set_viewport_size({'width':w,'height':600});[(g.tap(f'[data-tab={v}]'),g.wait_for_timeout(100),print(w,v,g.evaluate('document.documentElement.scrollWidth'))) for v in('heute',)];g.tap('[data-tab=haus]');g.tap('[data-r=ku]');print(g.evaluate('document.documentElement.scrollWidth'))
    print(er)
