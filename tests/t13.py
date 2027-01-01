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
    g=c.new_page();er=[];g.on('pageerror',lambda e:(er.append(str(e)),print('FEHLER',e.stack[:300])));U='http://localhost:8125/zuhause/#haus=testtesttesttesttest6666'
    T=lambda q:g.inner_text(q).replace('\n',' ');S=lambda n:(g.wait_for_timeout(400),g.evaluate("document.getElementById('undo').hidden=true"),g.screenshot(path=f'{BILD}{n}.png'))
    g.goto(U,wait_until='domcontentloaded');g.wait_for_selector('#v-profil:not([hidden])',timeout=20000)
    g.fill('#pn-a','Lea');g.fill('#pn-b','Tom');g.locator('#pn-b').blur();g.tap('[data-me=a]')
    K='testtesttesttesttest6666'
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    last=lambda x:g.locator('.v:not([hidden]) .task',has_text=x).first
    W=lambda js:g.evaluate("async()=>{const h=firebase.firestore().collection('s').doc('"+K+"');const T=async x=>(await h.collection('tasks').get({source:'cache'})).docs.find(d=>d.data().text===x);const Y=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};"+js+"}")
    iso=lambda n:g.evaluate(f"(()=>{{const d=new Date();d.setDate(d.getDate()+({n}));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}})()")
    g.tap('#shb');g.wait_for_timeout(300);print('0',T('#sc'));g.tap('#back');g.wait_for_timeout(300)
    def add(x,p_,w,mode_='o',sub=()):
        g.tap(f'[data-mode={mode_}]');g.fill('#qx',x);g.select_option('#qp',p_);g.select_option('#qw',w);g.tap('#qb');g.wait_for_timeout(120)
    g.tap('[data-r=ku]');add('Schublade','10','0');add('Toms Sache','20','b');add('Ofen','40','a');add('Fenster','20','ab');add('Spülen','10','a','r')
    g.tap('[data-tab=haus]');g.tap('[data-r=wz]');add('Regal','5','0')
    g.tap('[data-tab=haus]');S('s_haus');g.tap('#shb');g.wait_for_timeout(300);S('s_1')
    print('Werte',g.evaluate("[...document.getElementById('qp').options].map(o=>o.textContent)"))
    def sw(dx,steps=6):
        b=g.locator('#swc').bounding_box();x,y=b['x']+b['width']/2,b['y']+60
        g.evaluate("""([x,y,dx,n])=>{const c=document.getElementById('swc'),f=(t,a)=>c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:7,button:0,clientX:a,clientY:y,isPrimary:true,pointerType:'touch'}));f('pointerdown',x);for(let i=1;i<=n;i++)f('pointermove',x+dx*i/n);window._up=()=>f('pointerup',x+dx)}""",[x,y,dx,steps])
    print('1',T('#sc'));a=T('#swc h2');sw(-70);g.wait_for_timeout(50);S('w_links');sw(-20) if 0 else None;g.wait_for_timeout(300);g.evaluate("_up()");g.wait_for_timeout(300);print('  zu wenig gewischt, bleibt:',a==T('#swc h2'),g.evaluate("document.getElementById('swc').style.transform"))
    names=[a]
    for i in range(5):sw(-160);g.evaluate("_up()");g.wait_for_timeout(500);names.append(T('#swc h2'))
    print('2 links',names)
    sw(80);S('w_rechts');sw(150);g.evaluate("_up()");g.wait_for_timeout(500);print('3 rechts',T('#msg'),'|',T('#sc'))
    g.tap('[data-a=fertig]');g.wait_for_timeout(200);print('  ',T('#ut'))
    if g.locator('[data-a=mehr]').count():g.tap('[data-a=mehr]')
    a=T('#swc h2');g.tap('[data-a=nein]');g.wait_for_timeout(500);print('4 Knopf nein',a,'->',T('#swc h2'));g.tap('[data-a=ja]');g.wait_for_timeout(500);print('  Knopf ja',T('#sc')[:60]);g.tap('[data-a=mehr]');g.wait_for_timeout(100);a=T('#swc h2');g.keyboard.press('ArrowLeft');g.wait_for_timeout(500);print('  Taste',a,'->',T('#swc h2'))
    g.select_option('#sr2','wz');g.wait_for_timeout(100)
    if g.locator('#swc').count():sw(-160);g.evaluate("_up()");g.wait_for_timeout(500);print('5 einzige',T('#swc h2'),T('#msg'))
    g.tap('[data-tab=haus]');g.tap('[data-r=ku]');g.tap('[data-mode=o]');print('6 GO',T('#rl'));g.locator('#rl .task',has_text='Ofen').locator('.open').tap();print('  ',T('#ti'));g.tap('#act');print('  ',g.input_value('#ep'),g.evaluate("[...document.getElementById('ep').options].map(o=>o.textContent)"));g.select_option('#efq','w');print('  Routine:',g.evaluate("document.getElementById('ep').selectedOptions[0].textContent"));g.tap('#ecan')
    g.tap('#back');g.wait_for_timeout(300);g.tap('[data-mode=r]');print('7 R',T('#rl'),g.evaluate("document.getElementById('qp').selectedOptions[0].textContent"));print('Wort Bonus auf der Seite:',g.evaluate("/bonus/i.test(document.body.innerText)"))
    print(er)
