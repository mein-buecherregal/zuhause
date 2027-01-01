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
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(250))
    add=lambda x,**d:W("h.collection('tasks').doc('t'+Math.random().toString(36).slice(2,10)).set("+json.dumps(dict(text=x,room='ku',g=3,f='o',pts=20,who='a',**d))+")")
    for i in range(5):add(f'Aufgabe {i}')
    g.wait_for_timeout(300);S('dk1');g.tap('#hhz');print('1',T('#dkd'));S('dk2')
    g.tap('#dkg');g.wait_for_timeout(500);print('2',T('#dkp'));g.wait_for_timeout(2300)
    g.tap('[data-dk="1"]');g.fill('#dkx','Du hast so toll gekocht <b>');S('dk3');g.tap('#dkg');g.wait_for_timeout(300);print('  ',T('#dkp'));g.tap('#dkc')
    prof('b');g.wait_for_timeout(900);print('3 b sieht',T('#hzd'));S('dk4');g.tap('#hz2');g.wait_for_timeout(300);g.tap('#hz1');g.wait_for_timeout(300);print('  ',T('#msg'),g.locator('#hzd').is_visible())
    prof('a');g.wait_for_timeout(300);print('4 a sieht',T('#hzd'));g.tap('#hz2');g.wait_for_timeout(200);print('  zu',g.locator('#hzd').is_visible())
    G=lambda q:g.locator('#regal .gj',has_text=q)
    zi=lambda:(g.tap('[data-tab=ziele]'),g.tap('[data-z=ab]'),g.wait_for_timeout(200))
    zi();print('5',T('#regal'));S('r1');g.tap('#regal .tkh [data-jn]');g.wait_for_timeout(200)
    g.fill('#j1','The Chosen')
    for _ in range(5):g.tap('[data-sp="1"]')
    g.fill('[data-st="5"]','6');g.locator('[data-st="5"]').blur();print('6',g.locator('#j10 option').count(),g.input_value('#j11'));g.select_option('#j10','2-3');S('r2');g.tap('#jf .btn');g.wait_for_timeout(300);print('7',T('#regal'))
    G('Chosen').tap();g.wait_for_timeout(500);print('8',g.inner_text('#v-glas').replace('\n',' ')[:260]);S('r3');g.tap('#jn');g.wait_for_timeout(200);print('  ',T('#ut'),T('#jn'),T('#jr'));g.tap('#ub');g.wait_for_timeout(200);print('  undo',T('#jn'))
    g.tap('#jn');g.tap('[data-ky="4-2"]');g.wait_for_timeout(100);g.tap('[data-ky="1-1"]');g.wait_for_timeout(200);print('  ',T('#ut'),T('#jr'),T('#jn'));g.tap('#ub');g.wait_for_timeout(200);print('  ',T('#jr'))
    g.tap('#act');g.wait_for_timeout(150);print('9 edit',g.locator('#ja').is_visible(),g.locator('#j10').is_visible(),g.locator('[data-st]').count());g.tap('[data-sp="1"]');g.select_option('#j11','2');g.tap('#jf .btn');g.wait_for_timeout(200);print('  ',T('#jr'));g.tap('#jn');g.wait_for_timeout(200);print('  ',T('#ut'));g.tap('#back');g.wait_for_timeout(300);print('  zurueck',g.locator('#regal').is_visible())
    def neu(x,**k):
        g.tap('#regal .tkh [data-jn]')
        if k.get('p'):g.tap('[data-ja=p]');g.fill('#j2',str(k['p']));g.fill('#j5','Essen gehen')
        else:g.select_option('#j8',k['a']);g.fill('#j9',str(k['n']));g.locator('#j9').blur()
        g.fill('#j1',x)
        if k.get('bis'):g.select_option('#j12','1');g.fill('#j3',k['bis'])
        if k.get('shot'):S(k['shot'])
        g.tap('#jf .btn');g.wait_for_timeout(250)
    neu('Sauna-Wochenende',p=60,bis=iso(60),shot='r4');neu('Drei Ausflüge',a='a',n=3);neu('Ein langes Buch gemeinsam lesen',a='k',n=24)
    g.tap('#regal .tkh [data-jn]');g.tap('[data-ja=p]');print('10',T('#jer'));g.tap('#j6')
    def ab(q):g.tap('[data-tab=haus]');g.tap('[data-r=ku]');g.locator('#rl .task',has_text=q).locator('.ck').tap();g.wait_for_timeout(300)
    ab('Aufgabe 0');prof('b');ab('Aufgabe 1');g.tap('[data-tab=ziele]');g.tap('[data-z=b]');g.wait_for_timeout(200);print('11',T('#glm'));g.tap('#glm');g.wait_for_timeout(1300);print('  ',T('#v-glas'));S('r5')
    ab('Aufgabe 2');g.wait_for_timeout(500);print('12 voll',T('#hzd')[:90]);g.tap('#hz1');g.wait_for_timeout(500);print('  ',T('#v-glas'))
    ab('Aufgabe 3');zi();print('  bleibt',T('#regal'));G('Ausfl').tap()
    for _ in range(3):g.tap('#jn');g.wait_for_timeout(250)
    g.wait_for_timeout(400);print('13',T('#hzd')[:90]);g.tap('#hz1');g.wait_for_timeout(300);print('  ',T('#v-glas'));S('r6');zi();S('r7')
    g.tap('[data-tab=heute]');g.tap('#erb');g.wait_for_timeout(200);print('14',T('#el2')[:400]);g.locator('#el2 .task',has_text='Ausflug 3').locator('.ck').tap();g.wait_for_timeout(200);print('  ',T('#ut'));g.tap('[data-tab=stats]');print('15',T('#hist')[:300]);g.locator('#hist .h',has_text='Chosen').first.locator('.x').tap();g.wait_for_timeout(200);zi();print('  ',T('#regal'))
    g.tap('#act');g.fill('#gx','Ohne');g.select_option('#gq','0');g.tap('#gf .btn');g.wait_for_timeout(200);print('16',T('#zl'));g.locator('#zl .ck').tap();g.wait_for_timeout(200);print('  ',T('#ut'))
    G('Buch').tap();g.tap('#act');g.tap('#j7');g.wait_for_timeout(500);print('17',T('#regal'),T('#ut'));g.tap('#ub');g.wait_for_timeout(200)
    zi()
    for w2 in(320,375):
        g.set_viewport_size({'width':w2,'height':640});g.wait_for_timeout(200);print(w2,g.evaluate("document.documentElement.scrollWidth-innerWidth"));S(f'gl{w2}');G('Chosen').tap();g.wait_for_timeout(300);print(' g',g.evaluate("document.documentElement.scrollWidth-innerWidth"));S(f'gm{w2}');g.tap('[data-tab=haus]');S(f'dk{w2}');print(' ',g.evaluate("(()=>{const q=i=>document.getElementById(i).getBoundingClientRect(),h=document.querySelector('#v-haus h1'),r=document.createRange();r.selectNodeContents(h);const k=r.getBoundingClientRect();return[q('hhz').right,k.left,k.right,q('shb').left,document.documentElement.scrollHeight-innerHeight]})()"));g.tap('[data-tab=ziele]')
    print(er)
