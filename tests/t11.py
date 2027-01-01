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
    g=c.new_page();er=[];g.on('pageerror',lambda e:(er.append(str(e)),print('FEHLER',e.stack[:300])));U='http://localhost:8125/zuhause/#haus=testtesttesttesttest1111'
    T=lambda q:g.inner_text(q).replace('\n',' ');S=lambda n:(g.wait_for_timeout(400),g.evaluate("document.getElementById('undo').hidden=true"),g.screenshot(path=f'{BILD}{n}.png'))
    g.goto(U,wait_until='domcontentloaded');g.wait_for_selector('#v-profil:not([hidden])',timeout=20000)
    g.fill('#pn-a','Lea');g.fill('#pn-b','Tom');g.locator('#pn-b').blur();g.tap('[data-me=a]')
    K='testtesttesttesttest1111'
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    last=lambda x:g.locator('.v:not([hidden]) .task',has_text=x).first
    W=lambda js:g.evaluate("async()=>{const h=firebase.firestore().collection('s').doc('"+K+"');const T=async x=>(await h.collection('tasks').get({source:'cache'})).docs.find(d=>d.data().text===x);const Y=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};"+js+"}")
    iso=lambda n:g.evaluate(f"(()=>{{const d=new Date();d.setDate(d.getDate()+({n}));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}})()")
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    cell=lambda q:g.locator('.v:not([hidden]) .task',has_text=q).first
    ck=lambda q:cell(q).locator('.ck').get_attribute('aria-checked')
    g.tap('[data-r=wz]');g.fill('#qx','Regal putzen');g.select_option('#qp','20');g.select_option('#qw','ab');g.fill('#qd',iso(0));g.tap('#qb');g.wait_for_timeout(150)
    cell('Regal').locator('.ck').tap();g.wait_for_timeout(200);print('1 Lea hakt ab',T('#ut'),'|',T('#rl'),ck('Regal'),'durchgestrichen',cell('Regal').evaluate("e=>e.classList.contains('done')"));S('g_raum')
    cell('Regal').locator('.open').tap();g.wait_for_timeout(150);print('2',T('#tp'),'|',T('#tall'),'|',T('#ptx'));S('g_task')
    prof('b');g.tap('[data-tab=heute]');g.wait_for_timeout(100);print('3 Tom Heute',T('#hs'),T('#hp'),ck('Regal'));g.tap('[data-tab=ziele]');g.wait_for_timeout(100);print('  Tom Ziele','','');g.tap('[data-z=ab]');g.wait_for_timeout(100);print('  Gemeinsam','');g.tap('[data-z=a]');g.wait_for_timeout(100);print('  Leas Seite','','')
    g.tap('[data-tab=heute]');g.wait_for_timeout(100)
    g.tap('#hp .push');g.wait_for_timeout(200);print('4 nur Tom zahlt',T('#ut'),T('#hs'));g.tap('#ub');g.wait_for_timeout(200)
    cell('Regal').locator('.ck').tap();g.wait_for_timeout(200);print('5 Tom hakt ab',T('#ut'),T('#hs'));g.tap('[data-tab=haus]');g.tap('[data-r=wz]');print('  ',T('#rl'),ck('Regal'),cell('Regal').evaluate("e=>e.classList.contains('done')"))
    cell('Regal').locator('.ck').tap();g.wait_for_timeout(200);print('6 Tom öffnet seinen wieder',T('#rl'));cell('Regal').locator('.open').tap();print('  ',T('#tp'))
    # Mix: Gardinen
    g.tap('#back');g.wait_for_timeout(300);g.fill('#qx','Gardinen');g.select_option('#qp','40');g.select_option('#qw','0');g.tap('#qb');g.wait_for_timeout(150);cell('Gardinen').locator('.open').tap()
    for x,w in(('Stange','b'),('Aufhängen','ab')):g.fill('#sx',x);g.select_option('#sw',w);g.tap('#sb');g.wait_for_timeout(80)
    g.tap('#tall');g.wait_for_timeout(200);print('7 Toms Teile',T('#ut'),'|',T('#tl'),'|',T('#tall'),T('#tp'));S('g_mix');prof('a');g.tap('[data-r=wz]');cell('Gardinen').locator('.open').tap();print('  Lea sieht',[x.get_attribute('aria-checked') for x in g.locator('#tl .ck').all()],T('#tall'));g.locator('#tl .ck').nth(1).tap();g.wait_for_timeout(200);print('  ',T('#ut'),T('#tp'),'|',T('#tall'))
    g.tap('#tl .who >> nth=1');g.wait_for_timeout(150);print('8 Wechsel ab->niemand ohne Veto:',g.locator('#vd[open]').count(),T('#ut'))
    # Routine gemeinsam + nachtragen
    g.tap('#back');g.wait_for_timeout(300);g.tap('[data-mode=r]');g.fill('#qx','Bett machen');g.select_option('#qk','d');g.select_option('#qw','ab');g.tap('#qb');g.wait_for_timeout(150)
    g.evaluate("""c=>{const t=firebase.firestore().collection('s').doc('testtesttesttesttest1111').collection('tasks');return t.get({source:'cache'}).then(q=>q.docs.forEach(d=>{if(d.data().text==='Bett machen')t.doc(d.id).set({c},{merge:true})}))}""",0) if 0 else None
    cell('Bett').locator('.open').tap();g.tap('#na');g.select_option('#nw','ab');g.tap('#nb2');g.wait_for_timeout(200);print('9 gestern beide',T('#ut'),T('#tp'));g.tap('#na');g.select_option('#nw','a');g.tap('#nb2');print('  doppelt',T('#ne'));g.tap('#nc');g.tap('#tall');g.wait_for_timeout(150);print('  heute Lea',T('#ut'),T('#tp'),T('#tall'))
    g.tap('[data-tab=stats]');g.wait_for_timeout(200);print('10',T('#bigs'),'|',T('#rsum'),T('#rlist'),'|',T('#ppl'),'|',T('#often'));g.locator('#hist .h',has_text='Bett').first.locator('.who').tap();print('  ',T('#msg'));S('g_stats')
    # Altbestand: früher als Ganzes von Lea abgehakt
    g.evaluate("""()=>{const t=firebase.firestore().collection('s').doc('testtesttesttesttest1111').collection('tasks');t.doc('xaaaaaaaa9').set({text:'Altes Häkchen',room:'gb',f:'o',g:1,m:10,pts:10,who:'ab',done:true,at:Date.now()-1e6,by:'a'})}""");g.wait_for_timeout(300);g.tap('[data-tab=haus]');g.tap('[data-r=gb]');g.tap('[data-mode=o]');print('11',T('#rl'));cell('Altes').locator('.ck').tap();g.wait_for_timeout(150);print('  Lea nimmt zurück',T('#rl'))
    print(er)
