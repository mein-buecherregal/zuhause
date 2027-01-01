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
    g.tap('[data-tab=heute]')
    for x in('Spülmaschine einräumen','Spülmaschine ausräumen','Wäsche an machen','Wäsche aufhängen','Um Essen kümmern','Müll','Irgendwas Besonderes'):g.tap('[data-tkn]');g.fill('#tkx',x);g.tap('#tkf .btn');g.wait_for_timeout(150)
    g.tap('[data-tab=ziele]');g.tap('#act');g.fill('#gx','Eine Seite lesen');g.select_option('#gfz','i');g.tap('#gf .btn');g.tap('[data-tab=heute]')
    R=lambda q:g.locator('#hi .tkc',has_text=q)
    for q in('ausr','ausr','Essen','Seite'):R(q).locator('.tp1').tap();g.wait_for_timeout(200)
    print('1',T('#hi'));prof('b');g.tap('[data-tab=heute]');print('2 b sieht kein Minus',R('ausr').locator('.tm').is_visible());R('ausr').locator('.tp1').tap();g.wait_for_timeout(200);print('  ',T('#hi'));S('tk1')
    R('ausr').locator('.tm').tap();g.wait_for_timeout(250);print('3',T('#ut'),'|',R('ausr').inner_text().replace('\n',' '));g.tap('#ub');g.wait_for_timeout(250);print('  undo',R('ausr').inner_text().replace('\n',' '))
    prof('a');g.tap('[data-tab=heute]')
    for i in range(2):R('ausr').locator('.tm').tap();g.wait_for_timeout(250);print('4',R('ausr').inner_text().replace('\n',' '),R('ausr').locator('.tm').is_visible())
    R('Seite').locator('.tm').tap();g.wait_for_timeout(200);print('5',R('Seite').inner_text().replace('\n',' '))
    R('Besond').locator('.open').tap();g.wait_for_timeout(200);g.tap('#tk summary');S('tk2');g.tap('[data-ic=herz]');g.wait_for_timeout(200);g.tap('#back');g.wait_for_timeout(300);S('tk3')
    g.tap('[data-tab=stats]');print('6',T('#bigs'),'|',T('#hist'))
    g.set_viewport_size({'width':320,'height':640});g.tap('[data-tab=heute]');print('320',g.evaluate("document.documentElement.scrollWidth-innerWidth"));S('tk4')
    print(er)
