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
    zi=lambda:(g.tap('[data-tab=ziele]'),g.tap('[data-z=ab]'),g.wait_for_timeout(200));G=lambda q:g.locator('#regal .gj',has_text=q)
    def neu(x,art,n=None):
        g.tap('#regal .tkh [data-jn]');g.fill('#j1',x);g.select_option('#j8',art)
        if n and art=='f':g.fill('[data-st="0"]',str(n));g.locator('[data-st="0"]').blur()
        elif n:g.fill('#j9',str(n));g.locator('#j9').blur()
        print('  +',x,g.input_value('#j9'),g.locator('#j10').is_visible());g.tap('#jf .btn');g.wait_for_timeout(250)
    zi();neu('Ein Film','v');neu('Mini-Serie','f',2);neu('Ausflug','a',1);neu('Trilogie','v',3)
    G('Ein Film').tap();g.wait_for_timeout(300);print('1',T('#v-glas'),g.locator('#jrv').is_visible());g.tap('#jn');g.wait_for_timeout(500);print('2',T('#hzd')[:90]);g.tap('#hz1');g.wait_for_timeout(400);print('  ',T('#v-glas'));S('rv1')
    g.tap('#jrs [data-s="4"]');g.fill('#jrx','Sehr schön <b>\nDas Ende war traurig');S('rv2');g.tap('#jrb');g.wait_for_timeout(300);print('3',T('#v-glas'),'|',T('#ut'))
    prof('b');g.wait_for_timeout(300);g.locator('#hzd').is_visible() and g.tap('#hz2');zi();print('4',T('#regal'));G('Ein Film').tap();g.wait_for_timeout(300);print('  ',T('#jrv'));S('rv3');g.tap('#jrs [data-s="5"]');g.tap('#jrb');g.wait_for_timeout(300);print('5',T('#jrv'),g.locator('#jro .an').count());S('rv4')
    g.tap('[data-rve]');print('6',g.input_value('#jrx')=='',g.locator('#jrs .an').count());g.tap('#jrs [data-s="2"]');g.tap('#jrb');g.wait_for_timeout(300);print('  ',g.locator('#jro .an').count());g.tap('#ub');g.wait_for_timeout(300);print('  undo',g.locator('#jro .an').count())
    zi();print('7',T('#regal'));S('rv5');G('Ausflug').tap();g.wait_for_timeout(200);g.tap('#jn');g.wait_for_timeout(500);print('8',T('#hzd')[:80]);g.tap('#hz1');g.wait_for_timeout(300);print('  ',g.locator('#jrv').is_visible())
    zi();G('Mini').tap();g.wait_for_timeout(200);g.tap('#jn');g.wait_for_timeout(200);print('9',g.locator('#jrv').is_visible());g.tap('#jn');g.wait_for_timeout(500);print('  ',T('#hzd')[:80]);g.tap('#hz2');g.wait_for_timeout(200);print('  ',g.locator('#jrv').is_visible())
    zi();G('Tril').tap();g.wait_for_timeout(200);print('10',T('#v-glas'))
    g.set_viewport_size({'width':320,'height':640});zi();G('Mini').tap();g.wait_for_timeout(200);print('320',g.evaluate("document.documentElement.scrollWidth-innerWidth"));print(er)
