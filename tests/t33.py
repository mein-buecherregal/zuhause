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
    g.tap('#hhz');S('bp0');g.tap('[data-dk="1"]');g.fill('#dkx','Fürs Kochen');g.locator('#dkx').blur();print('1',T('#dkg'));S('bp1');g.tap('#dkg5');g.wait_for_timeout(300);print('  ',T('#dkp'),'|',T('#dkg'));g.wait_for_timeout(2400);g.tap('[data-dk="0"]');g.tap('#dkg');g.wait_for_timeout(300);g.tap('#dkc')
    prof('b');g.wait_for_timeout(700);print('2',T('#hzd')[:110]);S('bp2');g.tap('#hz1');g.wait_for_timeout(500);print('  zweites',T('#hzd')[:80]);g.tap('#hz2');g.wait_for_timeout(300);print('  zu',g.locator('#hzd').is_visible())
    g.tap('[data-tab=stats]');print('3',T('#lead'),'|',T('#bigs'),'|',T('#hist'));S('bp3');g.locator('#hist .who').first.tap();g.wait_for_timeout(200);print('  ',T('#bigs'))
    g.tap('[data-sm=d]');g.wait_for_timeout(200);print('4',g.input_value('#gy'),T('#gc2')[:200],'|',T('#gl2'));g.tap('[data-sm=u]')
    g.locator('#hist .x').first.tap();g.wait_for_timeout(200);print('5',T('#bigs'))
    prof('a');g.wait_for_timeout(500);print('6',T('#hzd')[:60]);g.tap('#hz2')
    g.set_viewport_size({'width':320,'height':640});g.tap('[data-tab=haus]');g.tap('#hhz');print('320',g.evaluate("document.getElementById('dkd').scrollWidth-document.getElementById('dkd').clientWidth"));S('bp4');print(er)
