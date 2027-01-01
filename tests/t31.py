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
    g.tap('[data-tab=ziele]');g.tap('#act');g.fill('#gx','Eine Seite lesen');g.select_option('#gfz','i');print('0',g.input_value('#gq'),T('#gi'),g.locator('#gn').is_visible());S('ti1');g.tap('#gf .btn')
    g.tap('#act');g.fill('#gx','Laufen');g.fill('#gn','2');g.tap('#gf .btn');g.tap('#act');g.fill('#gx','Pflanze');g.select_option('#gfz','i');g.select_option('#gw','ab');g.tap('#gf .btn');g.tap('#act');g.fill('#gx','Ben Sport');g.select_option('#gfz','i');g.select_option('#gw','b');g.tap('#gf .btn');g.wait_for_timeout(200)
    R=lambda q:g.locator('#zl .task',has_text=q)
    for i in range(3):R('Seite').locator('.tp1').tap();g.wait_for_timeout(200);print('1',T('#ut'))
    g.tap('#ub');g.wait_for_timeout(200);print('2',T('#zl'));S('ti2')
    R('Seite').locator('.open').tap();g.wait_for_timeout(200);print('3',T('#v-task'));S('ti3');g.tap('#tall');g.wait_for_timeout(200);print(' ',T('#tk'))
    g.tap('#na');g.fill('#nd',iso(-1));g.tap('#nb2');g.wait_for_timeout(200);print('  nach',T('#ut'),T('#tk'));g.tap('#act');print('  edit',g.input_value('#gfz'),g.input_value('#gq'));g.tap('#gc')
    g.tap('[data-tab=heute]');print('4',T('#hi'),'|',T('#hp'));g.locator('#hi .tkc',has_text='Pflanze').locator('.tp1').tap();g.wait_for_timeout(200);print('  ',T('#hi'));S('ti4')
    g.tap('[data-hz=w]');print('5',T('#hp'));g.tap('[data-tab=stats]');print('6',T('#zr'),'|',T('#gut'),'|',T('#bigs'))
    g.tap('[data-tab=ziele]');R('Laufen').locator('.open').tap();g.tap('#act');g.select_option('#gfz','i');g.tap('#gf .btn');g.wait_for_timeout(200);print('7',T('#ti'),T('#tk'));g.tap('#act');g.select_option('#gfz','m');g.fill('#gn','4');g.tap('#gf .btn');g.wait_for_timeout(200);print('  ',T('#ti'),T('#tp'))
    g.set_viewport_size({'width':320,'height':640});print('320',g.evaluate("document.documentElement.scrollWidth-innerWidth"))
    print(er)
