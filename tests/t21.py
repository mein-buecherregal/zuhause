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
    c.clock.set_system_time("2026-12-27T12:00:00+01:00");g=c.new_page();er=[];g.on('pageerror',lambda e:(er.append(str(e)),print('FEHLER',e.stack[:300])));U='http://localhost:8125/zuhause/#haus=testtesttesttesttest4321'
    T=lambda q:g.inner_text(q).replace('\n',' ');S=lambda n:(g.wait_for_timeout(400),g.evaluate("document.getElementById('undo').hidden=true"),g.screenshot(path=f'{BILD}{n}.png'))
    g.goto(U,wait_until='domcontentloaded');g.wait_for_selector('#v-profil:not([hidden])',timeout=20000)
    g.fill('#pn-a','Anna');g.fill('#pn-b','Ben');g.locator('#pn-b').blur();g.tap('[data-me=a]')
    K='testtesttesttesttest4321'
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    last=lambda x:g.locator('.v:not([hidden]) .task',has_text=x).first
    W=lambda js:g.evaluate("async()=>{const h=firebase.firestore().collection('s').doc('"+K+"');const T=async x=>(await h.collection('tasks').get({source:'cache'})).docs.find(d=>d.data().text===x);const Y=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};"+js+"}")
    iso=lambda n:g.evaluate(f"(()=>{{const d=new Date();d.setDate(d.getDate()+({n}));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}})()")
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    cell=lambda q:g.locator('.v:not([hidden]) .task',has_text=q).first
    ck=lambda q:cell(q).locator('.ck').get_attribute('aria-checked')
    op=lambda q:(g.tap('[data-tab=haus]'),g.tap('[data-r=tr]'),cell(q).locator('.open').tap(),g.wait_for_timeout(150))
    V=lambda i:g.input_value(i)
    dl=lambda:g.locator('#pld').evaluate('d=>d.open')
    def at(iso,room=True):
        q=c.new_page();q.on('pageerror',lambda e:print('FEHLER',e));q.clock.set_fixed_time(iso+'T10:00:00');q.goto(U,wait_until='domcontentloaded');q.wait_for_function('!document.getElementById("act").disabled',timeout=60000);q.wait_for_timeout(300)
        q.tap('[data-tab=heute]');q.wait_for_timeout(100);X=lambda z:q.inner_text(z).replace('\n',' ')
        r=X('#hl');q.tap('[data-tab=haus]');p=X('#pct');q.tap('[data-r=tr]');q.tap('[data-mode=r]');print('  ',iso,'| Haus',p,'| Heute' if 'Fensterbank' in r else '| nicht Heute','|',X('#rl .task:has-text("Fensterbank")'));return q
    g.tap('[data-r=tr]');print('Woche beim Anlegen versteckt',not g.locator('#qwl').is_visible());g.select_option('#qn','m');print('  sichtbar',g.locator('#qwl').is_visible());S('z1');g.fill('#qx','Fensterbank abwischen');g.tap('#qb');g.wait_for_timeout(150)
    cell('Fensterbank').locator('.ck').tap();g.wait_for_timeout(300);print('1 Dialog',dl(),T('#plx'),V('#plf'),V('#pla'),V('#plw'),T('#pli'));g.select_option('#plw','2');print('  ',T('#pli'));g.screenshot(path=BILD+'z2.png');g.tap('#plb');g.wait_for_timeout(200);print('  ',T('#msg'),'| undo',T('#ut'));g.tap('[data-mode=r]');print('  ',T('#rl'))
    # bleibt erledigt -> nachträglich über Leiste
    g.tap('[data-mode=o]');g.select_option('#qn','');g.fill('#qx','Vorhänge waschen');g.select_option('#qw','a');g.tap('#qb');g.wait_for_timeout(150);cell('Vorh').locator('.ck').tap();g.wait_for_timeout(200);print('2 kein Dialog',not dl(),T('#undo'));g.tap('#ux');g.wait_for_timeout(300);print('  ',V('#plf'),V('#pla'));g.select_option('#plf','h');print('  ',V('#pla'),T('#pli'));g.select_option('#plw','5');g.select_option('#pla','2027-03');print('  ',T('#pli'));g.tap('#plb');g.wait_for_timeout(200);g.tap('[data-mode=r]');print('  ',T('#rl'))
    # Anlegen über Formular + Bearbeiten
    g.tap('#act');g.fill('#ex','Dachrinne');g.select_option('#efq','y');print('3 Neu jährlich',V('#eab'),T('#epi'));g.select_option('#eab','2027-10');g.select_option('#ewk','3');print('  ',V('#eab'),T('#epi'));S('z3');g.tap('#dlg .btn');g.wait_for_timeout(200);print('  ',T('#rl'))
    cell('Dachrinne').locator('.open').tap();g.wait_for_timeout(100);print('  ',T('#ti'),T('#tp'));g.tap('#act');g.wait_for_timeout(100);print('  bearbeiten',V('#eab'),V('#ewk'));g.select_option('#eab','2026-12');g.tap('#dlg .btn');print('  vorbei:',T('#en'));g.select_option('#eab','2027-04');g.tap('#dlg .btn');g.wait_for_timeout(200);print('  ',T('#tp'))
    g.tap('#back');g.wait_for_timeout(300)
    for x,f,w in(('Saugen','w',None),('Staub','d',None),('Lampen','m','1'),('Filter','q','4'),('Teppich','w2',None),('Schrank','m','0')):g.fill('#qx',x);g.select_option('#qk',f);w and g.select_option('#qwk',w);g.tap('#qb');g.wait_for_timeout(120)
    print('4',T('#rl'));g.tap('#rk');g.wait_for_timeout(300);print('5 Kalender',V('#kr'),T('#kt'),[g.locator('.mo').nth(i).get_attribute('aria-label') for i in range(12)]);print('  ',T('#kd'))
    g.locator('.mo').nth(4).tap();g.wait_for_timeout(400);print('  April',T('#kd'));g.evaluate('scrollTo(0,0)');g.set_viewport_size({'width':390,'height':1150});S('z4');g.tap('#kf [data-f=w]');g.wait_for_timeout(100);print('  mit wöchentlich',T('#kd'));S('z5')
    g.set_viewport_size({'width':320,'height':640});print('320',g.evaluate('document.documentElement.scrollWidth-innerWidth'));S('z6');g.set_viewport_size({'width':390,'height':760})
    g.tap('#kx');g.wait_for_timeout(100);print('  Folgejahr',T('#kt'),g.locator('.mo').nth(0).get_attribute('aria-label'));g.tap('#kp');g.locator('.mo').nth(1).tap();g.locator('.kit').first.tap();g.wait_for_timeout(200);print('  öffnet',T('#tn'),T('#back'))
    g.tap('[data-tab=stats]');print('6',T('#rsum'));print(er)
    for d in('2027-01-05','2027-01-08','2027-01-14','2027-01-15','2027-02-10'):q=at(d);d=='2027-01-08' and (q.locator('#rl .task',has_text='Fensterbank').locator('.ck').tap(),q.wait_for_timeout(200),print('    abgehakt',q.inner_text('#ut'),q.inner_text('#rl').replace('\n',' '),q.locator('#pld').evaluate('d=>d.open')),q.tap('#ub'),q.wait_for_timeout(200));q.close()
    q=at('2027-03-26');q.tap('[data-tab=heute]');q.tap('[data-hz=k]');q.wait_for_timeout(200);print('7',q.inner_text('#kd').replace('\n',' '));q.close();q=at('2027-05-03');q.close()
    print(er)
