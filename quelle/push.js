/* Mitteilungen: Verschlüsselung und Absenderausweis entstehen hier auf dem Gerät.
   Der kleine Weiterleiter bei Cloudflare sieht nur verschlüsselte Bytes und kennt keine Schlüssel. */
const PUSH=(()=>{
  const te=new TextEncoder(),b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),
    un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),cat=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
  const hkdf=async(salt,ikm,info,n)=>new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']),n*8));
  async function keys(){const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);return{pub:b64(await crypto.subtle.exportKey('raw',k.publicKey)),jwk:JSON.stringify(await crypto.subtle.exportKey('jwk',k.privateKey))}}
  async function seal(sub,text){ // RFC 8291, aes128gcm
    const ua=un(sub.p),auth=un(sub.a),me=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),mp=new Uint8Array(await crypto.subtle.exportKey('raw',me.publicKey)),
      ss=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:await crypto.subtle.importKey('raw',ua,{name:'ECDH',namedCurve:'P-256'},false,[])},me.privateKey,256)),
      ikm=await hkdf(auth,ss,cat(te.encode('WebPush: info\0'),ua,mp),32),salt=crypto.getRandomValues(new Uint8Array(16)),
      cek=await hkdf(salt,ikm,te.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(salt,ikm,te.encode('Content-Encoding: nonce\0'),12),
      c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']),cat(te.encode(text),new Uint8Array([2]))));
    return cat(salt,new Uint8Array([0,0,16,0,65]),mp,c);
  }
  async function pass(v,endpoint){ // VAPID
    const k=await crypto.subtle.importKey('jwk',JSON.parse(v.jwk),{name:'ECDSA',namedCurve:'P-256'},false,['sign']),j=o=>b64(te.encode(JSON.stringify(o))),
      h=j({typ:'JWT',alg:'ES256'})+'.'+j({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+43200,sub:'https://mein-buecherregal.github.io/zuhause/'});
    return`vapid t=${h}.${b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},k,te.encode(h)))}, k=${v.pub}`;
  }
  async function send(relay,v,sub,msg){
    const r=await fetch(relay,{method:'POST',headers:{'X-Ziel':sub.e,'X-Ausweis':await pass(v,sub.e),'Content-Type':'application/octet-stream'},body:await seal(sub,JSON.stringify(msg))});return r.status;
  }
  // Wiederholungen hinterlegen oder stoppen
  const post=(relay,weg,o)=>fetch(relay+weg,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(o)}).then(r=>r.status);
  async function plan(relay,v,id,l){const liste=[];for(const{sub,um,msg}of l)liste.push({um,ziel:sub.e,ausweis:await pass(v,sub.e),inhalt:btoa(String.fromCharCode(...await seal(sub,JSON.stringify(msg))))});return post(relay,'plan',{id,liste})}
  return{keys,seal,pass,send,plan,stop:(relay,id)=>post(relay,'stopp',{id}),b64,un};
})();
