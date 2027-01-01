import os
H=os.path.dirname(os.path.abspath(__file__));FB=H+"/node_modules/firebase/";APP=H+"/../app/index.html";BILD=H+"/bilder/"
from playwright.sync_api import sync_playwright
import base64,json,time
b64=lambda o:base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
t=int(time.time());TOK=b64({'alg':'none'})+'.'+b64({'sub':'u1','user_id':'u1','iat':t,'exp':t+3600,'firebase':{'sign_in_provider':'anonymous'}})+'.x'
GOT=[];PL=[];STAT=[201]
def route(r):
    u=r.request.url
    if 'relay.test' in u:
        if r.request.method=='POST' and u.endswith(('plan','stopp')):PL.append((u.split('/')[-1],json.loads(r.request.post_data)));return r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},body='')
        if r.request.method=='POST':GOT.append((r.request.headers.get('x-ziel'),r.request.headers.get('x-ausweis','')[:12],len(r.request.post_data_buffer or b'')))
        return r.fulfill(status=STAT[0] if r.request.method=='POST' else 204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'X-Ziel, X-Ausweis, Content-Type'},body='')
    if 'firebasejs' in u:return r.fulfill(path=FB+u.split('/')[-1],content_type='text/javascript')
    if 'accounts:signUp' in u:return r.fulfill(json={'idToken':TOK,'refreshToken':'r','localId':'u1','expiresIn':'3600'})
    if 'accounts:lookup' in u:return r.fulfill(json={'users':[{'localId':'u1'}]})
    if u.split('#')[0].split('?')[0].endswith('/zuhause/'):return r.fulfill(body=open(APP).read().replace('#qa,#za,.buyf{display:none!important}','').replace('live=!s.metadata.fromCache','live=true'),content_type='text/html')
    if 'localhost' in u:return r.continue_()
    return r.abort()
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(timezone_id='Europe/Berlin',viewport={'width':390,'height':760},device_scale_factor=2,has_touch=True,is_mobile=True,service_workers='block',color_scheme='light');c.route('**/*',route);c.add_init_script("Object.defineProperty(Navigator.prototype,'onLine',{get:()=>false})")
    c.add_init_script('''(()=>{let sub=null,perm='default';const B=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
      window.Notification={get permission(){return perm},requestPermission:async()=>perm=window._deny?'denied':'granted'};window.PushManager=window.PushManager||function(){};
      const pm={getSubscription:async()=>sub,subscribe:async o=>{window._key=o.applicationServerKey.length;const k=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),p=B(await crypto.subtle.exportKey('raw',k.publicKey));sub={unsubscribe:async()=>{sub=null},toJSON:()=>({endpoint:'https://web.push.apple.com/geraet1',keys:{p256dh:p,auth:B(crypto.getRandomValues(new Uint8Array(16)))}})};return sub}};
      Object.defineProperty(navigator,'serviceWorker',{value:{ready:Promise.resolve({pushManager:pm}),register:async()=>{}}})})()''');g=c.new_page();er=[];g.on('pageerror',lambda e:(er.append(str(e)),print('FEHLER',e.stack[:300])));U='http://localhost:8125/zuhause/#haus=testtesttesttesttest6543'
    T=lambda q:g.inner_text(q).replace('\n',' ');S=lambda n:(g.wait_for_timeout(400),g.evaluate("document.getElementById('undo').hidden=true"),g.screenshot(path=f'{BILD}{n}.png'))
    g.goto(U,wait_until='domcontentloaded');g.wait_for_selector('#v-profil:not([hidden])',timeout=20000)
    g.fill('#pn-a','Anna');g.fill('#pn-b','Ben');g.locator('#pn-b').blur();g.tap('[data-me=a]')
    K='testtesttesttesttest6543'
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    last=lambda x:g.locator('.v:not([hidden]) .task',has_text=x).first
    W=lambda js:g.evaluate("async()=>{const h=firebase.firestore().collection('s').doc('"+K+"');const T=async x=>(await h.collection('tasks').get({source:'cache'})).docs.find(d=>d.data().text===x);const Y=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};"+js+"}")
    iso=lambda n:g.evaluate(f"(()=>{{const d=new Date();d.setDate(d.getDate()+({n}));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}})()")
    prof=lambda k:(g.tap('[data-tab=profil]'),g.tap(f'[data-me={k}]'),g.wait_for_timeout(150))
    cell=lambda q:g.locator('.v:not([hidden]) .task',has_text=q).first
    ck=lambda q:cell(q).locator('.ck').get_attribute('aria-checked')
    g.tap('[data-tab=profil]');print('0 versteckt',not g.locator('#pc').is_visible());g.evaluate("void firebase.firestore().collection('s').doc('testtesttesttesttest6543').collection('tasks').doc('push_key').set({r:'https://relay.test/'},{merge:true})");g.wait_for_timeout(300);print('1',T('#pc'));S('p1');g.evaluate("window._l=1");g.tap('#pcb');g.wait_for_timeout(900);print('2',T('#msg'),'|',T('#pc'),GOT,g.evaluate('_key'));S('p2')
    prof('b');g.tap('[data-tab=profil]');g.wait_for_timeout(200);print('3 Gerät gehört jetzt Ben',T('#pc'))
    g.tap('[data-tab=haus]');g.tap('#hsig');g.fill('#sgx','Teller');g.tap('.sgb');g.wait_for_timeout(500);print('4 Anna hat keins:',T('#sgp'),'-',len(GOT));g.tap('#sgc')
    # Ben-Gerät eintragen wie von einem zweiten Handy
    g.evaluate("""()=>{const t=firebase.firestore().collection('s').doc('testtesttesttesttest6543').collection('tasks');return t.doc('push_b').get({source:'cache'}).then(d=>{const x=Object.values(d.data().d).find(Boolean);void t.doc('push_a').set({d:{zweit:{...x,e:'https://web.push.apple.com/nicole'}}},{merge:true})})}""");g.wait_for_timeout(300)
    g.tap('#hsig');print('5',T('#sgxl'),g.input_value('#sgr'),T('#sgq'));g.fill('#sgx','Müllabfuhr');g.tap('.sgb');g.wait_for_timeout(700);print('  ',T('#sgp'));S('p3')
    now=time.time()*1000;print('  Plan',PL[-1][0],len(PL[-1][1]['liste']),[round((e['um']-now)/36e5,2) for e in PL[-1][1]['liste']],PL[-1][1]['id'],T('#sgl'))
    g.select_option('#sgr','ku');g.fill('#sgx','Geschirr');g.tap('.sgb');g.wait_for_timeout(700);g.locator('#sgl [data-x]').first.tap();g.wait_for_timeout(300);print('6 zurückgenommen',PL[-1][0],PL[-1][1]['id']==PL[-2][1]['id'],T('#sgl'));g.tap('#sgc')
    g.tap('[data-tab=profil]');g.tap('[data-me=a]');g.wait_for_timeout(400);print('7 rot bei Anna',T('#almc'),T('#almz'));g.screenshot(path=BILD+'p4.png');n0=len(PL);g.tap('#almz');g.wait_for_timeout(300);print('  gleich stoppt nicht',len(PL)==n0,T('#abar'))
    g.tap('#abar');g.wait_for_timeout(200);g.tap('[data-ok]');g.wait_for_timeout(500);print('  erledigt ->',PL[-1][0],len(PL)-n0,'Mitteilung zurück',GOT[-1][0][-8:]);g.tap('[data-ok]');g.wait_for_timeout(300);g.tap('[data-tab=haus]');g.wait_for_timeout(500);print('  nur einmal gestoppt',len(PL)-n0)
    print(er)
