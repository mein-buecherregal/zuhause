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
    g=c.new_page();er=[];g.on('pageerror',lambda e:(er.append(str(e)),print('FEHLER',e.stack[:300])));U='http://localhost:8125/zuhause/#haus=testtesttesttesttest8642'
    T=lambda q:g.inner_text(q).replace('\n',' ');S=lambda n:(g.wait_for_timeout(400),g.evaluate("document.getElementById('undo').hidden=true"),g.screenshot(path=f'{BILD}{n}.png'))
    g.goto(U,wait_until='domcontentloaded');g.wait_for_selector('#v-profil:not([hidden])',timeout=20000)
    g.fill('#pn-a','Anna');g.fill('#pn-b','Ben');g.locator('#pn-b').blur();g.tap('[data-me=a]')
    K='testtesttesttesttest8642'
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    last=lambda x:g.locator('.v:not([hidden]) .task',has_text=x).first
    W=lambda js:g.evaluate("async()=>{const h=firebase.firestore().collection('s').doc('"+K+"');const T=async x=>(await h.collection('tasks').get({source:'cache'})).docs.find(d=>d.data().text===x);const Y=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};"+js+"}")
    iso=lambda n:g.evaluate(f"(()=>{{const d=new Date();d.setDate(d.getDate()+({n}));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}})()")
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    cell=lambda q:g.locator('.v:not([hidden]) .task',has_text=q).first
    ck=lambda q:cell(q).locator('.ck').get_attribute('aria-checked')
    g.tap('[data-tab=heute]');print('leer',T('#v-heute')[90:]);S('u1');g.tap('[data-tkn]');g.tap('#tkq button >> nth=0');S('u2');g.tap('#tkf .btn');g.wait_for_timeout(200)
    for x in('Spülmaschine ausräumen','Müll rausbringen'):g.tap('[data-tkn]');g.fill('#tkx',x);g.tap('#tkf .btn');g.wait_for_timeout(150)
    print('1',T('#msg'),T('#hi'));K=lambda q:g.locator('.tkc',has_text=q)
    K('einräumen').locator('.tp1').tap();g.wait_for_timeout(200);print('2',T('#ut'),T('#hi'),T('#hs'));K('einräumen').locator('.tp1').tap();g.wait_for_timeout(200);print('  ',T('#hi')[:80]);g.tap('#ub');g.wait_for_timeout(200);print('  undo',T('#hi')[:80])
    K('Müll').locator('.open').tap();g.wait_for_timeout(200);print('  öffnet',T('#tn'),T('#ti'));g.tap('#back');g.wait_for_timeout(300)
    g.tap('[data-tab=haus]');g.tap('[data-r=ku]');g.tap('[data-mode=r]')
    for x,f,w in(('Herd','d','a'),('Tisch','d','0'),('Seins','d','b'),('Boden','w','a'),('Kühlschrank','m','a')):g.fill('#qx',x);g.select_option('#qk',f);g.select_option('#qw',w);g.tap('#qb');g.wait_for_timeout(120)
    g.tap('[data-mode=o]');g.fill('#qx','Paket');g.fill('#qd',iso(0));g.select_option('#qw','a');g.tap('#qb');g.wait_for_timeout(150)
    g.tap('[data-tab=heute]');g.wait_for_timeout(200);print('3',T('#hp'),'|',T('#hl'));S('u3');g.tap('[data-hall]');print('  mit Ben',T('#hp')[:40],T('#hl'));g.tap('[data-hall]')
    for x in('Herd','Tisch','Paket'):g.locator('#hp .task',has_text=x).locator('.ck').tap();g.wait_for_timeout(150)
    print('4',T('#hp'),'|',T('#hl'));
    if g.locator('[data-hw2]').count():g.tap('[data-hw2]');print('  Woche',T('#hp')[:160])
    g.tap('[data-hz=d]');g.set_viewport_size({'width':320,'height':640});S('u4');print('320',g.evaluate('document.documentElement.scrollWidth-innerWidth'),er)
