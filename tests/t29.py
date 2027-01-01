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
    g.tap('[data-tab=ziele]');print('0',T('#zl'),g.locator('#zx').is_visible())
    def neu(x,z,f,**k):
        g.tap('#act');g.fill('#gx',x);g.fill('#gn',str(z));g.select_option('#gfz',f)
        if f=='x':g.fill('#gxn',str(k['n']));g.select_option('#gxu',k['u']);g.fill('#gxs',k.get('s',iso(0)))
        t=T('#gi');
        if k.get('shot'):S(k['shot'])
        g.tap('#gf .btn');g.wait_for_timeout(150);print('  +',x,'|',t)
    neu('Lesen',2,'d',shot='o1');neu('Laufen',4,'m');neu('Museum',1,'y');neu('Sauna',1,'x',n=10,u='d',shot='o2');neu('Eltern',2,'x',n=3,u='w',s=iso(-5));neu('Zahnarzt',1,'x',n=2,u='m',s='2026-10-31');neu('Seiten',30,'m');neu('Yoga',3,'w')
    print('1',T('#zl'));S('o3');G=lambda q:g.locator('#zl .task',has_text=q)
    for q in('Lesen','Lesen','Sauna','Laufen','Yoga'):G(q).locator('.ck').tap();g.wait_for_timeout(180);print('  ',q,T('#ut'))
    print('2',T('#zl'));G('Sauna').locator('.open').tap();g.wait_for_timeout(150);print('  ',T('#ti'),'|',T('#tp'),'|',T('#tall'));g.tap('#act');print('  bearbeiten',g.input_value('#gfz'),g.input_value('#gxn'),g.input_value('#gxu'),g.input_value('#gxs'));g.select_option('#gfz','m');g.fill('#gn','2');g.tap('#gf .btn');g.wait_for_timeout(150);print('  ',T('#ti'),T('#tp'));g.tap('#na');g.fill('#nd',iso(-1));g.tap('#nb2');g.wait_for_timeout(200);print('  nachgetragen',T('#ut'),T('#tp'))
    neu2=None;g.tap('[data-tab=stats]');g.wait_for_timeout(150);print('3',T('#zr'),'|',T('#gut'));g.tap('[data-tab=heute]');print('4 heute',T('#hp'))
    g.evaluate("document.documentElement.style.width");print('320',g.evaluate("document.documentElement.scrollWidth-innerWidth"))
    for d in('2026-12-28','2027-01-02','2027-01-07'):
        q=c.new_page();q.on('pageerror',lambda e:print('FEHLER',e));q.clock.set_fixed_time(d+'T10:00:00');q.goto(U,wait_until='domcontentloaded');q.wait_for_function('!document.getElementById("act").disabled',timeout=60000);q.wait_for_timeout(300);q.tap('[data-tab=ziele]');q.wait_for_timeout(100);print(d,q.inner_text('#zl').replace('\n',' '));q.close()
    print(er)
