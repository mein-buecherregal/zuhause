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
    g=c.new_page();er=[];g.on('pageerror',lambda e:(er.append(str(e)),print('FEHLER',e.stack[:300])));U='http://localhost:8125/zuhause/#haus=testtesttesttesttest3333'
    T=lambda q:g.inner_text(q).replace('\n',' ');S=lambda n:(g.wait_for_timeout(400),g.evaluate("document.getElementById('undo').hidden=true"),g.screenshot(path=f'{BILD}{n}.png'))
    g.goto(U,wait_until='domcontentloaded');g.wait_for_selector('#v-profil:not([hidden])',timeout=20000)
    g.fill('#pn-a','Lea');g.fill('#pn-b','Tom');g.locator('#pn-b').blur();g.tap('[data-me=a]')
    K='testtesttesttesttest3333'
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    last=lambda x:g.locator('.v:not([hidden]) .task',has_text=x).first
    W=lambda js:g.evaluate("async()=>{const h=firebase.firestore().collection('s').doc('"+K+"');const T=async x=>(await h.collection('tasks').get({source:'cache'})).docs.find(d=>d.data().text===x);const Y=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};"+js+"}")
    iso=lambda n:g.evaluate(f"(()=>{{const d=new Date();d.setDate(d.getDate()+({n}));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}})()")
    B=lambda d:g.evaluate("(()=>{const d=new Date();d.setDate(d.getDate()-("+str(d)+"));return +d})()")
    # Routine seit 4 Tagen angelegt: täglich, mit 2 Unterpunkten; dazu datierte Aufgabe 3 Tage überfällig und ein Ziel
    c4=B(4)
    g.evaluate("""([c4,y3])=>{const h=firebase.firestore().collection('s').doc('testtesttesttesttest3333'),t=h.collection('tasks');
      t.doc('xaaaaaaaa1').set({text:'Spülmaschine',room:'ku',f:'d',g:2,m:10,pts:10,c:c4,who:'a',done:false,at:0});
      t.doc('xaaaaaaaa2').set({text:'Küche klar',room:'ku',f:'d',g:2,m:10,pts:20,c:c4,who:'b',done:false,at:0});t.doc('xaaaaaaaa3').set({p:'xaaaaaaaa2',text:'Herd',done:false,at:0,who:null});t.doc('xaaaaaaaa4').set({p:'xaaaaaaaa2',text:'Tisch',done:false,at:0,who:null});
      t.doc('xaaaaaaaa5').set({text:'Regal bauen',room:'wz',f:'o',g:1,m:10,pts:20,c:c4,who:'a',done:false,at:0,date:y3,sh:0,pb:'a'});
      t.doc('xaaaaaaaa6').set({goal:true,text:'Lesen',who:'a',z:2,pts:20,c:c4})}""",[c4,iso(-3)])
    g.wait_for_timeout(700);g.tap('[data-tab=heute]');g.wait_for_timeout(200);print('1',T('#hs'),'|',T('#hp'),'|',T('#hl'),'|',T('#hy'))
    g.tap('#hy summary');S('l_heute');g.tap('[data-y=xaaaaaaaa1]');g.wait_for_timeout(200);print('2',T('#ut'),'|',T('#hs'),'|',T('#hy summary'),'| heute noch offen:',g.locator('#hl [data-t=xaaaaaaaa1]').count())
    # datierte Aufgabe: war vor 2 Tagen fertig -> Abzüge ab da weg
    g.tap('[data-tab=heute]');last('Regal').locator('.open').tap();print('3 vorher',T('#ptx'));g.tap('#na');g.fill('#nd',iso(-2));S('l_dlg');g.tap('#nb2');g.wait_for_timeout(300);print('  ',T('#ut'),T('#tp'));g.tap('[data-tab=stats]');g.tap('[data-p=g]');g.wait_for_timeout(200);print('  ',T('#bigs'),'|',T('#hist'))
    g.tap('[data-tab=haus]');g.tap('[data-r=ku]');g.tap('[data-mode=r]');last('Küche klar').locator('.open').tap();g.tap('#na');g.fill('#nd',iso(-3));g.select_option('#nw','b');g.locator('#nl input').first.uncheck();S('l_sub');g.tap('#nb2');g.wait_for_timeout(200);print('4',T('#ut'),T('#th'))
    g.tap('#na');g.fill('#nd',iso(-3));g.tap('#nb2');g.wait_for_timeout(200);print('  Rest',T('#ut'),T('#th'));g.tap('#na');g.fill('#nd',iso(-3));g.tap('#nb2');print('  doppelt:',T('#ne'));g.tap('#nc')
    # Ziel nachtragen, Grenze
    g.tap('[data-tab=ziele]');g.locator('#zl .open').tap()
    for i in range(3):
        g.tap('#na');g.fill('#nd',iso(-1));g.tap('#nb2');g.wait_for_timeout(250);print('5',T('#ut') if not g.locator('#ndg[open]').count() else 'Grenze: '+T('#ne'))
    g.tap('#nc');g.tap('[data-tab=stats]');g.wait_for_timeout(200);print('6',T('#rsum'),'|',T('#rlist'));S('l_stats')
    # Eintrag ändern
    g.locator('#hist .edt',has_text='Regal').tap();g.fill('#nd',iso(-4));g.select_option('#nw','b');S('l_edit');g.tap('#nb2');g.wait_for_timeout(200);print('7',T('#ut'),[x.replace('\n',' ') for x in g.locator('#hist .h',has_text='Regal').all_inner_texts()]);g.tap('#ub');g.wait_for_timeout(200);print('  zurück',g.locator('#hist .h',has_text='Regal').first.inner_text().replace('\n',' '))
    g.locator('#hist .edt',has_text='Regal').tap();g.tap('#ndel');g.wait_for_timeout(300);g.tap('[data-tab=haus]');g.tap('[data-r=wz]');g.tap('[data-mode=o]');print('8 gelöscht, wieder offen:',T('#rl'))
    print(er)
