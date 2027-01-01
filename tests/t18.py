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
    g=c.new_page();er=[];g.on('pageerror',lambda e:(er.append(str(e)),print('FEHLER',e.stack[:300])));U='http://localhost:8125/zuhause/#haus=testtesttesttesttest7777'
    T=lambda q:g.inner_text(q).replace('\n',' ');S=lambda n:(g.wait_for_timeout(400),g.evaluate("document.getElementById('undo').hidden=true"),g.screenshot(path=f'{BILD}{n}.png'))
    g.goto(U,wait_until='domcontentloaded');g.wait_for_selector('#v-profil:not([hidden])',timeout=20000)
    g.fill('#pn-a','Anna');g.fill('#pn-b','Ben');g.locator('#pn-b').blur();g.tap('[data-me=a]')
    K='testtesttesttesttest7777'
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    last=lambda x:g.locator('.v:not([hidden]) .task',has_text=x).first
    W=lambda js:g.evaluate("async()=>{const h=firebase.firestore().collection('s').doc('"+K+"');const T=async x=>(await h.collection('tasks').get({source:'cache'})).docs.find(d=>d.data().text===x);const Y=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};"+js+"}")
    iso=lambda n:g.evaluate(f"(()=>{{const d=new Date();d.setDate(d.getDate()+({n}));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}})()")
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    cell=lambda q:g.locator('.v:not([hidden]) .task',has_text=q).first
    ck=lambda q:cell(q).locator('.ck').get_attribute('aria-checked')
    g.tap('[data-r=wz]');g.fill('#qx','Regal putzen');g.select_option('#qp','20');g.select_option('#qw','ab');g.fill('#qd',iso(0));g.tap('#qb');g.wait_for_timeout(150)
    B=lambda:g.locator('#thp').is_visible() and T('#thp')
    pts=lambda:(g.tap('[data-tab=heute]'),g.wait_for_timeout(100),T('#hs'))[-1]
    op=lambda q:(g.tap('[data-tab=haus]'),g.tap('[data-r=wz]'),cell(q).locator('.open').tap(),g.wait_for_timeout(150))
    op('Regal');print('1',T('#tall'),'|',B());g.tap('#tall');g.wait_for_timeout(150);print('  ',T('#ut'),'|',T('#tp'),'|',B());S('h_1')
    g.tap('#thp');g.wait_for_timeout(200);print('2',T('#ut'),'|',T('#tp'),'|',T('#tall'),'|',B(),'|',T('#th'),pts());op('Regal');S('h_2')
    g.tap('#tall');g.wait_for_timeout(150);print('3 nur mein Teil auf',T('#tp'),B(),pts());op('Regal');g.tap('#tall');g.wait_for_timeout(100);g.tap('#thp');g.wait_for_timeout(100);print('4 seinen auf',T('#tp'),B(),pts());op('Regal');g.tap('#tall');g.wait_for_timeout(100)
    print('5 alles offen',T('#tp'),B());g.tap('#thp');g.wait_for_timeout(150);print('  ',T('#ut'),T('#tp'),pts())
    prof('b');op('Regal');print('6 Ben sieht',T('#tp'),'|',T('#tall'),'|',B())
    prof('a');g.tap('[data-tab=stats]');g.wait_for_timeout(200);print('7',T('#bigs'),'|',T('#hist'));S('h_3')
    g.locator('#hist .h').first.locator('.who').tap();g.wait_for_timeout(200);print('8 umgestellt auf Ben',T('#bigs'),T('#hist'));g.locator('#hist .h').first.locator('.who').tap();g.wait_for_timeout(200)
    g.locator('#hist .h .edt').first.tap();print('  Dialog Person sichtbar',g.locator('#nwl').is_visible(),'Haken',g.locator('#nml').is_visible());g.tap('#nc')
    g.tap('[data-tab=haus]');g.tap('[data-r=wz]');g.fill('#qx','Gardinen');g.select_option('#qp','40');g.select_option('#qw','ab');g.tap('#qb');g.wait_for_timeout(150);cell('Gardinen').locator('.open').tap()
    for x in('Stange','Waschen'):g.fill('#sx',x);g.tap('#sb');g.wait_for_timeout(100)
    g.locator('#tl .ck').first.tap();g.wait_for_timeout(150);print('9',T('#tl'));S('h_4');g.tap('.hlp');g.wait_for_timeout(150);print('  ',T('#ut'),T('#tl'),B(),T('#tp'))
    g.tap('[data-tab=stats]');g.wait_for_timeout(200);print('  ',T('#hist')[:260],'|',T('#often'))
    g.tap('[data-tab=haus]');g.tap('[data-r=wz]');g.tap('[data-mode=r]');g.fill('#qx','Bett machen');g.select_option('#qk','d');g.select_option('#qw','ab');g.tap('#qb');g.wait_for_timeout(150);cell('Bett').locator('.open').tap()
    g.tap('#na');print('10',T('#nmt'));g.select_option('#nw','ab');print('  bei beide',g.locator('#nml').is_visible());g.select_option('#nw','b');print('  ',T('#nmt'));g.select_option('#nw','a');g.check('#nm');S('h_5');g.tap('#nb2');g.wait_for_timeout(200);print('  ',T('#ut'),T('#tp'),T('#th'))
    g.tap('#tall');g.wait_for_timeout(150);print('11 heute nur meiner, seiner bleibt offen:',T('#tp'));g.tap('#thp');g.wait_for_timeout(150);print('  ',T('#tp'),T('#tall'));g.tap('#ub');g.wait_for_timeout(150);print('  Rückgängig',T('#tp'))
    g.tap('#back');g.wait_for_timeout(300);g.tap('[data-mode=o]');g.fill('#qx','Seins');g.select_option('#qw','b');g.tap('#qb');g.wait_for_timeout(150);cell('Seins').locator('.ck').tap();g.wait_for_timeout(150);g.tap('[data-tab=stats]');g.wait_for_timeout(150);print('12 seine eigene Aufgabe',T('#hist')[:120],T('#bigs'))
    print(er)
