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
    g=c.new_page();er=[];g.on('pageerror',lambda e:(er.append(str(e)),print('FEHLER',e.stack[:300])));U='http://localhost:8125/zuhause/#haus=testtesttesttesttest3691'
    T=lambda q:g.inner_text(q).replace('\n',' ');S=lambda n:(g.wait_for_timeout(400),g.evaluate("document.getElementById('undo').hidden=true"),g.screenshot(path=f'{BILD}{n}.png'))
    g.goto(U,wait_until='domcontentloaded');g.wait_for_selector('#v-profil:not([hidden])',timeout=20000)
    g.fill('#pn-a','Anna');g.fill('#pn-b','Ben');g.locator('#pn-b').blur();g.tap('[data-me=a]')
    K='testtesttesttesttest3691'
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    last=lambda x:g.locator('.v:not([hidden]) .task',has_text=x).first
    W=lambda js:g.evaluate("async()=>{const h=firebase.firestore().collection('s').doc('"+K+"');const T=async x=>(await h.collection('tasks').get({source:'cache'})).docs.find(d=>d.data().text===x);const Y=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};"+js+"}")
    iso=lambda n:g.evaluate(f"(()=>{{const d=new Date();d.setDate(d.getDate()+({n}));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}})()")
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    cell=lambda q:g.locator('.v:not([hidden]) .task',has_text=q).first
    ck=lambda q:cell(q).locator('.ck').get_attribute('aria-checked')
    raw=lambda x:g.evaluate("""async x=>{const q=await firebase.firestore().collection('s').doc('testtesttesttesttest3691').collection('tasks').get({source:'cache'});const d=q.docs.map(d=>d.data()).find(d=>d.text===x);return JSON.stringify([d.f,d.nx||null,d.fd||0,d.wk||0,d.date||null,d.sh||0,d.who||null,!!d.done])}""",x)
    def add(x,**k):
        g.fill('#qx',x);g.select_option('#qn',k.get('n',''));g.fill('#qd',k.get('d',''));g.select_option('#qw',k.get('w','0'))
        if k.get('wk'):g.select_option('#qwk',k['wk'])
        g.tap('#qb');g.wait_for_timeout(150)
    pts=lambda:(g.tap('[data-tab=heute]'),g.wait_for_timeout(100),T('#hs'))[-1]
    C=lambda q:g.locator('#el2 .task',has_text=q).locator('.ck')
    g.tap('[data-r=ku]');add('Kühlschrank',n='q',wk='3',d=iso(2),w='a');add('Herd');add('Lampe',w='ab',d=iso(0));b=[raw(x) for x in('Kühlschrank','Herd','Lampe')];print('vorher',b)
    for x in('Kühlschrank','Herd','Lampe'):
        cell(x).locator('.ck').tap();g.wait_for_timeout(250)
        if g.locator('#pld').evaluate('d=>d.open'):g.select_option('#plf','m');g.select_option('#plw','1');g.tap('#plb');g.wait_for_timeout(150)
    print('erledigt',[raw(x) for x in('Kühlschrank','Herd','Lampe')],pts())
    g.reload();g.wait_for_function('!document.getElementById("act").disabled',timeout=60000);g.wait_for_timeout(400);g.tap('[data-tab=heute]');g.tap('#erb');g.wait_for_timeout(300);print('Liste',T('#v-erl'),T('#back'));S('r1')
    for x in('Kühlschrank','Herd'):C(x).tap();g.wait_for_timeout(250);print(' ',T('#ut'),raw(x))
    print('wie vorher:',[raw('Kühlschrank')==b[0],raw('Herd')==b[1]],pts());g.tap('#erb');g.wait_for_timeout(200);print('Liste',T('#el2'));C('Lampe').tap();g.wait_for_timeout(200);print('  Lampe',raw('Lampe'),raw('Lampe')==b[2]);g.tap('#ub');g.wait_for_timeout(200);print('  Rückgängig',raw('Lampe'),T('#el2'))
    g.locator('#el2 .open').first.tap();g.wait_for_timeout(200);print('  öffnet',T('#tn'),T('#back'));g.tap('#back');g.wait_for_timeout(300);print('  zurück',T('#back'),g.evaluate("document.body.dataset.v"));g.tap('#back');g.wait_for_timeout(300);print('  ',g.evaluate("document.body.dataset.v"))
    # Routine und Zähler
    g.tap('[data-tab=haus]');g.tap('[data-r=ku]');g.tap('[data-mode=r]')
    for x,f in(('Müll','w'),('Maschine','i')):g.fill('#qx',x);g.select_option('#qk',f);g.tap('#qb');g.wait_for_timeout(150)
    cell('Müll').locator('.ck').tap();cell('Maschine').locator('.tp1').tap();g.wait_for_timeout(200);g.tap('[data-tab=heute]');g.tap('#erb');g.wait_for_timeout(200);C('Müll').tap();g.wait_for_timeout(200);print('Routine',T('#ut'),raw('Müll'));C('Maschine').tap();g.wait_for_timeout(200);print('Zähler',T('#ut'),T('#el2'));g.select_option('#erw','b');print('Ben',T('#el2'))
    print('320',g.evaluate("document.documentElement.scrollWidth-innerWidth"),er)
