/* Eigenständige Verbindung: Firebase (Firestore). Zugriff nur mit dem geheimen Schlüssel im Link (#haus=…).
   Die Firestore-Regeln des Bücherregals (s/{key}/{sub}/{doc}) gelten unverändert. */
(()=>{
  const KEY=/^[A-Za-z0-9_-]{20,64}$/,LS='zuhause-schluessel',g=()=>{try{return localStorage.getItem(LS)}catch{return null}};
  const fromLink=t=>{const m=/#haus=([A-Za-z0-9_-]{20,64})/.exec(String(t||''));return m?m[1]:null};
  let key=fromLink(location.hash)||(KEY.test(g()||'')?g():null);
  const keep=k=>{key=k;try{localStorage.setItem(LS,k)}catch{}if(location.hash!=='#haus='+k)history.replaceState(history.state,'','#haus='+k)};
  if(key)keep(key);
  addEventListener('hashchange',()=>{const k=fromLink(location.hash);if(k&&k!==key){keep(k);location.reload()}});
  const load=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=()=>no(Error('script'));document.head.append(e)});
  const fail=e=>window.dispatchEvent(new CustomEvent('zuhause-fehler',{detail:e?.code||e?.message||''}));
  async function connect(){
    const cfg=await fetch('firebase-config.json').then(r=>r.json()),b='https://www.gstatic.com/firebasejs/10.14.1/';
    for(const f of['app','auth','firestore'])await load(b+`firebase-${f}-compat.js`);
    if(!firebase.apps.length)firebase.initializeApp(cfg);
    const fs=firebase.firestore();
    await fs.enablePersistence({synchronizeTabs:true}).catch(()=>{});
    if(!firebase.auth().currentUser)await new Promise(r=>{const u=firebase.auth().onAuthStateChanged(()=>{u();r()})});
    if(!firebase.auth().currentUser)await firebase.auth().signInAnonymously();
    const home=fs.collection('s').doc(key),ref=p=>{const[c,d]=p.split('/');return home.collection(c).doc(d)};
    // Nicht auf den Server warten: Firestore hält Änderungen offline fest und überträgt sie später
    const put=(p,v)=>{ref(p).set(v,{merge:true}).catch(fail);return Promise.resolve()};
    home.set({type:'zuhause'},{merge:true}).catch(fail);
    return{doc:p=>({set:v=>put(p,v),update:v=>put(p,v)}),
      collection:c=>({onSnapshot:(next,err)=>{let first=true,srv=false;return home.collection(c).onSnapshot({includeMetadataChanges:true},s=>{
        const cached=s.metadata.fromCache&&s.empty;const live=!s.metadata.fromCache;if(!first&&!s.docChanges().length&&live===srv)return;srv=live;if(cached&&navigator.onLine)return;first=false;
        next({docs:s.docs.map(d=>({id:d.id,data:()=>d.data()})),live})},e=>{fail(e);err?.(e)})}})};
  }
  window.ZUHAUSE={connect,
    // Kurzer Prüfcode zum Vergleichen zweier Geräte, verrät den Schlüssel nicht
    code:()=>{if(!key)return'';let h=2166136261;for(const c of key){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h.toString(36).toUpperCase().padStart(4,'0').slice(-4)},link:()=>location.origin+location.pathname+'#haus='+key,has:()=>!!key,
    join:t=>{const k=fromLink(t);if(!k)return false;keep(k);location.reload();return true},
    create:()=>{const a=new Uint8Array(24);crypto.getRandomValues(a);keep([...a].map(x=>'abcdefghijkmnpqrstuvwxyz23456789'[x%32]).join(''));location.reload()}};
  if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
