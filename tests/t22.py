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
    g=c.new_page();er=[];g.on('pageerror',lambda e:(er.append(str(e)),print('FEHLER',e.stack[:300])));U='http://localhost:8125/zuhause/#haus=testtesttesttesttest5432'
    T=lambda q:g.inner_text(q).replace('\n',' ');S=lambda n:(g.wait_for_timeout(400),g.evaluate("document.getElementById('undo').hidden=true"),g.screenshot(path=f'{BILD}{n}.png'))
    g.goto(U,wait_until='domcontentloaded');g.wait_for_selector('#v-profil:not([hidden])',timeout=20000)
    g.fill('#pn-a','Anna');g.fill('#pn-b','Ben');g.locator('#pn-b').blur();g.tap('[data-me=a]')
    K='testtesttesttesttest5432'
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    last=lambda x:g.locator('.v:not([hidden]) .task',has_text=x).first
    W=lambda js:g.evaluate("async()=>{const h=firebase.firestore().collection('s').doc('"+K+"');const T=async x=>(await h.collection('tasks').get({source:'cache'})).docs.find(d=>d.data().text===x);const Y=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};"+js+"}")
    iso=lambda n:g.evaluate(f"(()=>{{const d=new Date();d.setDate(d.getDate()+({n}));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}})()")
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    cell=lambda q:g.locator('.v:not([hidden]) .task',has_text=q).first
    ck=lambda q:cell(q).locator('.ck').get_attribute('aria-checked')
    al=lambda:g.locator('#alm').evaluate('d=>d.open')
    pts=lambda:g.evaluate("null") or (g.tap('[data-tab=heute]'),g.wait_for_timeout(100),T('#hs'))[-1]
    S('v1');g.tap('[data-r=ku]');g.tap('[data-mode=r]')
    for x in('Spülmaschine einräumen','Spülmaschine ausräumen'):g.fill('#qx',x);g.select_option('#qk','i');g.select_option('#qp','2');g.tap('#qb');g.wait_for_timeout(120)
    g.fill('#qx','Herd');g.select_option('#qk','w');g.select_option('#qp','10');g.tap('#qb');g.wait_for_timeout(120)
    print('1',T('#rl'),V('#qz') if 0 else '');cell('einräumen').locator('.tp1').tap();g.wait_for_timeout(150);print('  ',T('#ut'));cell('einräumen').locator('.tp1').tap();g.wait_for_timeout(150);print('  ',T('#ut'),'|',T('#rl'));S('v2')
    cell('einräumen').locator('.tp1').tap();g.wait_for_timeout(150);g.tap('#ub');g.wait_for_timeout(150);print('  nach Undo',cell('einräumen').inner_text().replace('\n',' '))
    g.tap('[data-tab=haus]');print('2 Haus zählt nur Herd',T('#pct'));prof('b');print('  Punkte',pts(),'|',T('#hi'));g.locator('#hi .tp1').nth(0).tap();g.wait_for_timeout(150);print('  Ben',T('#ut'),T('#hs'));S('v3')
    g.locator('#hi .open').first.tap();g.wait_for_timeout(150);print('3',T('#ti'),'|',T('#tk'),'|',T('#tall'),'|',T('#th'),g.locator('#tpl').is_visible(),g.locator('#rg').is_visible());S('v4');g.tap('#na');g.tap('#nb2');g.wait_for_timeout(150);g.tap('#na');g.tap('#nb2');g.wait_for_timeout(150);print('  2x gestern',T('#ut'),T('#tk'))
    g.tap('[data-tab=stats]');g.wait_for_timeout(150);print('4',T('#bigs'),'|',T('#hist')[:200],'|',T('#sum'));g.tap('[data-sm=d]');g.select_option('#gy','n');g.select_option('#gg','auf');g.wait_for_timeout(100);print('  ',T('#gc2'));g.tap('[data-tab=heute]');g.tap('[data-hz=k]');print('  Kalender',T('#kd')[:90]);g.tap('[data-hz=d]');print('  verpasst',T('#hy'),'-')
    prof('a');g.tap('[data-tab=haus]');g.tap('#shb');print('5 Shuffle',T('#sc')[:80]);g.tap('#back');g.wait_for_timeout(300)
    # Signal
    g.tap('#hsig');print('6',T('#sgh'),T('#sgi'));g.select_option('#sgr','ku');g.tap('#sgq button >> nth=1');g.tap('.sgb');g.wait_for_timeout(150);print('  ',T('#sgl'),T('#sgp'));S('v5');g.tap('#sgc');print('  bei mir kein Alarm',not al(),g.locator('.room.sg').count());S('v6')
    prof('b');g.wait_for_timeout(300);print('7 Ben Alarm',al(),T('#almc'));g.wait_for_timeout(200);g.screenshot(path=BILD+'v7.png');g.keyboard.press('Escape');g.wait_for_timeout(100);print('  Escape',al());g.tap('#almz');g.wait_for_timeout(100);print('  gleich',al(),T('#abar'));g.tap('[data-tab=haus]');S('v8');print('  scroll',g.evaluate("(()=>{scrollTo(0,99);return scrollY})()"));g.tap('[data-r=ku]');S('v9');g.tap('#back');g.wait_for_timeout(300)
    g.evaluate("document.dispatchEvent(new Event('visibilitychange'))");g.wait_for_timeout(100);print('  wieder da',al());g.evaluate("document.querySelector('[data-ok]').click()");g.wait_for_timeout(200);print('  weggeräumt',al(),g.locator('#abar').is_visible())
    g.tap('[data-tab=profil]');g.tap('[data-me=a]');g.wait_for_timeout(200);print('8 Anna erfährt',T('#msg'));g.tap('#hsig');print('  ',T('#sgl'));g.tap('#sgc');print('  Punkte unverändert',pts(),T('#hi')[:90])
    g.set_viewport_size({'width':320,'height':568});g.tap('[data-tab=haus]');print('320',g.evaluate('document.documentElement.scrollWidth-innerWidth'));S('v10');print(er)
