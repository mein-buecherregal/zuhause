const G=['Ausmisten','Ordnen','Putzen','Sonstiges'];
const FQ={o:'Einmalig',i:'Ticker (immer wieder)',d:'Täglich',w:'Wöchentlich',w2:'Alle 2 Wochen',m:'Monatlich',q:'Vierteljährlich',h:'Halbjährlich',y:'Jährlich'},FO=Object.keys(FQ);
const PT=[[2,'Winzig'],[5,'Klein'],[10,'Mittel'],[20,'Groß'],[40,'Sehr groß']];
// Punkte: jede Aufgabe bringt pts, Unterpunkte anteilig. Jedes Verschieben kostet ein Fünftel davon.
const plusO=(p,f)=>f==='o'?Math.round(p*12)/10:p;
const minus=t=>Math.max(1,Math.round(t.p/5));
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,day=n=>{const d=sod(Date.now());d.setDate(d.getDate()+n);return ymd(d)},pd=s=>{const[y,m,d]=s.split('-');return new Date(+y,m-1,+d)};
// Woche o Wochen zurück als [Beginn, nächster Beginn]. Starttag frei wählbar; ein Wechsel gilt nie rückwirkend:
// names.wk = {Beginn der laufenden Woche: {f: erster Tag der neuen Zählung, s: Wochentag}}
const WT=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const plus=(t,n)=>{const d=sod(t);d.setDate(d.getDate()+n);return+d};
const changes=()=>Object.entries(st('names').wk||{}).filter(([c,x])=>x?.f).map(([c,x])=>({c:+pd(c),f:+pd(x.f),s:+x.s})).sort((a,b)=>a.c-b.c);
function weekAt(t){
  const C=changes(),d=+sod(t);for(const x of C)if(d>=x.c&&d<x.f)return[x.c,x.f];
  const s=C.filter(x=>x.f<=d).pop()?.s??1,a=plus(d,-((new Date(d).getDay()-s+7)%7));return[a,plus(a,7)];
}
const week=o=>{if(!WK.length)WK.push(weekAt(Date.now()));while(WK.length<=o)WK.push(weekAt(WK[WK.length-1][0]-1));return WK[o]};
const isFirst=()=>week(0)[0]===+sod(Date.now()),isLast=()=>plus(Date.now(),1)===week(0)[1];
const setWeek=n=>{const c=week(0)[0];let f=plus(Date.now(),1);while(new Date(f).getDay()!==n)f=plus(f,1);save([['names',{wk:{[ymd(new Date(c))]:{f:ymd(new Date(f)),s:n}}}]])};
const dl=s=>s===day(0)?'heute':s===day(1)?'morgen':pd(s).toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
const COL=['#c2255c','#1f6fd0','#7048c8','#0b7a6f','#b4530a','#2f7d32','#b3261e','#475569'];
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let uc=0;const uid=()=>'x'+Date.now().toString(36)+(uc++%46656).toString(36).padStart(3,'0')+Math.random().toString(36).slice(2,6);
const ls={get:k=>{try{return localStorage.getItem('zuhause-'+k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem('zuhause-'+k,v)}catch{}}};
let server=new Map(),logs=new Map(),pend=new Map(),queue=Promise.resolve(),db=null,ready=false,ro=false,uidv=null;
let me=ls.get('ich')==='a'||ls.get('ich')==='b'?ls.get('ich'):null,mode='o',V={v:'haus'},hz='d',F='',esig='',undo=null,ut,ed=null,M=[],Z=[],B=[],SG=[],DK=[],GL=[],EV=[],PV=[],wo=0,zw=null,WK=[],WN=null,per='w',live={},oall=false,hn=12,asked=false,mt;
const EH={f:['Folge','Folgen'],v:['Film','Filme'],k:['Kapitel','Kapitel'],b:['Buch','Bücher'],a:['Ausflug','Ausflüge'],m:['Mal','Mal']},RVT=['f','v','k','b'],GF=['#e0557f','#4b8fe8','#e09a2f','#3fa57f','#8d6fdc','#d9694a'];
const base=new Map(); // Vorlagen: bewusst leer, alle Aufgaben werden selbst angelegt
const RN=Object.fromEntries(R.map(r=>[r.id,r.n]));RN.ich='Persönlich';RN.dk='Danke';const ZP=[0,2,5,10,20,40,60];
// Daten: tasks/<id> hält Änderungen je Aufgabe und Unterpunkt, log/<Monat>_<Profil> alle Erledigungen.
const isO=v=>v&&typeof v==='object'&&!Array.isArray(v);
const mg=(a,b)=>{const o={...a};for(const k in b)o[k]=isO(b[k])&&isO(o[k])?mg(o[k],b[k]):b[k];return o};
const isL=id=>id.startsWith('log/'),raw=id=>isL(id)?logs.get(id.slice(4)):server.get(id);
const st=id=>mg(raw(id)||{},pend.get(id)?.v||{});
const setS=(id,v)=>isL(id)?logs.set(id.slice(4),v):server.set(id,v);
const pc=(d,n)=>d===n&&n?100:Math.floor(d/(n||1)*100);
const W=['a','b','ab'],okW=w=>W.includes(w)?w:'0';
const names=()=>{const s=st('names');return{a:String(s.a||'Ich'),b:String(s.b||'Mein Freund'),ab:'Gemeinsam','0':'Nicht zugeteilt'}};
const color=k=>{const c=st('names')['c'+k];return COL.includes(c)?c:COL[k==='a'?0:1]};
const styleOf=k=>{const s=st('names')['s'+k];return s==='modern'||s==='elegant'?s:k==='b'?'modern':'elegant'};
const sod=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d};
// Routine: feste Zeiträume (Tag, eure Woche, Monat …). Was darin nicht passiert, entfällt ohne Minus und zählt nur in der Auswertung.
const MON={m:1,q:3,h:6,y:12};
function period(f,t=Date.now()){
  if(f==='d'){const a=+sod(t);return[a,plus(a,1)]}
  if(f==='w')return weekAt(t);
  if(f==='w2'){const w=weekAt(t),k=Math.floor(Math.round((w[0]-new Date(2026,11,21))/864e5)/7);return k%2?[plus(w[0],-7),w[1]]:[w[0],plus(w[1],7)]}
  const d=sod(t),n=MON[f],a=new Date(d.getFullYear(),d.getMonth()-d.getMonth()%n,1);return[+a,+new Date(a.getFullYear(),a.getMonth()+n,1)];
}
// Feste Lage im Jahr: ab = Monat des ersten Termins (JJJJ-MM), wk = Woche im Monat (0 egal, 1 bis 4, 5 = letzte)
const ymN=()=>day(0).slice(0,7),addM=(ym,n)=>{const[y,m]=ym.split('-').map(Number);return ymd(new Date(y,m-1+n,1)).slice(0,7)};
const slot=(ym,wk)=>{const[y,m]=ym.split('-').map(Number);if(!wk)return[+new Date(y,m-1,1),+new Date(y,m,1)];const s=wk===5?new Date(y,m,0).getDate()-6:(wk-1)*7+1;return[+new Date(y,m-1,s),+new Date(y,m-1,s+7)]};
// Zeitraum einer Routine: [Beginn, nächster Beginn, Ende des Termins, ab wann sie als ausgefallen gilt]. Vor dem ersten Termin: [0, erster Beginn, 0, 0]
function per4(t,x=Date.now(),grid){
  const n=MON[t.f];if(!n||!t.ab&&!t.wk){const p=period(t.f,x);return[...p,p[1],p[1]]}
  const ab=t.ab||'2026-01',[y,m]=ab.split('-').map(Number),d=new Date(x);let i=Math.floor(((d.getFullYear()-y)*12+d.getMonth()+1-m)/n),s=slot(addM(ab,i*n),t.wk);
  if(x<s[0])s=slot(addM(ab,--i*n),t.wk);const nx=slot(addM(ab,(i+1)*n),t.wk)[0];
  return i<0&&!grid?[0,slot(ab,t.wk)[0],0,0]:[s[0],nx,s[1],n===1?s[1]:nx];
}
const dt=t=>new Date(t).toLocaleDateString('de-DE',{day:'numeric',month:'short',...(new Date(t).getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})});

// Nur echte Webadressen; aus geteiltem Text wird der Link herausgelöst
function link(v){const m=/https?:\/\/[^\s<>"]+/i.exec(String(v||''))||/(?:www\.|amzn\.|amazon\.)[^\s<>"]+/i.exec(String(v||''));if(!m)return'';try{const u=new URL(/^https?:/i.test(m[0])?m[0]:'https://'+m[0]);return/^https?:$/.test(u.protocol)&&u.hostname.includes('.')?u.href:''}catch{return''}}
function model(){
  WK=[];WN=null;
  const now=Date.now(),ids=[...new Set([...server.keys(),...pend.keys()])].filter(i=>!isL(i)).sort(),own=ids.map(id=>({id,...st(id)})).filter(d=>d.text&&!d.hidden);
  const mk=(id,d)=>{
    const s=st(id);if(s.hidden)return;
    const f0=FQ[s.f??d.f]?(s.f??d.f):'o',nx=f0==='o'&&s.nx!=='o'&&FQ[s.nx]?s.nx:'',fd=nx?+s.fd||0:0,f=fd?nx:f0,w=okW(s.who),t={id,f,nx:fd?'':nx,fd,r:RN[s.room??d.r]?(s.room??d.r):'gb',g:G[s.g??d.g]?(s.g??d.g):3,m:Math.max(1,+(s.m??d.m)||5),x:String(s.text??d.x),who:w,pts:PT.some(q=>q[0]===s.pts)?s.pts:10,p:plusO(PT.some(q=>q[0]===s.pts)?s.pts:10,f),date:/^\d{4}-\d\d-\d\d$/.test(s.date||'')?s.date:null,sh:+s.sh||0,pb:s.pb==='a'||s.pb==='b'?s.pb:null,acc:s.acc||null,subs:[]};
    t.wk=MON[f]||MON[t.nx]?Math.min(5,Math.max(0,+s.wk||0)):0;t.ab=MON[f]?/^\d{4}-\d\d$/.test(s.ab||'')?s.ab:fd?addM(ymd(new Date(fd)).slice(0,7),MON[f]):'':'';const pr=f==='o'||f==='i'?[0,0,0,0]:per4(t);t.pr=pr;t.c=+s.c||parseInt(id.slice(1,9),36)||now;t.fc=fd||Math.max(t.c,+s.fc||0);const now1=at=>f!=='i'&&(f==='o'||at>=pr[0]||fd>=pr[0]&&at>0&&at<=fd);
    const lf=(i,x,c,p)=>{const u=c.done==null&&p?p:c,at=+u.at||0,has=!!u.done,dn=has&&now1(at);return{id:i,x,done:dn,at:has?at:0,by:u.by??null,ev:u.ev??null,who:c.who!=null?okW(c.who):w,wb:(c.who!=null?c.wb:s.wb)||null,ow:p?c.who??null:null}};
    const add=(i,x)=>{const c=st(i);if(!c.hidden)t.subs.push(lf(i,String(c.text??x),c,s))};
    (d.s||[]).forEach((x,i)=>add(id+'_'+i,x));
    own.filter(o=>o.p===id).forEach(o=>add(o.id,o.text));
    // Gemeinsam heißt: jeder hat einen eigenen Teil (Dokument <id>~a und <id>~b) mit der halben Punktzahl.
    // Ein Häkchen aus der Zeit vor der Zuteilung zählt für den, der es gesetzt hat.
    const two=l=>l.who!=='ab'||f==='i'?null:['a','b'].map(w=>{const o=st(l.id+'~'+w),u=o.done!=null?o:l.at&&(!l.by||l.by==='ab'||l.by===w)?{done:true,at:l.at,by:l.by,ev:l.ev}:{},at=+u.at||0,has=!!u.done;
      return{...l,id:l.id+'~'+w,base:l.id,who:w,shared:true,done:has&&now1(at),at:has?at:0,by:u.by??null,ev:u.ev??null}});
    if(f==='i')t.subs=[];
    t.log=t.subs.length?t.subs:[lf(id,'',s,null)];
    for(const l of t.log){l.wt=1/t.log.length;l.parts=two(l);if(l.parts){l.parts.forEach(q=>{q.wt=l.wt/2});l.done=l.parts.every(q=>q.done)}}
    t.leaf=t.log.flatMap(l=>l.parts||[l]);
    // Ruht: noch nicht dran oder für diesen Zeitraum ausgefallen
    t.rest=f!=='o'&&!t.leaf.every(l=>l.done)&&now>=pr[3];
    t.n=t.leaf.length;t.d=t.leaf.filter(l=>l.done).length;
    t.w=t.log.every(l=>l.who===t.log[0].who)?t.log[0].who:'mix';
    return t;
  };
  M=[];for(const[id,d]of base){const t=mk(id,d);if(t)M.push(t)}
  for(const o of own)if(o.room&&!o.p&&!o.goal&&!o.buy&&!o.sig&&!base.has(o.id)){const t=mk(o.id,{r:o.room,g:3,m:5,x:'',f:'o'});if(t)M.push(t)}
  SG=own.filter(o=>o.sig&&(o.who==='a'||o.who==='b')).map(o=>({id:o.id,x:String(o.text),r:RN[o.room]?o.room:'',who:o.who,by:o.by,c:+o.c||0,seen:+o.seen||0,gl:+o.gl||0,ok:+o.ok||0,pl:o.pl||'',cx:!!o.cx})).sort((a,b)=>b.c-a.c);
  DK=own.filter(o=>o.dk&&(o.who==='a'||o.who==='b')).map(o=>({id:o.id,x:String(o.text),who:o.who,by:o.by,c:+o.c||0,seen:+o.seen||0,p:+o.bp||0})).sort((a,b)=>b.c-a.c);
  // Einkäufe: gehören zu einem Raum und wahlweise zu einer Aufgabe (t) oder einem Unterpunkt (s) davon
  B=own.filter(o=>o.buy).map(o=>{const t=M.find(t=>t.id===o.t);return{id:o.id,x:String(o.text),r:t?t.r:RN[o.room]&&o.room!=='ich'?o.room:'ku',t:t?t.id:null,tx:t?t.x:'',s:t?.subs.some(s=>s.id===o.s)?o.s:null,u:link(o.url),pr:+o.pr>0?+o.pr:0,q:Math.max(1,Math.round(+o.q)||1),who:okW(o.who),done:!!o.done,at:+o.at||0}});
  PV=[];for(const k of new Set([...[...logs.keys()].map(k=>'log/'+k),...[...pend.keys()].filter(isL)])){const e=st(k).e||{};for(const i in e)if(e[i]?.t)PV.push({...e[i],i,k2:k})}
  PV.sort((a,b)=>b.t-a.t);EV=PV.filter(e=>!e.art);
  // Gemeinsames Glas: alle verdienten Punkte seit dem Anlegen, Minus fürs Schieben zählt nicht
  GL=own.filter(o=>o.glas).map(o=>{const c=+o.c||0,bis=/^\d{4}-\d\d-\d\d$/.test(o.bis||'')?o.bis:'',end=bis?plus(+pd(bis),1):Infinity,g={id:o.id,x:String(o.text),k:String(o.k||''),c,bis,aus:end<=now,vl:+o.vl||0,a:0,b:0,s:0};
    if(o.art==='s'){ // Zum Abhaken: Folgen je Staffel oder eine einfache Anzahl; schon vorher Geschafftes steht in d, alles andere im Protokoll
      g.art='s';g.eh=EH[o.eh]?o.eh:'m';g.gr=(Array.isArray(o.gr)?o.gr:[1]).map(n=>Math.min(200,Math.max(1,+n||1)));g.p=+o.pts||0;g.fa=GF[(+o.fa||0)%GF.length];g.ks=g.gr.flatMap((n,i)=>[...Array(n)].map((_,q)=>`${i+1}-${q+1}`));
      const d=o.d||{};g.d=new Map();for(const e of EV)if(e.k===o.id){const q=String(e.l).split('#')[1];g.d.set(q,[...(g.d.get(q)||[]),e])}for(const q in d)if(d[q]&&!g.d.has(q))g.d.set(q,[]);
      g.z=g.ks.length;g.s=g.ks.filter(q=>g.d.has(q)).length;g.nx=g.ks.find(q=>!g.d.has(q))||'';g.voll=g.s>=g.z;g.rv={};for(const w of['a','b']){const r=o.rv?.[w];if(r&&+r.s>=1)g.rv[w]={s:Math.min(5,Math.round(+r.s)),x:String(r.x||''),t:+r.t||0}}g.bw=RVT.includes(g.eh)}
    else{ // Mit Punkten: füllt sich bis zum Rand und bleibt dann so im Regal stehen
      g.art='p';g.z=Math.max(1,+o.z||1);let s=0,x=0,y=0;for(const e of EV.filter(e=>e.t>=c&&e.t<end).reverse()){if(s+.001>=g.z)break;const p=+e.p||0;s+=p;x+=e.w==='a'?p:e.w==='ab'?p/2:0;y+=e.w==='b'?p:e.w==='ab'?p/2:0}g.s=Math.floor(s+.001);g.a=Math.round(x);g.b=Math.round(y);g.voll=s+.001>=g.z}
    return g}).sort((a,b)=>a.c-b.c);
  // Persönliche Ziele: z-mal pro Woche, gezählt wird im Protokoll ab Montag
  Z=own.filter(o=>o.goal).map(o=>{const w=W.includes(o.who)?o.who:'a',zf=zfOk(o.zf),z=zf==='i'?1:Math.min(99,Math.max(1,+o.z||1)),gp=gPer(zf,o.zs),d=EV.filter(e=>e.k===o.id&&e.t>=gp[0]&&e.t<gp[1]).length;const tk=zf==='i';return{id:o.id,zf,tk,zs:o.zs||'',gp,f:'g',r:'ich',g:3,m:0,x:String(o.text),who:w,w,z,n:z,d:tk?0:Math.min(z,d),p:ZP.includes(o.pts)?o.pts:20,date:!tk&&/^\d{4}-\d\d-\d\d$/.test(o.date||'')?o.date:null,sh:+o.sh||0,pb:w,c:+o.c||0,subs:[],leaf:[{id:o.id,x:'',done:!tk&&d>=z,at:0,who:w}]}}).sort((a,b)=>a.c-b.c);
}
const say=(t,stay)=>{$('msg').textContent=t;clearTimeout(mt);if(t&&!stay)mt=setTimeout(()=>$('msg').textContent='',6000)};
function save(list){
  if(ro)return say('Du kannst hier nur zusehen. Zum Bearbeiten brauchst du eine Einladung als Bearbeiter.');
  for(const[id,v]of list){
    const p=pend.get(id)||{v:{},c:0};p.v=mg(p.v,v);p.c++;pend.set(id,p);
    const fin=()=>{if(--p.c===0&&pend.get(id)===p)pend.delete(id)};
    if(!db){setS(id,mg(raw(id)||{},v));fin();continue}
    queue=queue.then(async()=>{
      try{const ref=db.doc(isL(id)?id:'tasks/'+id),put=()=>raw(id)?ref.update(v):ref.set(v);
        try{await put()}catch(e){if(e?.code!=='unavailable'&&e?.code!=='resource_exhausted')throw e;await new Promise(r=>setTimeout(r,900+Math.random()*600));await put()}
        setS(id,mg(raw(id)||{},v));fin();draw()
      }catch{fin();draw();say('Das wurde nicht gespeichert. Bitte versuch es noch einmal.')}
    });
  }
  draw();
}
function offer(text,u,plan){undo=u;uplan=plan||null;$('ux').hidden=!plan;$('ut').textContent=text;$('undo').hidden=false;clearTimeout(ut);ut=setTimeout(()=>$('undo').hidden=true,9000)}
let uplan=null;$('ux').onclick=()=>{const i=uplan;$('undo').hidden=true;openPlan(i)};
$('ub').onclick=()=>{const u=undo;undo=null;$('undo').hidden=true;if(typeof u==='function')u();else if(u)save(u)};

// Abhaken mit Protokoll. Jede Erledigung ist ein Eintrag; Zurücknehmen löscht ihn und stellt den vorherigen Stand her.
// Heute im Shuffle angenommen?
const accepted=(t,w)=>t.acc?.[w]?.d===day(0);
const worth=(t,l)=>t.p*l.wt;
// Nur den eigenen Teil einer gemeinsamen Aufgabe hakt man ab
const can=l=>!l.shared||l.who===me;
// Gehört ein Protokolleintrag zu diesem Schritt? Auch über einen Wechsel zwischen „einer“ und „gemeinsam“ hinweg
const covers=(e,l)=>e.l===l.id||String(e.l).split('~')[0]===(l.base||l.id)&&(!l.shared||!String(e.l).includes('~')&&(e.w===l.who||e.w==='ab'));
// Miterledigt: der Schritt gehörte dem anderen, die Punkte bekommt, wer ihn gemacht hat
const forW=e=>{const o=String(e.l).split('~')[1]||e.hf;return(o==='a'||o==='b')&&(e.w==='a'||e.w==='b')&&o!==e.w?o:''};
const gen=x=>/[sxzß]$/i.test(x)?x+'’':x+'s'; // Andreas’ Teil, Nicoles Teil
const steps=g=>new Set(g.map(e=>String(e.l).split('~')[0])).size;
const hfor=(l,who)=>!l.shared&&(l.who==='a'||l.who==='b')&&(who==='a'||who==='b')&&l.who!==who?{hf:l.who}:{};
const pairs=ids=>M.flatMap(t=>t.leaf.filter(l=>ids.includes(l.id)).map(l=>({t,l})));
// Stand vor dem Erledigen, damit er sich später genau wiederherstellen lässt
const before=t=>t.date||t.f==='o'?{date:t.date||null,sh:t.sh||0,o:t.f==='o',nx:t.nx||null,wk:t.wk||0}:null;
function check(ps,who=me,help){
  if(!ps.length)return[];const at=Date.now(),d=new Date(at),k=`log/${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}_${me||'a'}`,e={},out=[];
  for(const{t,l}of ps){const i=uid(),w=l.shared&&!help?l.who:who;e[i]={t:at,k:t.id,l:l.id,w,m:Math.round(t.m*l.wt*10)/10,p:Math.round(worth(t,l)*100)/100,r:t.r,x:t.x,s:l.x,...(t.f==='o'?{o:1}:{}),...hfor(l,w)};out.push([l.id,{done:true,at,by:w,ev:[k,i]}])}
  for(const t of new Set(ps.map(p=>p.t)))if(t.leaf.every(l=>l.done||ps.some(p=>p.l.id===l.id))){const v=before(t);if(t.date)out.push([t.id,{date:null,sh:0}]);if(v||st(t.id).pv)out.push([t.id,{pv:v}])}
  for(const t of new Set(ps.map(p=>p.t)))if(t.nx&&t.leaf.every(l=>l.done||ps.some(p=>p.l.id===l.id)))out.push([t.id,{fd:at,ab:null}]);
  save([...out,[k,{e}]]);return ps.map(p=>p.l.id);
}
function uncheck(ps){
  const lg={},out=[];
  for(const{t,l}of ps){if(l.ev)(lg[l.ev[0]]??={e:{}}).e[l.ev[1]]=null;const o=t.f!=='o'&&EV.find(e=>covers(e,l)&&e.i!==l.ev?.[1]);out.push([l.id,o?{done:true,at:o.t,by:o.w,ev:[o.k2,o.i]}:{done:false,at:0,by:null,ev:null}])}
  // Wird das erste Mal zurückgenommen, ist es wieder eine Aufgabe der Grundordnung
  for(const t of new Set(ps.map(p=>p.t)))if(t.fd&&ps.some(p=>p.t===t&&p.l.at<=t.fd&&out.some(o=>o[0]===p.l.id&&o[1].done===false)))out.push([t.id,{fd:0,ab:null}]);
  // Vorherige Einstellungen zurückholen; ein verstrichenes Datum wird heute, damit kein Minus entsteht
  for(const t of new Set(ps.map(p=>p.t))){const v=st(t.id).pv;if(!v)continue;const first=t.fd?ps.some(p=>p.t===t&&p.l.at<=t.fd):t.f==='o';
    if(v.o&&!first)continue;out.push([t.id,{...(v.date?{date:v.date<day(0)?day(0):v.date,sh:v.sh||0}:{}),...(v.o?{nx:v.nx||null,wk:v.wk||0,fd:0,ab:null}:{}),pv:null}])}
  save([...out,...Object.entries(lg)]);
}
// Vornehmen und Schieben
const num=x=>{const n=Math.round(x*10)/10;return String(n).replace('.',',').replace('-','−')};
// Verantwortlich ist, wem die noch offenen Schritte gehören
const owner=t=>{const l=t.leaf.filter(l=>!l.done),h=x=>l.some(l=>l.who===x||l.who==='ab');return h('a')&&h('b')?'ab':h('a')?'a':h('b')?'b':t.pb};
const paused=(w,d=day(0))=>Object.values(st('names')['p'+w]||{}).some(x=>x?.v&&x.v<=d&&(!x.b||x.b>=d));
const other=w=>w==='a'?'b':'a';
// Guthaben: je erreichtem Wochenziel einmal gratis schieben, je gewonnener Woche ein Veto
function reached(w){const m=new Map();for(const e of EV)if(e.z&&gBig(zfOk(e.zf))&&(e.w===w||e.w==='ab')){const k=e.k+(e.zf||'w')+gPer(e.zf,e.zs,e.t)[0],o=m.get(k)||{n:0,z:e.z};o.n++;m.set(k,o)}return[...m.values()].filter(o=>o.n>=o.z).length}
const cred=w=>Math.max(0,reached(w)-PV.filter(e=>e.fr&&e.w===w).length);
const vetos=w=>Math.max(0,wins().filter(x=>x.w===w).length-PV.filter(e=>e.art==='v'&&e.w===w).length);
const isR=t=>t.f!=='o'&&t.f!=='g';
function pushE(t,d,at,cr){ // Einträge fürs Schieben, je Person einer
  const o=owner(t);if(!o||isR(t)||needs(t).length)return[];
  return(o==='ab'?['a','b']:[o]).map(w=>{const e=mEntry(t,at,w),op=t.leaf.filter(l=>!l.done&&l.who===w);if(o==='ab'||op.length&&op.every(l=>l.shared))e.p/=2;if(paused(w,d)){e.p=0;e.ps=1}else if(cr[w]>0){cr[w]--;e.p=0;e.fr=1}return e});
}
const creds=()=>({a:cred('a'),b:cred('b')});
const cost=t=>pushE(t,day(0),0,creds()).reduce((a,e)=>a+e.p,0);
const costX=t=>{const c=cost(t);return c?num(c):'gratis'};
const share=(l,w)=>l.reduce((a,e)=>a+(e.w===w?+e.p||0:e.w==='ab'?(+e.p||0)/2:0),0);
const mEntry=(t,at,w)=>({t:at,k:t.id,l:'',w,m:0,p:-minus(t),art:'s',r:t.r,x:t.x,s:''});
function plan(t,date){ // vor dem Tag frei änderbar, ab dem Tag selbst zählt es als Schieben
  if(!me)return whoAreYou();if(!date||date<day(0)||date===t.date)return;
  const old=[[t.id,{date:t.date,sh:t.sh,pb:t.pb}],...(t.w==='0'?back(t):[])],now=Date.now();
  if(t.date&&t.date<=day(0)){
    const ops=[[t.id,{date,sh:t.sh+1}]],k=`log/${day(0).slice(0,7)}_minus`,c=cost(t);
    for(const e of pushE(t,day(0),now,creds())){const i=uid();ops.push([k,{e:{[i]:e}}]);old.push([k,{e:{[i]:null}}])}
    save(ops);offer(isR(t)?`Umgeplant auf ${dl(date)}`:`Auf ${dl(date)} geschoben, ${c?num(c):'gratis'}`,old);
  }else{save([[t.id,{date,sh:0,pb:me}],...(t.w==='0'?give(t,me).filter(o=>o[0]!==t.id).concat([[t.id,{who:me}]]):[])]);offer(`Vorgenommen für ${dl(date)}`,old)}
}
// Verpasste Tage zählen als geschoben. Feste Eintrags-IDs, damit zwei Handys nie doppelt abziehen.
function roll(){
  if(!ready||ro||!live.t||!live.l)return;model();const ops=[],cr=creds();
  for(const t of[...M,...Z])if(t.date&&t.date<day(0)&&t.d<t.n){
    if(isR(t)){ops.push([t.id,{date:null,sh:0}]);continue}
    const d=pd(t.date);let sh=t.sh,g=0;
    while(ymd(d)<day(0)&&g++<400){for(const e of pushE(t,ymd(d),+d+72e6,cr))ops.push([`log/${ymd(d).slice(0,7)}_minus`,{e:{[`m-${t.id}-${ymd(d)}-${e.w}`]:e}}]);sh++;d.setDate(d.getDate()+1)}
    ops.push([t.id,{date:day(0),sh}]);
  }
  if(ops.length)save(ops);
}
// Persönliches Ziel einmal geschafft: Punkte bekommt immer, wem das Ziel gehört
function hitGoal(t){
  if(!me)return whoAreYou();if(t.d>=t.n)return;
  const at=Date.now(),i=uid(),k=`log/${day(0).slice(0,7)}_${me}`,ops=[[k,{e:{[i]:{t:at,k:t.id,l:t.id,w:t.w,m:0,p:t.p,r:'ich',x:t.x,s:'',...gLog(t)}}}]],back=[[k,{e:{[i]:null}}]];
  if(t.date){ops.push([t.id,{date:null,sh:0}]);back.push([t.id,{date:t.date,sh:t.sh}])}
  save(ops);offer(t.tk?`${t.x}: heute ${ticks(t).length}×${t.p?`, +${t.p} Punkte`:''}`:t.d+1>=t.n?`Ziel erreicht!${t.p?` +${t.p} Punkte`:''}${gBig(t.zf)?' Einmal gratis schieben.':''}`:t.p?`+${t.p} Punkte`:'Einmal geschafft',back);
}
// Nachtragen: Eintrag an einem früheren Tag. Abzüge fürs Schieben seit diesem Tag werden zurückgenommen.
function late(t,ls,d,who,help){
  const today=d===day(0),at=today?Date.now():+pd(d)+72e6+(t.f==='i'||t.tk?EV.filter(x=>x.k===t.id&&ymd(new Date(x.t))===d).length*6e4:0),k=`log/${d.slice(0,7)}_${me||'a'}`,e={},undoE={},ops=[],old=[],d0=+sod(at),goal=t.f==='g';
  if(goal&&!t.tk){const[a,b]=gPer(t.zf,t.zs,at);if(EV.filter(x=>x.k===t.id&&x.t>=a&&x.t<b).length>=t.z)return'In diesem Zeitraum ist das Ziel schon erreicht.'}
  else{if(t.f==='o'&&ls.every(l=>l.done))return'Das ist schon erledigt.';ls=ls.filter(l=>!(t.f==='o'&&l.done)&&(t.f==='i'||!EV.some(x=>covers(x,l)&&+sod(x.t)===d0)));if(!ls.length)return'An diesem Tag ist das schon eingetragen.'}
  for(const l of goal?t.leaf:ls){const i=uid();undoE[i]=null;
    e[i]=goal?{t:at,k:t.id,l:t.id,w:t.w,m:0,p:t.p,r:'ich',x:t.x,s:'',...gLog(t)}:{t:at,k:t.id,l:l.id,w:l.shared&&!help?l.who:who,m:Math.round(t.m*l.wt*10)/10,p:Math.round(t.p*l.wt*100)/100,r:t.r,x:t.x,s:l.x,...(t.f==='o'?{o:1}:{}),...hfor(l,who)};
    if(!goal&&!(l.at>at)){ops.push([l.id,{done:true,at,by:l.shared&&!help?l.who:who,ev:[k,i]}]);old.push([l.id,l.at?{done:true,at:l.at,by:l.by,ev:l.ev}:{done:false,at:0,by:null,ev:null}])}}
  if(t.date&&!isR(t)&&(goal||t.leaf.every(l=>l.done||ls.includes(l)))){
    ops.push([t.id,{date:null,sh:0,pv:before(t)}]);old.push([t.id,{date:t.date,sh:t.sh,pv:null}]);
    const m={},n={};for(const x of PV)if(x.art==='s'&&x.k===t.id&&x.t>=d0){const{i,k2,...v}=x;(m[k2]??={})[i]=null;(n[k2]??={})[i]=v}
    for(const q in m){ops.push([q,{e:m[q]}]);old.push([q,{e:n[q]}])}
  }
  if(t.f==='o'&&t.leaf.every(l=>l.done||ls.includes(l))){ops.push([t.id,{pv:before(t)}]);old.push([t.id,{pv:null}])}
  if(t.nx&&t.leaf.every(l=>l.done||ls.includes(l))){ops.push([t.id,{fd:Math.max(at,...t.leaf.map(l=>l.at)),ab:null}]);old.push([t.id,{fd:0}])}
  save([...ops,[k,{e}]]);offer(`Für ${today?'heute':dt(at)} eingetragen, +${num(Object.values(e).reduce((a,x)=>a+x.p,0))} Punkte`,[...old,[k,{e:undoE}]]);return'';
}
let nt=null;
function openLate(t,g){ // t: Aufgabe zum Nachtragen, g: vorhandene Einträge zum Ändern
  if(!me)return whoAreYou();nt={t:t?.id,g:g?.map(x=>x.i)};
  $('nh').textContent=g?'Eintrag ändern':'Nachtragen';$('nx').textContent=g?`${g[0].x}${steps(g)>1?` (${steps(g)} Unterpunkte)`:g[0].s?' – '+g[0].s:''}`:t.x;
  $('nd').max=day(0);$('nd').value=g?ymd(new Date(g[0].t)):day(-1);
  $('nwl').hidden=g?!!g[0].z:t.f==='g';$('nw').innerHTML=W.map(w=>`<option value="${w}">${esc(names()[w])}</option>`).join('');$('nw').value=g?g[0].w:me;
  $('nl').innerHTML=!g&&t.subs.length?'<strong>Was wurde gemacht?</strong>'+t.subs.map(s=>`<label class="ckl"><input type="checkbox" value="${esc(s.id)}" ${t.f==='o'&&s.done?'disabled':'checked'}><span>${esc(s.x)}</span></label>`).join(''):'';
  $('nm').checked=false;nmO();$('ndel').hidden=!g;$('ne').textContent='';$('nb2').textContent=g?'Speichern':'Eintragen';$('ndg').showModal();
}
const nmO=()=>{const t=nt?.t&&every().find(t=>t.id===nt.t),w=$('nw').value;$('nml').hidden=!t||t.f==='g'||!t.leaf.some(l=>l.shared)||w!=='a'&&w!=='b';$('nmt').textContent=`Auch ${gen(names()[other(w)])} Teil miterledigt`};
$('nw').onchange=nmO;
function saveLate(){
  const d=$('nd').value,w=$('nw').value,err=x=>{$('ne').textContent=x};if(!d||d>day(0))return err('Bitte wähle heute oder einen früheren Tag.');
  if(nt.g){const ops=[],old=[];
    for(const x of PV.filter(e=>nt.g.includes(e.i))){const at=ymd(new Date(x.t))===d?x.t:d===day(0)?Date.now():+pd(d)+72e6,nw=x.z?x.w:w;
      ops.push([x.k2,{e:{[x.i]:{t:at,w:nw}}}]);old.push([x.k2,{e:{[x.i]:{t:x.t,w:x.w}}}]);
      const l=x.z?null:M.flatMap(t=>t.leaf).find(l=>l.id===x.l);
      if(l){const n=EV.filter(e=>e.l===x.l).map(e=>e.i===x.i?{...e,t:at,w:nw}:e).sort((a,b)=>b.t-a.t)[0];if(l.done||l.at){ops.push([l.id,{at:n.t,by:n.w,ev:[n.k2,n.i]}]);old.push([l.id,{at:l.at,by:l.by,ev:l.ev}])}}}
    $('ndg').close();save(ops);offer('Eintrag geändert',old);return}
  const t=every().find(t=>t.id===nt.t);if(!t)return;const hp=!$('nml').hidden&&$('nm').checked,ids=[...$('nl').querySelectorAll('input:checked')].map(i=>i.value),ls=t.f==='g'?t.leaf:t.log.filter(l=>!t.subs.length||ids.includes(l.id)).flatMap(l=>l.parts?l.parts.filter(q=>w==='ab'||hp||q.who===w):[l]);
  if(!ls.length)return err('Wähle mindestens einen Punkt aus.');
  const er=late(t,ls,d,w,hp);if(er)err(er);else $('ndg').close();
}
// Routinen, deren Zeitraum gestern zu Ende ging und die nicht oder nur teilweise eingetragen sind
function missedY(){
  const now=+sod(Date.now()),y=now-1;return M.filter(t=>isR(t)&&t.f!=='i'&&t.c<now).map(t=>{const p=per4(t,y);if(t.fd>=p[0]||p[3]!==now||restful(t,p)||(t.date&&+pd(t.date)>=p[1]))return{ls:[]};
    return{t,ls:t.leaf.filter(l=>hit(l)&&can(l)&&!EV.some(e=>covers(e,l)&&e.t>=p[0]&&e.t<p[1]))}}).filter(x=>x.ls.length);
}
// Was für noch offene Teile einer Aufgabe fehlt
const needs=t=>B.filter(b=>!b.done&&b.t===t.id&&(!b.s||t.leaf.some(l=>(l.base||l.id)===b.s&&!l.done)));
const every=()=>[...M,...Z];
// Was der andere dir zugeteilt hat, gibst du nur mit einem Veto wieder ab
const locked=l=>!l.shared&&l.who===me&&!l.done&&l.wb&&l.wb!==me;
let vt=null;
function assign(t,s,w){ // s: ein Unterpunkt oder null für die ganze Aufgabe
  if(!me)return whoAreYou();const ls=s?[s]:t.leaf;if(w!==me&&ls.some(locked))return askVeto(t,s);
  if(s){save([[s.id,{who:w,wb:me}]]);offer(`Zugeteilt: ${names()[w]}`,[[s.id,{who:s.ow,wb:s.wb}]])}else{const b=back(t);save(give(t,w));offer(`Zugeteilt: ${names()[w]}`,b)}
}
function askVeto(t,s){
  const n=vetos(me),o=other(me);vt={t:t.id,s:s?.id||null};
  $('vh').textContent=n?'Veto einlegen?':'Kein Veto übrig';
  $('vi').textContent=`${names()[o]} hat dir „${s?s.x:t.x}“ zugeteilt. `+(n?`Mit einem Veto gibst du es ab. Du hast noch ${n}.`:'Abgeben kannst du es nur mit einem Veto. Das bekommt, wer eine Woche gewinnt.');
  $('v1').textContent=`An ${names()[o]} geben`;$('v1').hidden=$('v2').hidden=!n;$('vd').showModal();
}
function doVeto(w){
  const t=M.find(t=>t.id===vt?.t),s=t?.subs.find(s=>s.id===vt.s);$('vd').close();if(!t||!vetos(me))return;
  const i=uid(),k=`log/${day(0).slice(0,7)}_${me}`,old=s?[[s.id,{who:s.ow,wb:s.wb}]]:back(t);
  save([...(s?[[s.id,{who:w,wb:me}]]:give(t,w)),[k,{e:{[i]:{t:Date.now(),k:t.id,l:'',w:me,m:0,p:0,art:'v',r:t.r,x:s?s.x:t.x,s:''}}}]]);
  offer(`Veto eingelegt: jetzt ${w==='ab'?'gemeinsam':'bei '+names()[w]}`,[...old,[k,{e:{[i]:null}}]]);
}
// Teile des anderen mitmachen oder das wieder zurücknehmen
const moved=q=>{const t=q[0].t,x=t.nx&&M.find(m=>m.id===t.id);return x&&x.fd?`. Ab jetzt Routine: ${FQ[x.f].toLowerCase()}`:''};
// Erstes Mal geschafft: Termin fürs nächste Mal festlegen
const once=q=>{const t=q[0].t;return t.f==='o'&&!t.nx&&M.find(m=>m.id===t.id)?.leaf.every(l=>l.done)?t.id:null};
const after=q=>{const t=q[0].t,x=t.nx&&M.find(m=>m.id===t.id);if(x&&x.fd&&MON[x.f])openPlan(t.id)};
const wkO=[[0,'Egal, im Lauf des Monats'],[1,'1. Woche (1. bis 7.)'],[2,'2. Woche (8. bis 14.)'],[3,'3. Woche (15. bis 21.)'],[4,'4. Woche (22. bis 28.)'],[5,'Letzte Woche']].map(([v,x])=>`<option value="${v}">${x}</option>`).join('');
const mName=ym=>pd(ym+'-01').toLocaleDateString('de-DE',{month:'long',year:'numeric'});
const abO=(e,v)=>{const l=[...Array(25)].map((_,i)=>addM(ymN(),i));if(v&&!l.includes(v))l.unshift(v);e.innerHTML=l.map(m=>`<option value="${m}">${mName(m)}</option>`).join('');e.value=v||l[0]};
// Vorschlag: nach dem Erledigen ein Rhythmus später, sonst der nächste Termin, der noch nicht vorbei ist
const abDef=(f,wk,done)=>{let m=ymN();if(done)return addM(m,MON[f]);while(slot(m,wk)[1]<=Date.now())m=addM(m,1);return m};
const planTx=(f,wk,ab)=>{const[a,b]=slot(ab,wk);return`Dran ${wk?`vom ${new Date(a).getDate()}. bis ${new Date(b-1).toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'})}`:'im '+mName(ab)}, danach ${{m:'jeden Monat',q:'alle drei Monate',h:'alle sechs Monate',y:'jedes Jahr'}[f]}.`};
let pl=null;
function openPlan(id){
  const t=M.find(t=>t.id===id);if(!t||ro)return;const f=t.fd?t.f:'m';pl={id,wk:t.wk,ab:t.fd&&t.ab||abDef(MON[f]?f:'m',t.wk,true),own:false};
  $('plx').textContent=t.x;$('plf').innerHTML=nxO;$('plf').value=f;$('plw').innerHTML=wkO;$('plw').value=pl.wk;abO($('pla'),pl.ab);planO();$('pld').showModal();
}
function planO(){const f=$('plf').value,m=!!MON[f];$('plm').hidden=!m;const bad=m&&slot($('pla').value,+$('plw').value)[1]<=Date.now();$('pli').textContent=!f?'Die Aufgabe bleibt erledigt und kommt nicht wieder.':!m?`Kommt ab jetzt ${FQ[f].toLowerCase()} wieder.`:bad?'Dieser Termin ist schon vorbei. Wähle einen späteren.':planTx(f,+$('plw').value,$('pla').value);$('plb').disabled=bad}
$('plg').onchange=e=>{if(e.target.id==='pla')pl.own=true;else if(e.target.id==='plf'&&!pl.own&&MON[$('plf').value])$('pla').value=abDef($('plf').value,+$('plw').value,true);planO()};
$('plg').onsubmit=e=>{e.preventDefault();const t=M.find(t=>t.id===pl.id),f=$('plf').value,m=!!MON[f];$('pld').close();if(!t)return;const at=t.fd||Math.max(...t.leaf.map(l=>l.at));
  save([[t.id,{f:'o',nx:f||null,fd:f?at:0,wk:m?+$('plw').value:0,ab:m?$('pla').value:null}]]);say(!f?'Bleibt erledigt.':m?planTx(f,+$('plw').value,$('pla').value):`Kommt ab jetzt ${FQ[f].toLowerCase()} wieder.`)};
$('plc').onclick=()=>$('pld').close();
const theirs=t=>t.leaf.filter(l=>l.shared&&l.who!==me);
function helpDo(t,ls){if(!me)return whoAreYou();const q=ls.map(l=>({t,l})),ids=check(q,me,true);if(ids.length)offer(`Miterledigt, +${num(q.reduce((a,p)=>a+worth(t,p.l),0))} Punkte für dich${moved(q)}`,()=>uncheck(pairs(ids)),once(q));if(ids.length)after(q)}
function toggle(ps,on){
  if(on&&!me)return whoAreYou();
  if(!on){const q=ps.filter(p=>p.l.done),i=q.map(p=>p.l.id);uncheck(q);const o=pairs(i).filter(p=>p.l.done);if(o.length)offer(`Letzter Eintrag entfernt. Schon am ${dt(o[0].l.at)} erledigt, daher noch abgehakt.`,()=>check(pairs(i)));return}
  const q=ps.filter(p=>!p.l.done),ids=check(q);if(ids.length)offer(`+${num(q.reduce((a,p)=>a+worth(p.t,p.l),0))} Punkte${moved(q)}`,()=>uncheck(pairs(ids)),once(q));if(ids.length)after(q);
}
const hit=l=>!F||l.who===F||(l.who==='ab'&&F!=='0');
const zwho=()=>zw||me||'a';
const seen=t=>{if(V.v!=='ziele')return t.leaf.filter(l=>hit(l));const z=zwho(),l=t.leaf.filter(l=>z==='ab'?l.shared:l.who===z);return l.length?l:t.leaf};
const give=(t,w)=>[[t.id,{who:w==='0'?null:w,wb:me}],...t.subs.filter(s=>s.ow!=null).map(s=>[s.id,{who:null}])];
const back=t=>[[t.id,{who:t.who==='0'?null:t.who,wb:t.log?.[0].ow==null?t.log?.[0].wb??null:me}],...t.subs.filter(s=>s.ow!=null).map(s=>[s.id,{who:s.ow,wb:s.wb}])];
const nextW=w=>({'0':'a',a:'b',b:'ab',ab:'0',mix:'a'})[w];


const svg=r=>`<svg viewBox="0 0 56 44" aria-hidden="true">${r.d}</svg>`;
for(const f of['og','tr','eg','out'])$(f).innerHTML=R.filter(r=>r.f===f).map(r=>`<button class="room${f==='tr'?' thin':''}" data-r="${r.id}"><i></i><strong>${r.n}</strong><span>${svg(r)}<b></b></span></button>`).join('')+(f==='og'?'<div class="room off"><strong>Büro</strong><span class="lvl"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2"/></svg>ab Level 2</span></div>':'');
function ini(){const n=names();let A=[...n.a.trim()][0]||'1',B=[...n.b.trim()][0]||'2';if(A.toUpperCase()===B.toUpperCase()){A=n.a.trim().slice(0,2);B=n.b.trim().slice(0,2)}return{a:A,b:B,ab:'2',n:'?',mix:'±'}}
function face(e,w){const k=w==='mix'?'mix':W.includes(w)?w:'n';e.className='av '+k;e.textContent=ini()[k]}
const av=w=>{const k=W.includes(w)?w:'n';return`<span class="av ${k}">${esc(ini()[k])}</span>`};
const wn=w=>w==='mix'?'Aufgeteilt':names()[w]||'Unbekannt';
const opts=(sel,v,first='')=>{const n=names(),h=first+['0',...W].map(w=>`<option value="${w}">${esc(n[w])}</option>`).join('');if(sel._h!==h){sel._h=h;sel.innerHTML=h}sel.value=v};
const dur=m=>m>=90?`${(m/60).toFixed(1).replace('.',',')} Std.`:`${Math.round(m)} Min.`;
function info(t,v){ // Fälligkeit und letzte Erledigung
  if(t.f==='g'||t.f==='i')return['',''];
  const last=v.reduce((a,l)=>l.at>(a?.at||0)?l:a,null),lt=last?`zuletzt ${dt(last.at)}${last.by?' von '+wn(last.by):''}`:'noch nie gemacht';
  if(t.f==='o')return last?.by&&last.done?[`von ${wn(last.by)}, ${dt(last.at)}`,'']:['',''];
  const[,e,we,en]=t.pr;return v.every(l=>l.done)?[`${lt}, wieder ab ${dt(e)}`,'']:t.rest?[lt,en?`ausgefallen, wieder ab ${dt(e)}`:`dran ab ${dt(e)}`,false]:Date.now()>=we?[lt,`noch offen seit ${dt(we-1)}`,true]:[lt,t.f==='d'?'heute':`bis ${dt(we-1)}`,false];
}


// Ansichten: Haus → Raum → Aufgabe. Die Zurück-Geste des iPhones läuft über den Browser-Verlauf.
const VS=['haus','room','task','heute','ziele','stats','profil','shuffle','erl','glas'];
function show(dir){
  if(V.v==='glas'&&ready&&!GL.some(g=>g.id===V.id))V=up();
  if(V.v==='task'&&ready&&!every().some(t=>t.id===V.id))V=up();
  document.body.dataset.v=V.v;
  for(const v of VS){const e=$('v-'+v);e.hidden=v!==V.v;e.className='v'+(v===V.v&&dir?' '+dir:'')}
  document.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab===(V.v==='glas'?'ziele':V.v==='erl'||V.from==='erl'?'heute':V.v==='room'||V.v==='task'||V.v==='shuffle'?V.from==='shuffle'?'haus':V.from||'haus':V.v);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  if(V.v==='profil')prof(true);
  draw();
}
const up=()=>V.v==='glas'?{v:'ziele'}:V.v==='erl'?{v:'heute'}:V.from==='erl'?{v:'erl'}:V.from==='shuffle'?{v:'shuffle'}:V.from==='ziele'?{v:'ziele'}:V.from==='heute'?{v:'heute'}:V.r&&V.r!=='ich'?{v:'room',r:V.r}:{v:'haus'};
function nav(v,dir='t'){history.replaceState({...V,y:scrollY},'',location.href);V={...v,d:(V.d||0)+1};history.pushState(V,'',location.href);$('undo').hidden=true;show(dir);scrollTo(0,0)}
function goBack(){if(V.d)history.back();else{V=V.v==='task'||V.v==='glas'?up():{v:'haus'};history.replaceState(V,'',location.href);show('z');scrollTo(0,0)}}
// iPhone: oben nichts unter Uhrzeit und Kamera rutschen lassen
history.scrollRestoration='manual';
const topGap=()=>{const app=navigator.standalone||matchMedia('(display-mode:standalone)').matches;if(!app)return;
  const e=document.createElement('i');e.style.cssText='position:fixed;visibility:hidden;height:env(safe-area-inset-top,0px)';document.body.append(e);const inset=e.offsetHeight;e.remove();
  const h=Math.max(screen.width,screen.height),full=innerHeight>innerWidth&&h>=812&&innerHeight>=h-2,st=document.documentElement.style;
  if(!inset&&full)st.setProperty('--st',(h>=852?62:50)+'px');else st.removeProperty('--st')};
topGap();addEventListener('resize',topGap);addEventListener('pageshow',()=>setTimeout(topGap,300));
// Nach dem Schließen der Tastatur bleibt die Seite in iOS manchmal nach oben verschoben
addEventListener('focusout',()=>setTimeout(()=>{if(!document.activeElement?.matches('input,select,textarea'))scrollTo(0,V.v==='haus'?0:scrollY)},120));
addEventListener('popstate',e=>{if($('dlg').open)$('dlg').close();if($('bd').open)$('bd').close();for(const i of['gd','vd','ndg','byg','pld','sgd','tkd'])if($(i).open)$(i).close();V=e.state?.v?e.state:{v:'haus'};show('z');scrollTo(0,V.y||0)});
$('back').onclick=goBack;
$('tabs').onclick=e=>{const t=e.target.closest('button')?.dataset.tab;if(t&&(V.v!==t))nav({v:t},'')};
document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>nav({v:'room',r:b.dataset.r}));
function whoAreYou(){nav({v:'profil'},'');say('Wähle zuerst, wer du bist.')}

const set=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
const leafs=l=>l.flatMap(t=>t.leaf);
// Fällig ist eine offene Routine am letzten Tag ihres Zeitraums, danach oder am selbst gewählten Tag; Ticker nie
const dueR=t=>isR(t)&&t.f!=='i'&&!t.rest&&t.leaf.some(l=>!l.done)&&(t.date?t.date<=day(0):t.f==='d'||t.pr[2]<=+pd(day(1)));
// Für die Prozente zählt die Grundordnung, erledigte und fällige Routine. Ist davon nichts offen, sind es 100 %
const zae=l=>leafs(l.filter(t=>t.f==='o'||t.f!=='i'&&!t.rest&&(t.leaf.every(l=>l.done)||dueR(t))));
const pct=l=>{const a=zae(l);return a.length?pc(a.filter(x=>x.done).length,a.length):100};
const chipsF=()=>{const n=names();return['','a','b','0'].map(k=>`<button class="alt" data-f="${k}" aria-pressed="${F===k}">${k?esc(n[k]):'Alle'}</button>`).join('')};
// Eine Aufgabe als Zeile: Kreis hakt ab, Rest öffnet die Aufgabe
const pill=t=>t.date?`<span class="${t.date<=day(0)?'late':''}">${t.date<=day(0)?'heute dran':esc(dl(t.date))}</span>`:'';
const pushB=t=>`<button class="push" aria-label="${esc(t.x)} auf morgen schieben">Morgen<small>${costX(t)}</small></button>`;
const rowG=(t,push)=>t.tk?rowI(t):`<div class="task go${t.d>=t.n?' done':''}" data-t="${esc(t.id)}"><button class="ck" role="checkbox" aria-checked="${t.d>=t.n?'true':t.d?'mixed':'false'}" aria-label="${esc(t.x)} einmal geschafft" ${!ready||ro||t.d>=t.n?'disabled':''}></button><button class="open"><span>${esc(t.x)}</span><small>${t.d} von ${t.n} ${esc(gNow(t))}${t.p?` · ${t.p} P.${t.n>1?' je Mal':''}`:''}${t.date?' · '+pill(t):''}</small><span class="dots" aria-hidden="true">${t.n>10?`<i class="lang"><i class="on" style="width:${t.d/t.n*100}%"></i></i>`:[...Array(t.n)].map((_,i)=>`<i class="${i<t.d?'on':''}"></i>`).join('')}</span></button>${push&&!ro?pushB(t):''}${av(t.w)}</div>`;
// Symbole der Ticker: nach dem Namen vorgeschlagen, auf der Ticker-Seite änderbar
const TI={ein:'<path d="M4 9.500h16V20H4zM4 13h16M12 2v5M9.500 4.700 12 7.200l2.500-2.500M9 16.500h6"/>',aus:'<path d="M4 9.500h16V20H4zM4 13h16M12 7.200v-5M9.500 4.500 12 2l2.500 2.500M9 16.500h6"/>',
wasch:'<rect x="4.500" y="3" width="15" height="18" rx="2"/><circle cx="12" cy="13.500" r="4.300"/><path d="M8 6.200h.010M11 6.200h5M8.200 14c1.500-1.200 2.500.900 4 .200 1-.500 2-.900 3.500-.200"/>',auf:'<path d="M2 5.500c6 2 14 2 20 0M8 6.700 4.500 9.200 6 11.700l1.500-.700v9h9v-9l1.500.700 1.500-2.500L16 6.700M9.500 6.900c1 2 4 2 5 0"/>',
topf:'<path d="M5 10h14v6.500a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM2.500 12H5M19 12h2.500M9 7c-1-1.300 1-2 0-3.500M13.500 7c-1-1.300 1-2 0-3.500"/>',muell:'<path d="M4 6.500h16M9 6.500V4h6v2.500M6 6.500 7 20.500h10l1-14M10 10.500v6M14 10.500v6"/>',
besen:'<path d="M19 3l-7.500 8.500M8 10.500l5 4.500-2 5.500H4c1.500-2.500 1-5.500 4-10zM8 20.500l1.500-3"/>',tier:'<path d="M12 12.500c-3 0-5.500 3-5.500 5.200 0 1.600 1.200 2.300 2.500 2.300 1.200 0 2-.500 3-.500s1.800.500 3 .500c1.300 0 2.500-.700 2.500-2.300 0-2.200-2.500-5.200-5.500-5.200z"/><circle cx="5" cy="11" r="1.600"/><circle cx="9.300" cy="6.500" r="1.700"/><circle cx="14.700" cy="6.500" r="1.700"/><circle cx="19" cy="11" r="1.600"/>',
pflanze:'<path d="M7 15.500h10l-1.200 5.500H8.200zM12 15.500V8M12 11c-3.500 0-5.500-1.800-5.500-5C10 6 12 7.800 12 11zM12 9c0-3.500 2-5.500 5.500-5.500 0 3.500-2 5.500-5.500 5.500z"/>',buch:'<path d="M12 6.500C10 5 7 4.500 3.500 4.500v14c3.500 0 6.500.500 8.500 2 2-1.500 5-2 8.500-2v-14C17 4.500 14 5 12 6.500zM12 6.500v14"/>',
tropfen:'<path d="M12 3c3.500 4.500 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-11z"/>',bett:'<path d="M3 5v14M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6M7 12.500h.010"/>',tasche:'<path d="M5 8h14l1 12.500H4zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500"/>',puls:'<path d="M2.500 12.500H7l2.500-7 5 13.500 2.500-6.500h4.500"/>',herz:'<path d="M12 20S3.500 14.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2C20.500 14.500 12 20 12 20z"/>',kreis:'<path d="M20 11.500a8 8 0 0 0-14.500-4L3.500 9.500M3.500 4.500v5h5M4 12.500a8 8 0 0 0 14.500 4l2-2M20.500 19.500v-5h-5"/>'};
const TW=[['aus',/sp(ü|ue)l.*(aus|leer)/],['ein',/sp(ü|ue)l|geschirr|abwasch/],['auf',/aufh(ä|ae)ng|abh(ä|ae)ng|trockn|w(ä|ae)sche.*(leg|falt|r(ä|ae)um)|b(ü|ue)gel/],['wasch',/w(ä|ae)sche|waschm/],['topf',/essen|koch|fr(ü|ue)hst|abendbrot|mittag/],['muell',/m(ü|ue)ll|tonne|altpapier|altglas|gelber? sack/],['besen',/saug|kehr|feg|wisch|putz|boden/],['tier',/tier|hund|katze|f(ü|ue)tter|gassi/],['pflanze',/pflanz|blume|gie(ß|ss)/],['buch',/\bles|buch|bibel|seite|kapitel/],['tropfen',/trink|wasser/],['bett',/bett/],['tasche',/einkauf/],['puls',/spazier|lauf|jogg|sport|train|yoga|schritt/]];
const tIc=t=>{const i=st(t.id).ic;return TI[i]?i:(TW.find(([,r])=>r.test(t.x.toLowerCase()))||['kreis'])[0]},icS=i=>`<svg viewBox="0 0 24 24" aria-hidden="true">${TI[i]}</svg>`;
// Minus nimmt den letzten eigenen Tipp von heute zurück
const lastT=t=>ticks(t).find(e=>t.f==='g'||e.w===me);
const untick=t=>{if(!me)return whoAreYou();const e=lastT(t);if(!e||!ready||ro)return;delG([e]);$('ut').textContent=`${t.x}: letzter Tipp zurückgenommen`};
// Zähler: Plus trägt einmal ein, die Aufgabe bleibt stehen
const ticks=(t,from=+sod(Date.now()))=>EV.filter(e=>e.k===t.id&&e.t>=from);
const tick=t=>{if(!me)return whoAreYou();if(!ready||ro)return;const ids=check([{t,l:t.leaf[0]}]);offer(`${t.x}: heute ${ticks(t).length}×, +${num(t.p)} ${t.p===1?'Punkt':'Punkte'}`,()=>uncheck(pairs(ids)))};
const clock=t=>new Date(t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
function rowI(t,withRoom){const h=ticks(t),l=EV.find(e=>e.k===t.id),n=names();
  return`<div class="task go tik" data-t="${esc(t.id)}"><button class="tp1" aria-label="${esc(t.x)} einmal eintragen" ${!ready||ro?'disabled':''}>+</button><button class="open"><span>${esc(t.x)}</span><small>${[withRoom?RN[t.r]:'',t.p?num(t.p)+' P. je Mal':'',l?`zuletzt ${dayK(l.t)===dayK(Date.now())?clock(l.t):dt(l.t)} ${esc(n[l.w]||'')}`:''].filter(Boolean).join(' · ')}</small></button><b class="cnt" aria-label="heute ${h.length}-mal">${h.length}<small>heute</small></b></div>`}
function rowT(t,withRoom,push){
  if(t.f==='g')return rowG(t,push);if(t.f==='i')return rowI(t,withRoom);
  const v=seen(t),d=v.filter(l=>l.done).length,[a,b,late]=info(t,v),dn=d===v.length,mv=v.filter(can),md=mv.length?mv.every(l=>l.done):dn,ow=!dn&&d?[...new Set(v.filter(l=>l.shared&&!l.done&&(l.who!==me||md)).map(l=>l.who))]:[];
  const m=[withRoom?RN[t.r]:'',t.subs.length?`${d} von ${v.length} · ${pc(d,v.length)} %`:`${t.m} Min.`,`${num(t.p*v.reduce((a,l)=>a+l.wt,0))} P.`].filter(Boolean).join(' · ');
  const nd=dn?[]:needs(t),w8=nd.length?` · <span class="late">erst kaufen: ${esc(nd[0].x)}${nd.length>1?` +${nd.length-1}`:''}</span>`:'';
  const pl=t.date&&!dn?` · <span class="${t.date<=day(0)?'late':''}">${t.date<=day(0)?'heute dran':esc(dl(t.date))}</span>`:'';
  return`<div class="task go${dn?' done':''}" data-t="${esc(t.id)}"><button class="ck" role="checkbox" aria-checked="${md?'true':d?'mixed':'false'}" aria-label="${esc(t.x)} erledigt" ${!ready||ro?'disabled':''}></button><button class="open"><span>${esc(t.x)}</span><small>${esc(m)}${t.f!=='o'&&dn?` · wieder ${dt(t.pr[1])}`:''}${pl}${ow.length?` · offen bei ${ow.map(w=>esc(names()[w])).join(' und ')}`:!md&&t.leaf.some(l=>l.shared&&l.who!==me&&l.done)?` · ${esc(names()[other(me)])} ist fertig`:''}${w8}${b&&!pl?` · <span class="${late?'late':''}">${b}</span>`:''}${t.nx?` · danach ${FQ[t.nx].toLowerCase()}`:''}</small></button>${push&&!ro?pushB(t):''}${av(t.w==='mix'?'x':t.w).replace('>?<',t.w==='mix'?'>±<':'>?<')}</div>`;
}
const groupsO=()=>G.map((g,i)=>[g,'k'+i,t=>t.g===i]),groupsR=()=>FO.slice(1).map(f=>[FQ[f],'k'+f,t=>t.f===f]);
const lists=(gs,l,wr,empty,full=l)=>gs.map(([g,k,is])=>{const q=l.filter(is),p=full.filter(t=>is(t)&&!t.rest).flatMap(seen);return q.length?`<div class="cat ${k}"><h2><span>${g}</span><span>${k==='ki'?'':pc(p.filter(x=>x.done).length,p.length)+' %'}</span></h2><div class="list">${q.map(t=>rowT(t,wr)).join('')}</div></div>`:''}).join('')||`<p class="soft" style="padding:20px 4px">${empty}</p>`;

function draw(){
  model();
  const n=names(),style=me?styleOf(me):ls.get('stil')||'elegant',root=document.documentElement;
  if(root.dataset.style!==style)root.dataset.style=style;if(me&&ready)ls.set('stil',style);
  root.style.setProperty('--pa',color('a'));root.style.setProperty('--pb',color('b'));
  document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.body).backgroundColor;
  const back=V.v==='room'||V.v==='task'||V.v==='shuffle'||V.v==='erl'||V.v==='glas',B=$('back'),A=$('act');
  $('top').firstElementChild.hidden=!back&&V.v!=='heute'&&V.v!=='ziele';
  B.hidden=!back;B.textContent=V.v==='glas'?'Ziele':V.v==='erl'?'Heute':V.v==='task'?({erl:'Erledigt',heute:'Heute',ziele:'Ziele',shuffle:'Shuffle'}[V.from]||RN[V.r]||'Haus'):'Haus';
  A.hidden=V.v==='shuffle'||V.v==='erl'||!(back||V.v==='heute'||V.v==='ziele')||ro;A.disabled=!ready;A.textContent=V.v==='task'||V.v==='glas'?'Bearbeiten':V.v==='ziele'?'Neues Ziel':isE()?'Neuer Einkauf':'Neue Aufgabe';
  dSig();dHerz();psKeep();psClean();
  ({glas:dGlas,haus:dHaus,room:dRoom,task:dTask,heute:dHeute,erl:dErl,ziele:dZiele,shuffle:dShuffle,stats:()=>{const D=sv==='d';$('sd').hidden=!D;$('so').hidden=D;document.querySelectorAll('[data-sm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sm===sv));if(D)return dGraph();evalu(n,M.filter(t=>t.f!=='i').flatMap(t=>t.leaf.map(l=>({...l,t}))),leafs(M.filter(t=>t.f!=='i')).length)},profil:()=>{prof(false);dSet();dPush()}})[V.v]();
}
// Danke-Herz: jederzeit, ohne Punkte, ohne Wiederholung
let dkE=false,hzA=null;const glas=()=>GL.find(g=>g.art==='p'&&!g.voll&&!g.aus),glOk=new Set((()=>{try{return JSON.parse(ls.get('glasok')||'[]')}catch{return[]}})());
function hearts(el,n=14){for(let i=0;i<n;i++)setTimeout(()=>{const s=document.createElement('span');s.className='flh';s.setAttribute('aria-hidden','true');s.textContent='♥';s.style.left=Math.random()*90+'%';el.append(s);setTimeout(()=>s.remove(),3300)},i*130)}
function big(t,v,b1,f){$('hzt').textContent=t;$('hzv').textContent=v;$('hz1').textContent=b1;hzA=f;$('hz2').hidden=!f.zu;if(!$('hzd').open)$('hzd').showModal();hearts($('hzd'))}
function dHerz(){
  const n=names(),o=other(me||'a'),B=$('hhz');B.hidden=!me||ro;B.setAttribute('aria-label',`Herz an ${n[o]}`);
  if(!me||!ready||ro)return;
  if($('dkd').open){const l=DK.find(d=>d.by===me);if(l&&l.seen&&$('dkp')._i===l.id)$('dkp').textContent=`${n[o]} hat dein Herz gesehen.`}
  // Wer ein Glas voll macht, sagt dem anderen Bescheid
  if(live.l)for(const g of GL)if(g.voll&&g.vl!==g.z&&!glSent.has(g.id+g.z)&&(g.art==='s'?EV.find(e=>e.k===g.id):EV[0])?.k2?.endsWith('_'+me)){glSent.add(g.id+g.z);setTimeout(()=>save([[g.id,{vl:g.z}]]),0);psSend(o,'Euer Glas ist voll!',g.x,null,'glas-'+g.id)}
  if(document.querySelector('dialog[open]')||document.visibilityState!=='visible')return;
  const h=DK.filter(d=>d.who===me&&!d.seen&&!hzOk.has(d.id));
  if(h.length){const d=h[h.length-1];return big(d.x,`von ${n[d.by]||n[o]}${d.p?`, mit ${d.p} Bonuspunkten für dich`:''}`,'Herz zurückschicken',{zu:()=>{hzOk.add(d.id);save([[d.id,{seen:Date.now()}]])},go:()=>{sendH('Dankeschön!');say(`Dein Herz an ${n[o]} ist unterwegs.`)}})}
  const g=live.l&&GL.find(g=>g.voll&&!glOk.has(g.id+g.z));
  if(g){glOk.add(g.id+g.z);ls.set('glasok',JSON.stringify([...glOk].slice(-60)));big('Euer Glas ist voll!',g.art==='s'?`${g.x}: ${eh(g,g.z)} geschafft`:`Zusammen habt ihr es geschafft: ${g.x}`,g.bw?'Jetzt bewerten':'Zum Glas',{zu:()=>{},go:()=>{zw='ab';nav({v:'glas',id:g.id},'');if(g.bw)$('jrv').scrollIntoView({block:'center'})}})}
}
const glSent=new Set(),hzOk=new Set();
function sendH(x,p=0){const o=other(me),id=uid(),i=uid();save([[id,{dk:true,text:x,who:o,by:me,c:Date.now(),seen:0,...(p?{bp:p}:{})}],...(p?[[`log/${day(0).slice(0,7)}_${me}`,{e:{[i]:{t:Date.now(),k:'danke',l:'',w:o,m:0,p,art:'d',r:'dk',x:'Dankeschön',s:x==='Dankeschön!'?'':x}}}]]:[])]);return[id,relay()&&psOf(o).length?psSend(o,`Ein Herz von ${names()[me]}`,x+(p?` +${p} Bonuspunkte`:''),null,id):null]}
let dkP=0;const dkL=x=>$('dkg').disabled=$('dkg5').disabled=x;
$('dkg5').onclick=()=>{dkP=5;$('dkf').requestSubmit();dkP=0};
const hzZu=go=>{const f=hzA;hzA=null;$('hzd').close();f?.zu?.();if(go)f?.go?.()};
$('hz1').onclick=()=>hzZu(true);$('hz2').onclick=()=>hzZu(false);$('hzd').addEventListener('cancel',e=>{e.preventDefault();hzZu(false)});
const dkM=e=>{dkE=e;document.querySelectorAll('[data-dk]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.dk==='1')===e));$('dkl').hidden=!e};
$('hhz').onclick=()=>{$('dkh').textContent=`Ein Herz für ${names()[other(me)]}`;dkM(false);dkP=0;$('dkx').value='';$('dkp').textContent='';$('dkp')._i=null;dkL(false);$('dkd').showModal()};
$('dks').onclick=e=>{const d=e.target.closest('button')?.dataset.dk;if(d){dkM(d==='1');if(dkE)$('dkx').focus()}};
$('dkb').onclick=()=>$('dkf').requestSubmit();$('dkc').onclick=()=>$('dkd').close();
$('dkf').onsubmit=e=>{e.preventDefault();if(!ready||ro||$('dkg').disabled)return;const x=dkE?$('dkx').value.trim():'Dankeschön!',nm=names()[other(me)],P=$('dkp');if(!x)return $('dkx').focus();
  $('dkx').blur();dkL(true);setTimeout(()=>dkL(false),2500);const bp=dkP,[id,p]=sendH(x,bp);P._i=id;hearts($('dkd'));
  P.textContent=p?`Dein Herz ist unterwegs${bp?`, mit ${bp} Bonuspunkten`:''}.`:`${nm} hat Mitteilungen noch nicht eingeschaltet und sieht dein Herz beim nächsten Öffnen der App.`;
  p?.then(ok=>{if(P._i===id&&!DK.find(d=>d.id===id)?.seen)P.textContent=ok?`Mitteilung an ${nm} ist raus.`:`Die Mitteilung kam nicht durch. ${nm} sieht dein Herz beim nächsten Öffnen der App.`})};
// Regal mit Gläsern für gemeinsame Vorhaben, unter Ziele bei „Gemeinsam“
const ganz=x=>x.toLocaleString('de-DE'),eh=(g,n)=>`${ganz(n)} ${EH[g.eh][n===1?0:1]}`,kyN=(g,q)=>{const[i,k]=q.split('-');return g.eh==='f'?`Staffel ${i}, Folge ${k}`:g.z===1?EH[g.eh][0]:`${EH[g.eh][0]} ${k}`};
const JP='M42 48h116q4 16 14 26v150q0 24-24 24H52q-24 0-24-24V74q10-10 14-26z',JW='q25-9 50 0t50 0 50 0 50 0V270H0z';
const jY=v=>248-194*Math.min(1,v);
function jar(g){const f=(v,c)=>v>0?`<path d="M0 ${jY(v)}${JW}" fill="${c}"/>`:'',i='jc'+esc(g.id);
  return`<svg viewBox="22 16 156 236" aria-hidden="true"><defs><clipPath id="${i}"><path d="${JP}"/></clipPath></defs><g clip-path="url(#${i})"><rect width="200" height="260" fill="var(--card)"/>${g.art==='s'?f(g.s/g.z,g.fa):f(g.s/g.z,'var(--pa)')+f(g.b/Math.max(g.z,g.a+g.b),'var(--pb)')}</g><path d="${JP}" fill="none" stroke="var(--ink)" stroke-width="6"/><rect x="36" y="20" width="128" height="26" rx="8" fill="${g.voll?'#e2ab35':'var(--act)'}"/><path d="M46 96v62" stroke="#fff8" stroke-width="8" stroke-linecap="round"/>${g.voll?'<path transform="translate(64 112) scale(3)" fill="#fff" d="M12 21S2.500 14.800 2.500 8.600A5.100 5.100 0 0 1 12 6a5.100 5.100 0 0 1 9.500 2.600C21.500 14.800 12 21 12 21z"/>':''}</svg>`}
const sterne=g=>{const l=Object.values(g.rv||{});return l.length?l.reduce((s,r)=>s+r.s,0)/l.length:0};
const stand=g=>g.voll?g.bw&&me&&!g.rv[me]?'Bewerten':sterne(g)?`★ ${num(sterne(g))}`:'Voll!':`${ganz(g.s)} von ${ganz(g.z)}`;
function dRegal(w){
  const g=glas(),K=$('glm');K.hidden=w==='ab'||!g;$('regal').hidden=w!=='ab';
  if(g){$('glt').textContent=g.x;$('gls2').textContent=stand(g);$('glh').style.height=Math.min(100,g.s/g.z*100)+'%'}
  if(w!=='ab')return;let H='';
  for(let i=0;i<GL.length;i+=3)H+=`<div class="rb">${GL.slice(i,i+3).map(g=>`<button class="gj" data-gl="${esc(g.id)}">${jar(g)}<strong>${esc(g.x)}</strong><small>${stand(g)}</small></button>`).join('')}</div>`;
  set($('regal'),`<div class="tkh" style="margin-top:4px"><h2>Euer Regal</h2>${ro?'':`<button data-jn ${ready?'':'disabled'}>+ Neues Glas</button>`}</div>`+(H||`<div class="rb"><span></span><button class="gj" data-jn aria-label="Neues Glas" style="opacity:.55">${jar({id:'leer',art:'s',s:0,z:1})}</button><span></span></div><p class="soft" style="margin:-4px 4px 8px">Für alles, was ihr zusammen schaffen wollt: eine Serie zu Ende schauen, Ausflüge machen oder Punkte für eine Belohnung sammeln.</p>`));
}
$('regal').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.jn!=null){if(ready&&!ro)openJ(null)}else nav({v:'glas',id:b.dataset.gl})};
$('glm').onclick=()=>{const g=glas();if(g)nav({v:'glas',id:g.id})};
const curG=()=>GL.find(g=>g.id===V.id);
function dGlas(){
  const g=curG();if(!g)return;const n=names(),S=g.art==='s',vb={f:'gesehen',v:'gesehen',k:'gelesen',b:'gelesen'}[g.eh]||'geschafft';
  if($('v-glas')._i!==g.id){$('v-glas')._i=g.id;$('jw1').style.transition=$('jw2').style.transition='none';requestAnimationFrame(()=>requestAnimationFrame(()=>$('jw1').style.transition=$('jw2').style.transition=''))}
  $('v-glas').style.setProperty('--gf',S?g.fa:'');$('jw1').firstElementChild.setAttribute('fill',S?g.fa:'var(--pa)');
  const y=v=>`translateY(${v>0?jY(v):262}px)`;$('jw1').style.transform=y(g.s/g.z);$('jw2').style.transform=y(S?0:g.b/Math.max(g.z,g.a+g.b));
  const d=g.bis?Math.round((+pd(g.bis)-+sod(Date.now()))/864e5):0,rest=g.z-g.s;$('jt').textContent=g.x;
  $('ju').textContent=g.voll?'Geschafft!':!g.bis?'Ohne Zeitlimit':g.aus?`Die Zeit ist seit ${dt(+pd(g.bis))} um`:`Bis ${pd(g.bis).toLocaleDateString('de-DE',{day:'numeric',month:'long',...(pd(g.bis).getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})})}, ${d===0?'letzter Tag':d===1?'noch 1 Tag':`noch ${d} Tage`}`;
  set($('jr'),`<b class="gz">${ganz(g.s)}</b><span class="soft">von ${S?`${ganz(g.z)} ${g.z>1&&{a:'Ausflügen',b:'Büchern',v:'Filmen'}[g.eh]||EH[g.eh][g.z===1?0:1]}`:ganz(g.z)+' Punkten'}</span>`+(S?`<p style="margin-top:12px"><strong>${pc(g.s,g.z)} %</strong> geschafft</p>${rest?`<p class="soft">Noch ${eh(g,rest)}</p>`:''}`:`<div class="gleg"><span><i style="background:var(--pa)"></i>${esc(n.a)}<strong>${ganz(g.a)}</strong></span><span><i style="background:var(--pb)"></i>${esc(n.b)}<strong>${ganz(g.b)}</strong></span></div>${g.voll||g.aus||!g.bis?'':`<span class="soft">Etwa ${ganz(Math.ceil(rest/(d+1)))} am Tag, dann wird es voll.</span>`}`));
  const t=g.voll?S?'':`Gönnt euch: ${g.x}!`:g.aus?S?'Weitermachen geht trotzdem.':g.s*2>=g.z&&g.k?`Mehr als halb voll! Dafür gibt es: ${g.k}.`:'Diesmal hat es nicht gereicht. Unter „Bearbeiten“ könnt ihr die Zeit verlängern.':'';$('jx').textContent=t;$('jx').hidden=!t;
  $('jn').hidden=!S||!g.nx||ro;$('jn').disabled=!ready;$('jn').textContent=S&&g.nx?`${kyN(g,g.nx)} ${vb}`:'';
  dRv(g);
  set($('jk'),S&&g.z>1?g.gr.map((c,i)=>{const k=[...Array(c)].map((_,q)=>`${i+1}-${q+1}`);return`<div class="card stf"><div><strong>${g.eh==='f'?`Staffel ${i+1}`:'Alle '+EH[g.eh][1]}</strong><span class="soft">${k.filter(q=>g.d.has(q)).length} von ${c}</span></div><div class="ks${c<9?' vier':''}">${k.map((q,j)=>`<button data-ky="${q}" class="${q===g.nx?'nxt':''}" aria-pressed="${g.d.has(q)}" aria-label="${kyN(g,q)}" ${!ready||ro?'disabled':''}>${j+1}</button>`).join('')}</div></div>`}).join(''):'');
}
// Bewertung: 1 bis 5 Sterne und Kommentar je Person, sobald alles geschaut oder gelesen ist
const STP='M12 2.800l2.800 5.900 6.400.800-4.700 4.500 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.800z',stz=s=>`<span class="stz" role="img" aria-label="${s} von 5 Sternen">${[1,2,3,4,5].map(i=>`<svg viewBox="0 0 24 24" class="${i<=s?'an':''}"><path d="${STP}"/></svg>`).join('')}</span>`;
let rvE=false,rvS=0,rvI=null;
function rvM(){document.querySelectorAll('#jrs button').forEach(b=>{b.classList.toggle('an',+b.dataset.s<=rvS);b.setAttribute('aria-pressed',+b.dataset.s===rvS)});$('jrb').disabled=!rvS||!ready}
function dRv(g){
  if(rvI!==g.id+me){rvI=g.id+me;rvE=false;rvS=0;$('jrx').value=''}
  const n=names(),rv=g.rv||{},my=me&&rv[me],o=other(me||'a'),ot=rv[o],on=g.bw&&(g.voll||rv.a||rv.b);$('jrv').hidden=!on;if(!on)return;
  $('jrf').hidden=ro||!me||my&&!rvE||!g.voll&&!my;$('jrh').textContent=my||!me?'Eure Bewertung':'Wie fandest du es?';
  const row=(w,r)=>`<div class="rvw">${av(w)}<div><strong>${esc(n[w])}</strong> ${stz(r.s)}${r.x?`<p>${esc(r.x)}</p>`:''}</div>${w===me&&!ro?'<button data-rve>Ändern</button>':''}</div>`;
  // Die Meinung des anderen erst zeigen, wenn man selbst bewertet hat
  set($('jro'),(my&&!rvE?row(me,my):'')+(ot?my||!me?row(o,ot):`<p class="soft" style="margin-top:6px">${esc(n[o])} hat schon bewertet. Du siehst es, sobald du deine Bewertung abgegeben hast.</p>`:my?`<p class="soft" style="margin-top:12px">${esc(n[o])} hat noch nicht bewertet.</p>`:''));rvM();
}
$('jrs').onclick=e=>{const s=e.target.closest('button')?.dataset.s;if(s){rvS=+s;rvM()}};
$('jro').onclick=e=>{const g=curG();if(!e.target.closest('[data-rve]')||!g)return;rvE=true;rvS=g.rv[me].s;$('jrx').value=g.rv[me].x;draw()};
$('jrf').onsubmit=e=>{e.preventDefault();const g=curG();if(!g||!rvS||!me||!ready||ro)return;const old=g.rv[me];rvE=false;$('jrx').blur();save([[g.id,{rv:{[me]:{s:rvS,x:$('jrx').value.trim(),t:Date.now()}}}]]);offer('Bewertung gespeichert',[[g.id,{rv:{[me]:old||null}}]])};
function tickG(g,q){
  if(!me)return whoAreYou();if(!ready||ro)return;const l=g.d.get(q),nm=kyN(g,q);
  if(l){const ops=[[g.id,{d:{[q]:null}}]],bk=l.length?[]:[[g.id,{d:{[q]:1}}]];for(const{i,k2,...v}of l){ops.push([k2,{e:{[i]:null}}]);bk.push([k2,{e:{[i]:v}}])}save(ops);return offer(`${nm} ist wieder offen`,bk)}
  const i=uid(),k=`log/${day(0).slice(0,7)}_${me}`;save([[k,{e:{[i]:{t:Date.now(),k:g.id,l:g.id+'#'+q,w:'ab',m:0,p:g.p,r:'ich',x:g.x,s:nm,z:1,zf:'i'}}}]]);offer(`${nm} abgehakt${g.p?`, +${g.p} Punkte`:''}`,[[k,{e:{[i]:null}}]]);
}
$('jn').onclick=()=>{const g=curG();if(g?.nx)tickG(g,g.nx)};$('jk').onclick=e=>{const q=e.target.closest('[data-ky]')?.dataset.ky,g=curG();if(q&&g)tickG(g,q)};
// Glas anlegen und bearbeiten
let jE=null,jA='s',jG=[8];
const jKs=()=>$('j8').value==='f'?jG.flatMap((n,i)=>[...Array(n)].map((_,q)=>`${i+1}-${q+1}`)):[...Array(Math.min(200,Math.max(0,Math.round(+$('j9').value)||0)))].map((_,q)=>`1-${q+1}`);
function jSt(){$('jst').innerHTML=`<strong>Folgen je Staffel</strong><div>${jG.map((n,i)=>`<label>Staffel ${i+1}<input data-st="${i}" type="number" min="1" max="99" inputmode="numeric" value="${n}"></label>`).join('')}</div><div class="row"><button type="button" class="alt" data-sp="1">+ Staffel</button>${jG.length>1?'<button type="button" class="alt" data-sp="0">− Letzte</button>':''}</div>`}
function jO(){ // Felder passend zur Art zeigen
  const S=jA==='s',f=$('j8').value==='f',e={eh:$('j8').value};document.querySelectorAll('[data-ja]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ja===jA));$('ja').hidden=!!jE;$('js').hidden=!S;$('jp').hidden=$('j5l').hidden=S;$('j2').disabled=S;$('j9').disabled=!S||f;$('jst').hidden=!f;$('j9l').hidden=f;
  $('jai').hidden=!!jE;$('jai').textContent=S?'Eine Serie, ein Film, ein Buch oder Ausflüge: Jedes Häkchen füllt das Glas.':'Alle Punkte, die ihr sammelt, füllen das Glas. Ist es voll, gibt es eure Belohnung.';
  $('j1l').textContent=S?'Was habt ihr vor?':'Belohnung';$('j1').placeholder=S?'Zum Beispiel The Chosen':'Zum Beispiel Sauna-Wochenende';
  $('j3l').hidden=!$('j12').value;$('j3b').classList.toggle('ein',!$('j12').value);$('j3').disabled=!$('j12').value;
  $('j10l').hidden=!!jE;const v=$('j10').value,ks=jKs();$('j10l').hidden=!!jE||ks.length<2;$('j10').innerHTML='<option value="">Noch am Anfang</option>'+ks.map(q=>`<option value="${q}">Bis ${kyN(e,q)}</option>`).join('');$('j10').value=ks.includes(v)?v:'';
  const run=glas();$('jer').textContent=!S&&!jE&&run?`Für Punkte läuft schon ein Glas: ${run.x}. Das nächste geht, sobald es voll oder gelöscht ist.`:'';
}
function openJ(g){if(!me)return whoAreYou();jE=g;jA=g?.art||'s';jG=g?.eh==='f'?[...g.gr]:[8];$('jdh').textContent=g?'Glas bearbeiten':'Neues Glas';$('j1').value=g?.x||'';$('j2').value=g?.art==='p'?g.z:1000;$('j8').value=g?.eh||'f';$('j8').disabled=!!g;$('j9').value=g?.art==='s'&&g.eh!=='f'?g.z:10;$('j10').value='';$('j11').value=g?.p||0;$('j12').value=g?.bis?'1':'';$('j3').min=g?.bis&&g.bis<day(0)?g.bis:day(0);$('j3').value=g?.bis||day(60);$('j5').value=g?.k||'';$('j7').hidden=!g;
  const p=Math.round(M.filter(t=>t.f==='o').reduce((s,t)=>s+t.leaf.filter(l=>!l.done).reduce((q,l)=>q+worth(t,l),0),0));$('j4').textContent=p?`Zur Orientierung: Eure offenen Aufgaben der Grundordnung bringen zusammen etwa ${ganz(p)} Punkte.`:'';jSt();jO();$('jd').showModal()}
$('ja').onclick=e=>{const v=e.target.closest('button')?.dataset.ja;if(v){jA=v;jO()}};$('j12').onchange=$('j9').onchange=jO;$('j8').onchange=()=>{$('j9').value=$('j8').value==='v'?1:10;jO()};
$('jst').onchange=e=>{const i=e.target.dataset.st;if(i!=null){jG[i]=Math.min(99,Math.max(1,Math.round(+e.target.value)||1));e.target.value=jG[i];jO()}};
$('jst').onclick=e=>{const v=e.target.closest('[data-sp]')?.dataset.sp;if(!v)return;if(v==='1'){if(jG.length<30)jG.push(jG[jG.length-1])}else jG.pop();jSt();jO()};
$('j6').onclick=()=>$('jd').close();
$('jf').onsubmit=e=>{e.preventDefault();const x=$('j1').value.trim(),S=jA==='s',bis=$('j12').value?$('j3').value:null,err=t=>{$('jer').textContent=t};if(!x||!ready||ro)return;
  if($('j12').value&&!bis)return err('Bitte wähle einen Tag.');if(!S&&!jE&&glas())return jO();
  document.querySelectorAll('[data-st]').forEach(q=>jG[q.dataset.st]=Math.min(99,Math.max(1,Math.round(+q.value)||1)));
  const ks=jKs();if(S&&!ks.length)return err('Wie viele sind es insgesamt?');const z=Math.round(+$('j2').value);if(!S&&!(z>=10))return err('Mindestens 10 Punkte.');
  const v={text:x,bis,...(S?{gr:$('j8').value==='f'?[...jG]:[ks.length],pts:+$('j11').value}:{z,k:$('j5').value.trim()||null})},g=jE;$('jd').close();if(g)return save([[g.id,v]]);
  const bi=ks.indexOf($('j10').value),d={};for(let i=0;i<=bi;i++)d[ks[i]]=1;
  save([[uid(),{glas:true,art:jA,...v,...(S?{eh:$('j8').value,d,fa:GL.filter(g=>g.art==='s').length}:{}),c:Date.now()}]])};
$('j7').onclick=()=>{const g=jE;$('jd').close();if(V.v==='glas')goBack();save([[g.id,{hidden:true}]]);setTimeout(()=>offer('Glas gelöscht',[[g.id,{hidden:false}]]),60)};
// Signal: Erinnerung an den anderen, über den ganzen Bildschirm, bis sie erledigt ist.
const sWo=s=>s.r?` (${RN[s.r]})`:'';
const snooze=new Set();let snT;const told=new Set((()=>{try{return JSON.parse(ls.get('sigok')||'[]')}catch{return[]}})());
function dSig(){
  const n=names(),mine=me?SG.filter(s=>s.who===me&&!s.ok):[],d=$('alm');
  $('abar').hidden=!mine.length;if(mine.length)$('abar').firstElementChild.textContent=`Denk dran: ${mine.map(s=>s.x+sWo(s)).join(', ')}`;
  if(!mine.length){if(d.open)d.close()}
  else{
    set($('almc'),`<h2>${esc(n[me])}, denk dran!</h2>${mine.map(s=>`<div class="ai"><b>${esc(s.x)}</b><p>${s.r?esc(RN[s.r])+' · ':''}von ${esc(n[s.by]||'')}, ${dayK(s.c)===dayK(Date.now())?'':dt(s.c)+', '}${clock(s.c)} Uhr</p><button data-ok="${esc(s.id)}" ${!ready||ro?'disabled':''}>Erledigt</button></div>`).join('')}`);
    if(ready&&!d.open&&mine.some(s=>!snooze.has(s.id))&&!document.querySelector('dialog[open]'))d.showModal();
    if(ready&&!ro&&d.open&&document.visibilityState==='visible'){const u=mine.filter(s=>!s.seen);if(u.length)setTimeout(()=>{const v=u.filter(s=>!SG.find(x=>x.id===s.id)?.seen);if(v.length)save(v.map(s=>[s.id,{seen:Date.now()}]))},0)}
  }
  const o=other(me||'a');$('hsig').hidden=!me||ro;$('hsig').setAttribute('aria-label',`Signal an ${n[o]}`);
  const ok=SG.filter(s=>s.by===me&&s.ok&&!told.has(s.id));if(ok.length&&ready){ok.forEach(s=>told.add(s.id));ls.set('sigok',JSON.stringify([...told].slice(-60)));if(Date.now()-ok[0].ok<864e5)say(`${n[ok[0].who]} hat „${ok[0].x}“ erledigt.`)}
  const l=SG.filter(s=>s.by===me&&(!s.ok||Date.now()-s.ok<2*864e5));
  if($('sgd').open)set($('sgl'),l.length?`<strong>Deine Signale</strong>${l.map(s=>`<div class="h"><div>${esc(s.x)}<small>${s.r?esc(RN[s.r])+' · ':''}${s.ok?`erledigt um ${clock(s.ok)}`:s.gl?`macht ${esc(n[s.who])} gleich (${clock(s.gl)})`:s.seen?`gesehen um ${clock(s.seen)}`:'noch nicht gesehen'}</small></div>${s.ok?'':`<button type="button" class="x" data-x="${esc(s.id)}" aria-label="Signal zurücknehmen">×</button>`}</div>`).join('')}`:'');
}
$('alm').addEventListener('cancel',e=>e.preventDefault());
$('almc').onclick=e=>{const i=e.target.closest('[data-ok]')?.dataset.ok;if(!i)return;const x=SG.find(s=>s.id===i);save([[i,{ok:Date.now()}]]);if(x?.by&&x.by!==me)psSend(x.by,`${names()[me]} hat es erledigt`,x.x+sWo(x))};
$('almz').onclick=()=>{const q=SG.filter(s=>s.who===me&&!s.ok);SG.forEach(s=>snooze.add(s.id));$('alm').close();if(q.length&&!ro)save(q.map(s=>[s.id,{gl:Date.now()}]));clearTimeout(snT);snT=setTimeout(()=>{snooze.clear();draw()},6e5)};
$('abar').onclick=()=>{snooze.clear();draw()};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){snooze.clear();if(ready)draw()}});
$('hsig').onclick=()=>{const n=names(),o=other(me);$('sgh').textContent=`Signal an ${n[o]}`;$('sgi').textContent=`Erscheint bei ${n[o]} in Rot über den ganzen Bildschirm, bis es erledigt ist.`;$('sgxl').textContent=`Woran soll ${n[o]} denken?`;$('sgr').innerHTML='<option value="">Kein bestimmter Raum</option>'+R.map(r=>`<option value="${r.id}">${r.n}</option>`).join('');$('sgr').value=V.v==='room'?V.r:'';$('sgx').value='';$('sgp').textContent='';$('sgd').showModal();draw()};
$('sgq').onclick=e=>{const b=e.target.closest('button');if(b){$('sgx').value=b.textContent}};
$('sgf').onsubmit=e=>{e.preventDefault();const x=$('sgx').value.trim(),r=$('sgr').value;if(!x||!ready||ro)return;
  const o=other(me),nm=names()[o],id=uid(),S={x,r},an=relay()&&psOf(o).length>0;
  save([[id,{sig:true,text:x,room:r||null,who:o,by:me,c:Date.now(),seen:0,ok:0}]]);$('sgx').value='';$('sgx').blur();$('sgp').textContent='';
  if(!an)$('sgp').textContent=`Signal ist raus. ${nm} hat Mitteilungen noch nicht eingeschaltet und sieht es beim nächsten Öffnen der App.`;
  if(an)psSend(o,'Erinnerung',x+sWo(S),null,id).then(async ok=>{const w=ok&&await psPlan(o,id,x+sWo(S));$('sgp').textContent=!ok?`Die Mitteilung an ${nm} kam nicht durch. In der App steht die Erinnerung trotzdem.`:w?`Mitteilung an ${nm} ist raus. Sie kommt jede Stunde wieder, bis es erledigt ist, höchstens 4-mal.`:`Mitteilung an ${nm} ist raus. Die stündliche Wiederholung ließ sich nicht einrichten.`})};
$('sgl').onclick=e=>{const i=e.target.closest('[data-x]')?.dataset.x;if(!i)return;const x=SG.find(s=>s.id===i);if(x?.pl)PUSH.stop(relay(),x.pl).catch(()=>{});save([[i,{hidden:true}]])};
$('sgc').onclick=()=>$('sgd').close();
function dHaus(){
  $('pct').textContent=(M.length?pct(M):0)+' %';$('pct').nextElementSibling.textContent=M.length?'geschafft':'noch keine Aufgaben';
  document.querySelectorAll('#v-haus [data-r]').forEach(b=>{b.classList.toggle('sg',SG.some(s=>!s.ok&&s.r===b.dataset.r));const l=M.filter(t=>t.r===b.dataset.r),a=zae(l),d=a.filter(x=>x.done).length,p=pct(l);b.querySelector('i').style.height=(a.length?d/a.length*100:100)+'%';b.querySelector('b').textContent=p+' %';b.setAttribute('aria-label',`${RN[b.dataset.r]}, `+(a.length?`${d} von ${a.length} Schritten erledigt`:'nichts offen'))});
}
const eur=x=>x.toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const shop=u=>{const h=new URL(u).hostname.replace(/^www\./,'');return/^(amazon\.|amzn\.|a\.co$)/.test(h)||/\.amazon\./.test(h)?'Amazon':h.length>16?'Link':h};
const rowB=(b,inT)=>`<div class="task${b.done?' done':''}" data-b="${esc(b.id)}"><button class="ck" role="checkbox" aria-checked="${b.done}" aria-label="${esc(b.x)} gekauft" ${!ready||ro?'disabled':''}></button><button class="open"><span>${b.q>1?b.q+'× ':''}${esc(b.x)}</span><small>${[b.pr?eur(b.pr*b.q):b.done?'':'Preis fehlt',b.who==='0'?'':'kauft '+esc(wn(b.who)),b.t&&(!inT||b.s)?'für '+esc(b.s?M.find(t=>t.id===b.t)?.subs.find(s=>s.id===b.s)?.x||b.tx:b.tx):''].filter(Boolean).join(' · ')}</small></button>${b.done?'':`<a class="lk" href="${esc(b.u||'https://www.amazon.de/s?k='+encodeURIComponent(b.x))}" target="_blank" rel="noopener noreferrer">${b.u?esc(shop(b.u)):'Suchen'}</a>`}</div>`;
// „1.024,50 €“ oder „24.99“ → Zahl, leer → 0, Unsinn → NaN
const price=v=>{const p=String(v||'').replace(/[€\s]|EUR/gi,'');return p?+p.replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'):0};
const cost2=l=>l.reduce((a,b)=>a+b.pr*b.q,0);
// Kostenübersicht: offen, ohne Preis, schon gekauft
const costC=(l,h)=>{const o=l.filter(b=>!b.done),m=o.filter(b=>!b.pr).length,g=cost2(l.filter(b=>b.done));return o.length||g?`<div class="card kost"><p class="soft">${h}</p><b>${o.length&&!cost2(o)?'Noch offen':eur(cost2(o))}</b><p class="soft">${[`${o.length} ${o.length===1?'Sache':'Sachen'} offen`,m?`${m} noch ohne Preis`:'',g?`schon ausgegeben: ${eur(g)}`:''].filter(Boolean).join(' · ')}</p></div>`:''};
const sumB=l=>{const s=l.reduce((a,b)=>a+b.pr*b.q,0),o=l.filter(b=>!b.pr).length;return s?eur(s):''};
const gotB=l=>l.length?`<details class="card" style="margin-top:16px"><summary><strong>Gekauft (${l.length})</strong></summary><div class="list plain">${l.sort((a,b)=>b.at-a.at).map(b=>rowB(b)).join('')}</div></details>`:'';
const buyG=(h,l)=>`<div class="cat kq"><h2><span>${h}</span><span style="font-size:15px;font-family:var(--body);font-weight:400">${sumB(l)}</span></h2><div class="list">${l.map(b=>rowB(b)).join('')}</div></div>`;
function dRoom(){
  const all=M.filter(t=>t.r===V.r),is=m=>t=>(t.f==='o')===(m==='o'),l=all.filter(is(mode)),v=l.filter(t=>seen(t).length);
  $('rn').textContent=RN[V.r];
  const rb=B.filter(b=>b.r===V.r),bo=rb.filter(b=>!b.done),E=mode==='e';$('v-room').classList.toggle('shop',E);
  document.querySelectorAll('[data-mode]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.mode===mode);if(b.dataset.mode==='e'){b.querySelector('small').textContent=bo.length?bo.length+' offen':'leer';return}const c=all.filter(is(b.dataset.mode));const k=c.filter(dueR).length;b.querySelector('small').textContent=!c.length?'leer':b.dataset.mode==='r'?k?k+' fällig':'nichts fällig':pct(c)+' %'});
  if(E){set($('re'),costC(rb,'Voraussichtliche Kosten für diesen Raum')+(bo.length?buyG('Noch kaufen',bo)+gotB(rb.filter(b=>b.done)):'<p class="soft" style="padding:20px 4px">Für diesen Raum fehlt gerade nichts.</p>'+gotB(rb.filter(b=>b.done))));return}
  set($('rf'),chipsF());set($('rl'),lists(mode==='o'?groupsO():groupsR(),v,false,F?'Für diese Auswahl gibt es hier keine Aufgaben.':'Noch leer. Tippe oben rechts auf „Neue Aufgabe“.'));
  $('rf').hidden=!l.length;$('qa').hidden=ro;$('qb').disabled=!ready;
  const q=$('qk');if(q._m!==mode){q._m=mode;q.innerHTML=mode==='o'?G.map((g,i)=>`<option value="${i}">${g}</option>`).join(''):FO.slice(1).map(f=>`<option value="${f}">${FQ[f]}</option>`).join('');q.value=qk[mode]}
  opts($('qw'),$('qw').value||'0');$('qd').min=day(0);$('ql').textContent=mode==='o'?'Kategorie':'Wie oft?';ptO($('qp'),mode==='o'?'o':'r');$('qnl').hidden=mode!=='o';if(!$('qn')._h){$('qn')._h=1;$('qn').innerHTML=nxO;$('qwk').innerHTML=wkO}$('qwl').hidden=!MON[mode==='o'?$('qn').value:$('qk').value];$('rk').hidden=mode!=='r'||!l.length;if(!$('qz').value&&document.activeElement!==$('qz'))$('qz').value=MIN[$('qp').value];
  $('more').hidden=!l.length||ro;$('more').disabled=!ready;
}
// „von Nicole miterledigt“, wenn nicht der Zuständige den Teil gemacht hat
const hby=q=>q.by&&q.by!=='ab'&&q.by!==q.who?`von ${esc(names()[q.by])} miterledigt`:'';
function dTask(){
  const t=curT();if(!t)return;
  const goal=t.f==='g',I=t.f==='i'||!!t.tk;$('zt').hidden=goal;
  const p=pc(t.d,t.n),[a,b,late]=info(t,t.leaf),n=names(),dn=t.d===t.n,k=t.f==='o'?'k'+t.g:'k'+t.f;
  $('tn').textContent=t.x;$('ti').textContent=[RN[t.r],FQ[t.f]+(t.nx?', danach '+FQ[t.nx].toLowerCase():'')+(t.wk?t.wk===5?' in der letzten Woche':` in der ${t.wk}. Woche`:''),G[t.g],t.m+' Min.',num(t.p)+' Punkte'].join(' · ');
  $('ring').style.setProperty('--v',p);$('ring').textContent=p+' %';$('tb').style.width=p+'%';
  const S1=t.f!=='g'&&t.log.length===1&&t.log[0].parts;set($('tp'),`${S1?S1.map(q=>`${esc(n[q.who])}: ${q.done?hby(q)||'erledigt':'offen'}`).join(' · '):`${t.d} von ${t.n} erledigt`}${a?'<br>'+esc(a):''}${b?`<br><strong class="${late?'late':''}">${b}</strong>`:''}`);
  const L=$('tl');L.className='list '+k;L.hidden=!t.subs.length;
  const ot=me?theirs(t):[],oo=ot.filter(l=>!l.done),om=ot.filter(l=>l.done&&l.by===me),mo=t.leaf.some(l=>can(l)&&(l.who===me||l.who==='0')&&!l.done);
  $('thp').hidden=goal||ro||!oo.length&&!om.length;$('thp').disabled=!ready;$('thp').textContent=oo.length?mo?'Ich habe alles allein gemacht':`Auch ${gen(n[other(me)])} Teil habe ich gemacht`:`${gen(n[other(me)])} Teil wieder öffnen`;
  const mine=s=>s.parts?!!s.parts.find(q=>q.who===me)?.done:s.done;
  set(L,t.subs.map(s=>`<div class="sub${s.done?' done':''}" data-l="${esc(s.id)}"><button class="ck" role="checkbox" aria-checked="${mine(s)}" aria-label="${esc(s.x)}" ${!ready||ro?'disabled':''}></button><span class="tx">${esc(s.x)}<small>${s.parts?'Gemeinsam · '+s.parts.map(q=>`${esc(n[q.who])} ${q.done?hby(q)||'✓':'offen'}`).join(', '):s.who==='0'?'':esc(wn(s.who))}${!s.done&&B.some(b=>!b.done&&b.s===s.id)?`${s.who==='0'?'':' · '}<span class="late">wartet auf Einkauf</span>`:''}</small>${s.parts&&me&&!ro&&mine(s)&&!s.done?`<button class="hlp" ${ready?'':'disabled'}>Auch ${esc(gen(n[other(me)]))} Teil gemacht</button>`:''}</span><button class="who" ${!ready||ro?'disabled':''} aria-label="Zugeteilt: ${esc(wn(s.who))}. Tippen zum Ändern">${av(s.who)}</button></div>`).join(''));
  $('sa').hidden=ro;opts($('sw'),$('sw').value||'','<option value="">Wie Aufgabe</option>');$('sb').disabled=!ready;
  $('tall').disabled=!ready||ro;const my=t.leaf.filter(can),md=my.length>0&&my.every(l=>l.done),sh=t.leaf.some(l=>l.shared);$('tall').textContent=!my.length||!md?(sh?'Mein Teil ist erledigt':my.some(l=>l.done)?'Rest erledigt':'Erledigt'):t.f==='o'?(sh?'Meinen Teil wieder öffnen':'Wieder öffnen'):'Nochmal gemacht';
  if(goal){
    $('ti').textContent=`${t.w==='ab'?'Gemeinsames Ziel':'Persönliches Ziel von '+n[t.w]} · ${t.tk?'Ticker':`${t.n}-mal ${gEach(t.zf)}`} · ${t.p?`${t.p} Punkte${t.n>1||t.tk?' je Mal':''}`:'keine Punkte'}`;
    set($('tp'),`${t.d} von ${t.n} ${gNow(t)} geschafft`);$('tl').hidden=$('sa').hidden=true;
    $('tall').textContent=dn?'Ziel erreicht':`Einmal geschafft${t.p?`, +${t.p}`:''}`;$('tall').disabled=dn||!ready||ro;
  }
  $('rg').hidden=I;$('tall').style.marginBottom=I?'16px':'';$('tk').hidden=!I;
  if(I){$('tl').hidden=$('sa').hidden=true;$('tall').textContent=`Gemacht${t.p?`, +${num(t.p)}`:''}`;const c=(f,w)=>ticks(t,f).filter(e=>!w||e.w===w||e.w==='ab').length,w0=week(0)[0];
    set($('tk'),`<b>${c(+sod(Date.now()))}</b><p>heute</p>${goal?`<p class="soft" style="margin-top:8px">Diese Woche ${c(w0,t.w)}, insgesamt ${c(0,t.w)}</p>`:`<div class="two">${['a','b'].map(w=>`<div>${av(w)}<span>${esc(n[w])}<small>heute ${c(+sod(Date.now()),w)}, Woche ${c(w0,w)}, gesamt ${c(0,w)}</small></span></div>`).join('')}</div>`}<details style="margin-top:14px;text-align:left"><summary><strong>Symbol ändern</strong></summary><div class="icw">${Object.keys(TI).map(k=>`<button data-ic="${k}" aria-label="Symbol ${k}" aria-pressed="${tIc(t)===k}">${icS(k)}</button>`).join('')}</div></details>`)}
  set($('tw'),four(t.w));
  const due=t.date&&t.date<=day(0),c=cost(t);
  $('tpl').hidden=dn||ro||I;$('pt').textContent=!t.date?'Vornehmen':due?'Heute dran':'Vorgenommen';
  const rr=isR(t),bt=B.filter(b=>b.t===t.id),nd=needs(t);
  $('bc2').hidden=goal;if(!goal)set($('bt'),bt.length?`<div class="list plain">${bt.map(b=>rowB(b,true)).join('')}</div>`:'<p class="soft">Fehlt dir noch etwas? Es landet auf eurer Einkaufsliste.</p>');
  $('ptx').textContent=rr?(!t.date?'Wenn du magst, such dir einen Tag dafür aus. Bei Routine gibt es nie Minuspunkte.':due?'Für heute geplant. Verschieben kostet bei Routine nichts.':`Geplant für ${dl(t.date)}. Umplanen kostet nichts.`):!t.date?`Such dir einen Tag aus. Schaffst du es dann nicht, rutscht es von selbst auf den nächsten Tag und kostet jedes Mal ${minus(t)} ${minus(t)===1?'Punkt':'Punkte'}.`:due?`${wn(owner(t)||'0')}${t.sh?`, schon ${t.sh}-mal geschoben`:''}`+`. ${nd.length?'Solange noch etwas gekauft werden muss, kostet Schieben nichts.':c?`Schieben kostet ${num(-c)} ${c===-1?'Punkt':'Punkte'}.`:['a','b'].some(w=>paused(w)&&owner(t)===w)?'Schieben ist in der Pause gratis.':'Das nächste Schieben ist gratis.'}`:`Für ${dl(t.date)} (${wn(owner(t)||'0')}). Bis dahin kannst du frei umplanen.`;
  set($('pbs'),(due?[[day(1),'Auf morgen']]:[[day(0),'Heute'],[day(1),'Morgen']]).map(([d,x])=>`<button class="alt" data-d="${d}" aria-pressed="${t.date===d}">${x}</button>`).join('')+(t.date&&!due?'<button class="alt" data-d="">Entfernen</button>':''));
  $('pdt').min=day(due?1:0);if(document.activeElement!==$('pdt'))$('pdt').value=t.date&&!due?t.date:'';
  const ev=EV.filter(e=>e.k===t.id),o=often(ev)[0];
  $('na').hidden=ro||(t.f==='o'&&dn);$('na').disabled=!ready;
  if(I)set($('th'),ev.length?ev.slice(0,8).map(e=>`<div class="h">${av(e.w)}<div>${esc(wn(e.w))}${forW(e)?`<small>für ${esc(n[forW(e)])} miterledigt</small>`:''}</div><span class="soft">${dt(e.t)}, ${clock(e.t)}</span></div>`).join(''):'<p class="soft">Noch nicht eingetragen.</p>');else set($('th'),(o?`<p>${esc(n.a)}: <strong>${o.a.size}</strong> ${o.a.size===1?'Tag':'Tage'}, ${esc(n.b)}: <strong>${o.b.size}</strong> ${o.b.size===1?'Tag':'Tage'}</p>`+[...new Map(ev.map(e=>[dayK(e.t)+e.w,e])).values()].slice(0,5).map(e=>`<div class="h">${av(e.w)}<div>${esc(wn(e.w))}${ev.some(x=>x.w===e.w&&dayK(x.t)===dayK(e.t)&&forW(x))?`<small>auch für ${esc(n[other(e.w)])} miterledigt</small>`:''}</div><span class="soft">${dt(e.t)}</span></div>`).join(''):'<p class="soft">Noch nicht erledigt.</p>'));
}
// Ziele der Woche
const span=([a,b])=>`${dt(a)} bis ${dt(b-1)}`;
function dZiele(){
  const n=names(),w=zwho();$('zs').hidden=true;
  set($('zp'),['a','b','ab'].map(x=>`<button data-z="${x}" aria-pressed="${x===w}">${esc(n[x])}<small>${(k2=>k2+(k2===1?' Ziel':' Ziele'))(Z.filter(t=>t.w===x).length+(x==='ab'?GL.filter(g=>!g.voll).length:0))}</small></button>`).join(''));
  dRegal(w);
  const g=Z.filter(t=>t.w===w),gz=g.filter(t=>!t.tk),ok=gz.filter(t=>t.d>=t.n).length;
  set($('zl'),`<div class="cat k1"><h2><span>${w==='ab'?'Gemeinsame Ziele':'Persönliche Ziele'}</span><span>${gz.length?`${ok} von ${gz.length}`:''}</span></h2>${g.length?`<div class="list">${g.map(t=>rowG(t)).join('')}</div>`:`<p class="soft" style="padding:4px">${w==='ab'?'Noch keine gemeinsamen Ziele. Ein neues legst du oben rechts an. Die Punkte bekommt jeder zur Hälfte.':'Noch keine Ziele. Tippe oben rechts auf „Neues Ziel“, zum Beispiel für „Eine Seite lesen“ oder „Spazieren gehen“.'}</p>`}</div>`);
  set($('zg'),`${paused(w)?'<p><strong>Macht gerade Pause</strong></p>':''}`);$('zg').hidden=w==='ab'||!paused(w);
  $('zx').placeholder=w==='ab'?'Neues gemeinsames Ziel':'Neues persönliches Ziel';
  $('za').hidden=ro;$('zb').disabled=!ready;
}
$('zp').onclick=e=>{const z=e.target.closest('button')?.dataset.z;if(z){zw=z;draw()}};
const zO=[1,2,3,4,5,6,7].map(i=>`<option value="${i}">${i===7?'Täglich':i+'× / Woche'}</option>`).join(''),zpO=ZP.map(p=>`<option value="${p}">${p?p+' Punkte':'Keine Punkte'}</option>`).join('');
$('zn').innerHTML=zO;for(const i of['zq','gq'])$(i).innerHTML=zpO;$('zn').value=3;$('zq').value=20;
const goalOps=(x,w,z,p,o={})=>[[uid(),{goal:true,text:x,who:w,z:+z,pts:+p,c:Date.now(),...o}]];
$('za').onsubmit=e=>{e.preventDefault();const x=$('zx').value.trim();if(!x||!ready||ro)return;if(!me)return whoAreYou();$('zx').value='';$('zx').focus();save(goalOps(x,zwho(),$('zn').value,$('zq').value))};
let eg=null;
function editG(t){eg=t?.id||null;$('gh').textContent=t?'Ziel bearbeiten':'Neues Ziel';$('gx').value=t?.x||'';$('gw').innerHTML=W.map(w=>`<option value="${w}">${esc(names()[w])}</option>`).join('');$('gw').value=t?.w||zwho();$('gn').value=t?.n||3;$('gq').value=t?.p??20;$('gl').hidden=!t;
  const f=t?.zf||'w',x=f[0]==='x',n=x?parseInt(f.slice(1)):10,m=x&&f.endsWith('m'),k=x&&!m&&n%7===0;$('gfz').value=x?'x':f;$('gxn').value=k?n/7:n;$('gxu').value=m?'m':k?'w':'d';$('gxs').value=t?.zs||day(0);gO();$('gd').showModal()}
// Eingaben im Ziel-Fenster: [Zeitraum, Starttag]
const gVals=()=>{if($('gfz').value!=='x')return[$('gfz').value,''];const u=$('gxu').value,n=Math.min(u==='d'?365:u==='w'?52:36,Math.max(1,Math.round(+$('gxn').value)||1));return[`x${u==='w'?n*7:n}${u==='m'?'m':'d'}`,$('gxs').value||day(0)]};
const gCnt=()=>Math.min(99,Math.max(1,Math.round(+$('gn').value)||1));
function gO(){const[f,s]=gVals(),tk=f==='i';$('gnl').hidden=tk;$('gn2').classList.toggle('ein',tk);if(tk){$('gxb').hidden=true;$('gi').textContent='Tippe, sooft du es gemacht hast. Der Ticker bleibt stehen. Gratis-Schieben gibt es dafür nicht.';return}const p=gPer(f,s),fmt=x=>new Date(x).toLocaleDateString('de-DE',{day:'numeric',month:'long'});$('gxb').hidden=$('gfz').value!=='x';$('gi').textContent=`${gCnt()}-mal ${gEach(f)}. ${f==='d'?'Zählt jeden Tag neu.':`Der ${p[0]>Date.now()?'erste':'laufende'} Zeitraum geht vom ${fmt(p[0])} bis ${fmt(p[1]-1)}.`}${gBig(f)?'':' Bringt Punkte, aber kein Gratis-Schieben.'}`}
$('gf').oninput=gO;$('gfz').onchange=()=>{if(!eg){const i=$('gfz').value==='i',q=$('gq');if(i&&q.value==='20')q.value='5';else if(!i&&q.value==='5')q.value='20'}};
$('gf').onsubmit=e=>{e.preventDefault();const x=$('gx').value.trim();if(!x)return;$('gd').close();const[zf,zs]=gVals(),z=gCnt();save(eg?[[eg,{text:x,who:$('gw').value,z,zf,zs:zs||null,pts:+$('gq').value}]]:goalOps(x,$('gw').value,z,$('gq').value,{zf,zs:zs||null}))};
$('gc').onclick=()=>$('gd').close();
$('gl').onclick=()=>{const id=eg;$('gd').close();if(V.v==='task')goBack();save([[id,{hidden:true}]]);setTimeout(()=>offer('Ziel gelöscht',[[id,{hidden:false}]]),60)};
const four=w=>{const n=names();return['a','b','ab','0'].map(k=>`<button data-w="${k}" aria-pressed="${k===w}">${av(k)}<span>${k==='0'?'Niemand':esc(n[k])}</span></button>`).join('')};
function dHeute(){
  const rt=M.filter(t=>t.f!=='o'&&!t.rest),due=rt.filter(t=>seen(t).some(l=>!l.done));
  const op=every().filter(t=>t.date&&t.d<t.n&&seen(t).some(l=>!l.done)).sort((a,b)=>a.date<b.date?-1:1),now=op.filter(t=>t.date<=day(0));
  const E=hz==='e';$('v-heute').classList.toggle('shop',E);$('v-heute').classList.toggle('kal',hz==='k');$('hk').hidden=hz!=='k';if(hz==='k'){document.querySelectorAll('[data-hz]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hz===hz));return dKal()}
  if(E){document.querySelectorAll('[data-hz]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hz===hz));
    const o=B.filter(b=>!b.done),rs=R.filter(r=>o.some(b=>b.r===r.id));
    set($('he'),costC(B,'Voraussichtliche Kosten insgesamt')+(o.length?rs.map(r=>buyG(r.n,o.filter(b=>b.r===r.id))).join(''):'<p class="soft" style="padding:20px 4px">Eure Einkaufsliste ist leer.</p>')+gotB(B.filter(b=>b.done)));return}
  const D=hz==='d';if(D)F='';$('v-heute').classList.toggle('tag',D);$('hf').hidden=D||!rt.length&&!M.some(t=>t.f==='i')&&!every().some(t=>t.date||t.f==='g'||t.acc);
  document.querySelectorAll('[data-hz]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hz===hz));
  const wk=PV.filter(e=>e.t>=since('w')),n=names();
  set($('hs'),['a','b'].map(w=>`<span>${av(w)}<span>${esc(n[w])}</span><b>${num(share(wk,w))}</b></span>`).join(''));
  const sec=(x,l,push)=>l.length?`<div class="cat kd"><h2><span>${x}</span></h2><div class="list">${l.map(t=>rowT(t,true,push&&!!t.date&&t.date<=day(0))).join('')}</div></div>`:'';
  const acc=M.filter(t=>(accepted(t,'a')||accepted(t,'b'))&&seen(t).some(l=>!l.done&&accepted(t,l.who)));
  const rest=due.filter(t=>!op.includes(t)&&!acc.includes(t));set($('hf'),chipsF());
  const none=M.length?'Heute ist nichts fällig. Aufgaben ohne Datum findest du in den Räumen.':'Hier erscheinen Aufgaben, sobald sie ein Datum haben oder als Routine fällig sind.';
  const tk=D?[...M.filter(t=>t.f==='i'),...Z.filter(z=>z.tk&&(!me||z.w===me||z.w==='ab'))]:[];
  set($('hi'),!D?'':`<div class="tkh"><h2>Ticker</h2>${ro?'':'<button data-tkn>+ Neuer Ticker</button>'}</div>${tk.length?`<div class="tks">${tk.map(t=>{const h=ticks(t),by=t.f==='g'?[]:['a','b'].map(w=>[w,h.filter(e=>e.w===w).length]).filter(x=>x[1]),un=!!lastT(t);return`<div class="tkc" data-t="${esc(t.id)}"><button class="open" aria-label="${esc(t.x)} öffnen">${icS(tIc(t))}<span>${esc(t.x)}${by.length?`<small>${by.map(([w,c])=>`${esc(n[w])} ${c}×`).join(', ')}</small>`:t.f==='g'&&t.w==='ab'?'<small>Gemeinsam</small>':''}</span></button><button class="tm" ${un?'':'style="visibility:hidden"'} aria-label="${esc(t.x)}: letzten Tipp zurücknehmen" ${!ready||ro?'disabled':''}>−</button><b aria-label="heute ${h.length}-mal">${h.length||''}</b><button class="tp1" aria-label="${esc(t.x)} einmal eintragen" ${!ready||ro?'disabled':''}>+</button></div>`}).join('')}</div>`:`<p class="soft tke">Für alles, was ständig wiederkommt, wie Spülmaschine einräumen: antippen, Punkte kassieren, der Ticker bleibt stehen.</p>`}`);
  $('erb').hidden=!D||!EV.length;
  const my=hz==='d'?missedY():[];
  set($('hy'),my.length?`<details class="card" style="margin-top:20px"><summary><strong>Gestern nicht eingetragen (${my.length})</strong></summary><p class="soft" style="margin:6px 0">Doch gemacht? Dann trag es hier nach. Sonst entfällt es einfach, ohne Minuspunkte.</p>${my.map(({t,ls})=>`<div class="h"><div>${esc(t.x)}<small>${esc(RN[t.r])}${t.subs.length?`, ${ls.length} von ${t.n} Unterpunkten offen`:''}</small></div><button class="alt" data-y="${esc(t.id)}" ${!ready||ro?'disabled':''}>Gemacht</button></div>`).join('')}</details>`:'');
  if(D){ // Nur was heute wirklich dran ist: angenommen, fällig, täglich oder letzter Tag
    const tm=+pd(day(1)),mine=t=>hAll||!me||t.leaf.some(l=>!l.done&&(l.who===me||l.who==='0')),td=rest.filter(t=>t.f==='d'||t.pr[2]<=tm),all=[...acc,...now.filter(t=>!acc.includes(t)),...td.sort((a,b)=>FO.indexOf(a.f)-FO.indexOf(b.f)),...Z.filter(z=>z.zf==='d'&&z.d<z.n&&!now.includes(z))],l=all.filter(mine),
      end=week(0)[1],lw=[...rest.filter(t=>!td.includes(t)&&t.pr[2]<=end),...op.filter(t=>t.date>day(0)&&+pd(t.date)<end)].length,lt=rest.filter(t=>!td.includes(t)&&t.pr[2]>end).length,ox=all.length-l.length;
    set($('hp'),`<div class="tkh"><h2>Heute dran</h2>${l.length?`<span class="soft">${l.length} offen</span>`:''}</div>${l.length?`<div class="list kd">${l.map(t=>rowT(t,true,!!t.date&&t.date<=day(0))).join('')}</div>`:`<div class="card" style="margin-top:0"><p>${M.length?'Für heute ist nichts mehr offen.':'Noch keine Aufgaben angelegt.'}</p>${M.length?'<button class="alt wide" data-hsh>Zufällige Aufgabe ziehen</button>':''}</div>`}`);
    set($('hl'),`<div class="hlk">${ox||hAll?`<button data-hall>${hAll?'Nur meine Aufgaben zeigen':`Auch ${esc(gen(n[other(me)]))} Aufgaben zeigen (${ox})`}</button>`:''}${lw||lt?`<button data-hw2>${lw?`Diese Woche noch ${lw} offen`:`${lt} mit mehr Zeit`} ›</button>`:''}</div>`)}
  else{ // Woche nach Tagen: Datiertes und Routinen an ihrem nächsten Termin
    const end=week(0)[1],at=new Map(),put=(d,t)=>at.set(d,[...(at.get(d)||[]),t]);
    for(const t of[...now,...rest.filter(t=>t.f==='d')])put(day(0),t);
    for(const t of op)if(t.date>day(0)&&+pd(t.date)<end)put(t.date,t);
    const wr=rest.filter(t=>t.f!=='d').sort((a,b)=>FO.indexOf(a.f)-FO.indexOf(b.f)),wk1=wr.filter(t=>t.pr[2]<=end),wk2=wr.filter(t=>t.pr[2]>end);
    const ds=[...at.keys()].sort(),goals=Z.filter(t=>!t.tk&&seen(t).length&&t.d<t.n&&!op.includes(t)),late=op.filter(t=>+pd(t.date)>=end);
    set($('hp'),`<p class="soft" style="margin:4px 4px 0">${span(week(0))}</p>`+ds.map(d=>sec(d===day(0)?'Heute':d===day(1)?'Morgen':pd(d).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'}),at.get(d),d===day(0))).join('')+sec('Routine bis Wochenende',wk1)+sec('Routine mit mehr Zeit',wk2)+sec('Ziele',goals,true)+sec('Später',late,true));
    set($('hl'),ds.length||goals.length||late.length||wr.length?'':'<p class="soft" style="padding:20px 4px">Diese Woche ist noch nichts geplant. Gib einer Aufgabe ein Datum oder lege eine Routine an.</p>');
  }
}
// Kalender: alle Termine der Routine übers Jahr
let ko=0,ks='',kr='',kw='',koff=new Set(['d','w']);
function occs(t,A,B){ // Termine im Zeitraum mit Stand
  const now=Date.now(),out=[],c0=+sod(t.fc),ev=EV.filter(e=>e.k===t.id);let x=Math.max(A,c0);
  for(let i=0;i<900&&x<B;i++){const p=per4(t,x);
    if(p[2]&&p[2]>A&&p[2]>c0){const cur=p[0]<=now&&now<p[1],ok=cur?t.leaf.every(l=>l.done):p[1]<=now&&t.leaf.every(l=>ev.some(e=>e.t>=p[0]&&e.t<p[1]&&covers(e,l)));out.push({t,a:p[0],b:p[2],ok,mi:!ok&&p[3]<=now})}
    x=p[1]}
  return out;
}
const flexO=o=>MON[o.t.f]&&!o.t.wk; // nur auf den Monat festgelegt
function dKal(){
  const all=M.filter(t=>isR(t)&&t.f!=='i'),fs=FO.slice(1).filter(f=>all.some(t=>t.f===f)),n=names(),m0=addM(ymN(),ko),ms=[...Array(12)].map((_,i)=>addM(m0,i));
  if(!ms.includes(ks))ks=m0;sel($('kr'),[['','Alle Räume'],...R.filter(r=>all.some(t=>t.r===r.id)||r.id===kr).map(r=>[r.id,r.n])],kr);sel($('kw'),[['','Alle'],['a',n.a],['b',n.b],['0','Nicht zugeteilt']],kw);
  $('kt').textContent=`${pd(m0+'-01').toLocaleDateString('de-DE',{month:'short',year:'numeric'})} bis ${pd(ms[11]+'-01').toLocaleDateString('de-DE',{month:'short',year:'numeric'})}`;$('kp').disabled=ko<=-36;$('kx').disabled=ko>=36;
  const off=f=>koff.has(f)&&fs.some(x=>!koff.has(x));
  set($('kf'),fs.map(f=>`<button class="alt k${f}" data-f="${f}" aria-pressed="${!off(f)}"><i class="sq"></i>${FQ[f]}</button>`).join(''));
  const A=+pd(m0+'-01'),B=+pd(addM(m0,12)+'-01'),T=all.filter(t=>!off(t.f)&&(!kr||t.r===kr)&&(!kw||t.leaf.some(l=>l.who===kw))),by=new Map(ms.map(m=>[m,[]]));
  for(const t of T)for(const o of occs(t,A,B)){if(flexO(o)){for(let m=ymd(new Date(Math.max(o.a,A))).slice(0,7);+pd(m+'-01')<Math.min(o.b,B);m=addM(m,1))by.get(m)?.push(o)}else by.get(ymd(new Date(o.a)).slice(0,7))?.push(o)}
  const row=o=>flexO(o)?0:Math.min(5,Math.floor((new Date(o.a).getDate()-1)/7)+1),cr=Math.min(5,Math.floor((new Date().getDate()-1)/7)+1);
  set($('kg'),!all.length?'<p class="soft" style="grid-column:1/-1;padding:16px 4px">Noch keine Routine. Sobald eine Aufgabe regelmäßig wiederkommt, siehst du sie hier übers ganze Jahr.</p>':ms.map((m,i)=>{const l=by.get(m),d=pd(m+'-01');
    return`<button class="mo" data-m="${m}" aria-pressed="${m===ks}" aria-label="${mName(m)}: ${new Set(l.map(o=>o.t.id)).size} Aufgaben"><strong>${d.toLocaleDateString('de-DE',{month:'short'}).replace('.','')}${i===0||d.getMonth()===0?` <small>${d.getFullYear()}</small>`:''}</strong>${[0,1,2,3,4,5].map(w=>{const q=[...new Map(l.filter(o=>row(o)===w).map(o=>[o.t.id,o])).values()];return`<span class="wz${m===ymN()&&w===cr?' jetzt':''}${w?'':' flex'}">${q.slice(0,q.length>6?5:6).map(o=>`<i class="k${o.t.f}${o.ok?' ok':o.mi?' mi':''}"></i>`).join('')}${q.length>6?`<em>+${q.length-5}</em>`:''}</span>`}).join('')}</button>`}).join(''));
  const l=by.get(ks)||[],gr=new Map(),put=(k,h,o)=>{(gr.get(k)||gr.set(k,{h,l:new Map()}).get(k)).l.set(o.t.id,o)};
  for(const o of l){if(o.t.f==='d')put(1,'Jeden Tag',o);else if(o.t.f==='w')put(2,'Jede Woche',o);else if(flexO(o))put(3,'Im Lauf des Monats',o);else put(o.a,`${new Date(o.a).getMonth()===new Date(o.b-1).getMonth()?new Date(o.a).getDate()+'.':new Date(o.a).toLocaleDateString('de-DE',{day:'numeric',month:'long'})} bis ${new Date(o.b-1).toLocaleDateString('de-DE',{day:'numeric',month:'long'})}`,o)}
  $('kd').hidden=!all.length;set($('kd'),`<h2>${mName(ks)}</h2>${[...gr].sort((a,b)=>a[0]-b[0]).map(([k,g])=>`<p class="kh2">${g.h}</p>${[...g.l.values()].map(o=>`<button class="kit k${o.t.f}" data-t="${esc(o.t.id)}"><i class="sq"></i><span>${esc(o.t.x)}<small>${[RN[o.t.r],FQ[o.t.f],k>2&&o.ok?'erledigt':k>2&&o.mi?'ausgefallen':''].filter(Boolean).join(' · ')}</small></span>${av(o.t.w==='mix'?'ab':o.t.w)}</button>`).join('')}`).join('')||'<p class="soft" style="margin-top:8px">In diesem Monat steht nichts an.</p>'}`);
}
$('kg').onclick=e=>{const m=e.target.closest('[data-m]')?.dataset.m;if(m){ks=m;draw();$('kd').scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})}};
$('kf').onclick=e=>{const f=e.target.closest('[data-f]')?.dataset.f;if(f){koff.has(f)?koff.delete(f):koff.add(f);draw()}};
$('kd').onclick=e=>{const t=M.find(t=>t.id===e.target.closest('[data-t]')?.dataset.t);if(t)nav({v:'task',id:t.id,r:t.r,from:'heute'})};
$('kr').onchange=e=>{kr=e.target.value;draw()};$('kw').onchange=e=>{kw=e.target.value;draw()};
$('kp').onclick=()=>{ko-=12;ks='';draw()};$('kx').onclick=()=>{ko+=12;ks='';draw()};
$('rk').onclick=()=>{kr=V.r;kw='';ko=0;ks='';hz='k';nav({v:'heute'})};
// Mitteilungen aufs Handy. Die Adresse des Weiterleiters steht nur im privaten Haus (push_key.r), nie im öffentlichen Code
const relay=()=>{const r=st('push_key').r;return typeof r==='string'&&/^https:\/\/[a-z0-9.-]+\/$/.test(r)?r:''};
const psApp=()=>navigator.standalone||matchMedia('(display-mode:standalone)').matches,psOk=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
const psDev=ls.get('geraet')||(ls.set('geraet',uid()),ls.get('geraet'));let psSub=null,psT;
const psOf=w=>Object.entries(st('push_'+w).d||{}).filter(([,x])=>x?.e);
// Dieses Gerät gehört immer zur gerade gewählten Person
function psKeep(){if(!relay()||!psSub||!me||!ready||ro)return;const j=psSub.toJSON(),mine=st('push_'+me).d?.[psDev],ops=[];
  if(mine?.e!==j.endpoint)ops.push(['push_'+me,{d:{[psDev]:{e:j.endpoint,p:j.keys.p256dh,a:j.keys.auth}}}]);
  if(st('push_'+other(me)).d?.[psDev]?.e)ops.push(['push_'+other(me),{d:{[psDev]:null}}]);if(ops.length)save(ops)}
const psLoad=async()=>{if(!psOk())return;try{const g=await navigator.serviceWorker.ready;psSub=Notification.permission==='granted'?await g.pushManager.getSubscription():null;if(ready)draw()}catch{}};psLoad();
async function psOn(){
  if(!me)return whoAreYou();if(!ready||ro||!live.t)return say('Dafür brauchst du kurz Internet.');
  if(await Notification.requestPermission()!=='granted'){dPush();return}
  try{let v=st('push_key');if(!v.pub){v=await PUSH.keys();save([['push_key',v]])}
    const g=await navigator.serviceWorker.ready,old=await g.pushManager.getSubscription();if(old)await old.unsubscribe();
    psSub=await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:PUSH.un(v.pub)});psKeep();draw();
    const c=await psSend(me,'Mitteilungen sind an','So meldet sich euer Zuhause ab jetzt.',psDev);say(c?'Mitteilungen sind an. Gleich kommt eine zur Probe.':'Mitteilungen sind an, aber die Probe kam nicht durch. Versuch es gleich noch einmal.');
  }catch(e){say('Das hat nicht geklappt: '+(e?.message||'unbekannter Fehler'))}
}
async function psOff(){try{await psSub?.unsubscribe()}catch{}psSub=null;save([['push_'+me,{d:{[psDev]:null}}]]);draw()}
// Gibt zurück, ob mindestens ein Gerät erreicht wurde
// Stündliche Wiederholung, höchstens viermal; läuft bei Cloudflare weiter, auch wenn alle Apps zu sind
async function psPlan(w,id,b){
  const v=st('push_key'),pl=uid()+uid(),now=Date.now(),l=[];
  for(const[,sub]of psOf(w))for(let i=1;i<=4;i++)l.push({sub,um:now+i*36e5,msg:{t:i===4?'Letzte Erinnerung':'Noch offen',b,g:id,i}});
  if(!l.length||l.length>12)return false;
  try{if(await PUSH.plan(relay(),v,pl,l)!==200)return false}catch{return false}
  const s=SG.find(s=>s.id===id);if(!s||s.ok)PUSH.stop(relay(),pl).catch(()=>{});else save([[id,{pl}]]);return true;
}
// Erledigtes stoppt die Wiederholung; klappt das offline nicht, holt es das nächste Gerät nach
const stopping=new Set();
function psClean(){if(!relay()||!ready||ro)return;for(const s of SG)if(s.pl&&s.ok&&!s.cx&&!stopping.has(s.id)){stopping.add(s.id);if(Date.now()-s.c>5*36e5){setTimeout(()=>save([[s.id,{cx:true}]]),0);continue}
  PUSH.stop(relay(),s.pl).then(c=>{if(c===200)save([[s.id,{cx:true}]]);else stopping.delete(s.id)}).catch(()=>setTimeout(()=>stopping.delete(s.id),3e4))}}
async function psSend(w,t,b,only,g){
  const v=st('push_key');if(!relay()||!v.pub)return false;let ok=false;
  for(const[d,s]of psOf(w)){if(only&&d!==only)continue;try{const c=await PUSH.send(relay(),v,s,{t,b,g});if(c>=200&&c<300)ok=true;else if(c===404||c===410)save([['push_'+w,{d:{[d]:null}}]])}catch{}}
  return ok;
}
function dPush(){
  $('pc').hidden=!relay();if(!relay())return;const on=!!psSub,n=names(),o=me?other(me):'b',den=psOk()&&Notification.permission==='denied',B=$('pcb');
  $('pct2').textContent=!psOk()?psApp()?'Dieses iPhone kann hier keine Mitteilungen anzeigen. Dafür braucht es iOS 16.4 oder neuer.':'Mitteilungen gehen nur, wenn du die App über ihr Symbol auf dem Home-Bildschirm öffnest.':den?'Du hast Mitteilungen abgelehnt. Erlauben kannst du sie in den iPhone-Einstellungen unter Mitteilungen, Zuhause.':on?'Mitteilungen sind auf diesem Gerät an.':'Bekomm eine Mitteilung, sobald du an etwas erinnert wirst, auch wenn die App zu ist.';
  $('pco').textContent=me?`${n[o]}: ${psOf(o).length?'bekommt Mitteilungen':'hat sie noch nicht eingeschaltet'}.`:'';
  B.hidden=!psOk()||den||ro;B.disabled=!ready;B.className=on?'alt wide':'btn wide';B.textContent=on?'Ausschalten':'Mitteilungen einschalten';
}
$('pcb').onclick=()=>psSub?psOff():psOn();
// Shuffle: zufällige Aufgabe ziehen
let sf={z:'0',p:'0',r:'',f:''},sid=null,seenS=new Set(),smore=false;
try{sf={...sf,...JSON.parse(ls.get('shuffle')||'{}')}}catch{}
// Was ich hier selbst tun kann: mein Teil oder Unverteiltes, sofern kein Einkauf fehlt
const blocked=(t,l)=>B.some(b=>!b.done&&b.t===t.id&&(!b.s||b.s===(l.base||l.id)));
const doable=t=>t.rest&&!t.pr[3]?[]:t.leaf.filter(l=>!l.done&&(l.who===me||l.who==='0')&&!blocked(t,l));
const sMin=t=>doable(t).reduce((a,l)=>a+t.m*l.wt,0),sPts=t=>doable(t).reduce((a,l)=>a+worth(t,l),0);
const pool=()=>M.filter(t=>!accepted(t,me)&&doable(t).length&&(!sf.r||t.r===sf.r)&&(!sf.f||(sf.f==='o')===(t.f==='o'))&&(sf.z==='0'||sMin(t)<=+sf.z+.01)&&(sf.p==='0'||t.pts===+sf.p||sf.p==='5'&&t.pts<5));
function pick(){let l=pool();if(!l.length)return sid=null;let q=l.filter(t=>!seenS.has(t.id));if(!q.length){seenS=new Set(sid&&l.length>1?[sid]:[]);q=l.filter(t=>!seenS.has(t.id));if(l.length>1)say('Einmal durch, jetzt geht es von vorn los.')}return sid=q[Math.floor(Math.random()*q.length)].id}
const sInfo=t=>`<p class="soft">${esc(RN[t.r])} · ${t.f==='o'?'Grundordnung':'Routine, '+FQ[t.f].toLowerCase()}</p><div class="two sz"><div><b>${dur(sMin(t))}</b>ungefähr</div><div><b>+${num(sPts(t))}</b>Punkte</div></div>`;
function dShuffle(){
  if(!$('sr2')._h){$('sr2')._h=1;$('sr2').innerHTML='<option value="">Alle Räume</option>'+R.map(r=>`<option value="${r.id}">${r.n}</option>`).join('')}
  $('sz2').value=sf.z;$('sp2').value=sf.p;$('sr2').value=sf.r;$('sf2').value=sf.f;
  if(!me||!ready){set($('sc'),`<p class="soft" style="padding:20px 4px">${ready?'Wähle zuerst unter „Profile“, wer du bist.':'Einen Moment …'}</p>`);return}
  const on=M.filter(t=>accepted(t,me)&&doable(t).length),dis=ro?'disabled':'';
  const act=on.map(t=>{const mine=t.log.filter(l=>(l.parts?l.parts.find(q=>q.who===me):l).who===me);
    return`<div class="card k1 scard on" data-s="${esc(t.id)}"><p class="soft"><strong>Angenommen</strong></p><h2>${esc(t.x)}</h2>${sInfo(t)}${t.subs.length?`<div class="list plain">${mine.map(l=>{const q=l.parts?l.parts.find(q=>q.who===me):l;return`<div class="sub${q.done?' done':''}" data-l="${esc(q.id)}"><button class="ck" role="checkbox" aria-checked="${q.done}" aria-label="${esc(l.x)}" ${dis}></button><span class="tx">${esc(l.x)}</span></div>`}).join('')}</div>`:''}<button class="btn wide" data-a="fertig" ${dis}>Erledigt</button><div class="two" style="margin-top:10px"><button class="alt" data-a="edit" ${dis}>Bearbeiten</button><button class="alt" data-a="zurueck" ${dis}>Doch nicht</button></div></div>`}).join('');
  const l=pool();if(!l.some(t=>t.id===sid))pick();const t=l.find(t=>t.id===sid);let h='';
  if(on.length&&!smore)h=l.length?'<button class="alt wide" data-a="mehr">Noch eine Aufgabe ziehen</button>':'';
  else if(!t)h=`<p class="soft" style="padding:20px 4px">${M.some(t=>doable(t).length)?'Mit diesen Filtern passt gerade nichts. Wähle mehr Zeit oder einen anderen Raum.':'Für dich ist gerade nichts offen. Lege in den Räumen Aufgaben an, dann kannst du hier ziehen.'}</p>`;
  else{const o=doable(t),un=o.every(l=>l.who==='0');h=`<p class="soft" style="text-align:center;margin-bottom:8px">${l.length===1?'1 passende Aufgabe':`${l.length} passende Aufgaben`}</p><div class="card scard" id="swc" data-s="${esc(t.id)}"><h2>${esc(t.x)}</h2>${sInfo(t)}<p class="soft">${[un?'Noch niemandem zugeteilt':t.w==='ab'?'Dein Teil einer gemeinsamen Aufgabe':'Dir zugeteilt',t.date?`fällig ${esc(dl(t.date))}`:''].filter(Boolean).join(' · ')}</p>${t.subs.length?`<ul class="sl">${o.map(l=>`<li>${esc(l.x)}</li>`).join('')}</ul>`:''}<span class="st ja" aria-hidden="true">Annehmen</span><span class="st nein" aria-hidden="true">Ablehnen</span></div><div class="two"><button class="alt no" data-a="nein">Ablehnen</button><button class="btn" data-a="ja" ${dis}>Annehmen</button></div><p class="soft" style="text-align:center;margin-top:10px">Oder wische die Karte nach links oder rechts.</p>`}
  set($('sc'),act+h);
}
for(const[i,k]of[['sz2','z'],['sp2','p'],['sr2','r'],['sf2','f']])$(i).onchange=e=>{sf[k]=e.target.value;ls.set('shuffle',JSON.stringify(sf));seenS.clear();sid=null;smore=true;draw()};
$('shb').onclick=()=>{if(!me)return whoAreYou();sid=null;seenS.clear();smore=false;nav({v:'shuffle'})};
// Karte wegwischen: rechts annehmen, links ablehnen
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let drag=null,fly=false;
const place=(c,x)=>{c.style.transform=`translateX(${x}px) rotate(${x/22}deg)`;c.querySelector('.ja').style.opacity=Math.max(0,Math.min(1,x/90));c.querySelector('.nein').style.opacity=Math.max(0,Math.min(1,-x/90))};
function decide(yes){
  const c=$('swc'),t=M.find(t=>t.id===c?.dataset.s);if(!t||fly)return;if(yes&&(!ready||ro)){place(c,0);return}
  const act=()=>{fly=false;$('sc')._h=null;
    if(yes){const u=t.log.filter(l=>l.who==='0'&&!l.done).map(l=>l.id),all=u.length===t.log.length;sid=null;smore=false;
      save([...(all?give(t,me):u.map(i=>[i,{who:me,wb:me}])),[t.id,{acc:{[me]:{d:day(0),u:all?[t.id]:u}}}]]);say('Angenommen. Los geht’s!')}
    else{const one=pool().length===1;seenS.add(t.id);pick();draw();if(one)say('Das ist gerade die einzige passende Aufgabe.');if(!calm())$('swc')?.animate?.([{transform:'scale(.94)',opacity:.4},{transform:'none',opacity:1}],{duration:180,easing:'ease-out'})}};
  if(calm())return act();
  fly=true;c.style.transition='transform .22s ease-in,opacity .22s';place(c,yes?innerWidth:-innerWidth);c.style.opacity=0;setTimeout(act,230);
}
$('sc').addEventListener('pointerdown',e=>{const c=e.target.closest('#swc');if(!c||fly||e.button)return;drag={c,x:e.clientX,y:e.clientY,t:Date.now(),d:0,id:e.pointerId};c.style.transition='none'});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const d=e.clientX-drag.x;if(!drag.on){if(Math.abs(d)<8)return;if(Math.abs(e.clientY-drag.y)>Math.abs(d)){drag=null;return}drag.on=true;try{drag.c.setPointerCapture(e.pointerId)}catch{}}drag.d=d;place(drag.c,d)});
const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const{c,d,t}=drag,v=Math.abs(d)/(Date.now()-t+1);drag=null;if(!document.contains(c))return;
  if(e.type==='pointerup'&&(Math.abs(d)>100||Math.abs(d)>45&&v>.5))decide(d>0);else{c.style.transition='transform .2s';place(c,0)}};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
addEventListener('keydown',e=>{if(V.v==='shuffle'&&$('swc')&&!e.target.closest('select,input,dialog')&&(e.key==='ArrowRight'||e.key==='ArrowLeft'))decide(e.key==='ArrowRight')});
$('sc').onclick=e=>{
  const a=e.target.closest('[data-a]')?.dataset.a;
  if(a==='ja'||a==='nein')return decide(a==='ja');
  if(a==='mehr'){smore=true;return draw()}
  const t=M.find(t=>t.id===e.target.closest('[data-s]')?.dataset.s);if(!t||!ready||ro||e.target.closest('#swc'))return;
  if(a==='edit')return edit(t);
  if(a==='zurueck')return save([[t.id,{acc:{[me]:null}}],...(t.acc?.[me]?.u||[]).filter(i=>(i===t.id?t.who:t.log.find(l=>l.id===i)?.who)===me).map(i=>[i,{who:null}])]);
  if(a==='fertig')return toggle(doable(t).filter(l=>l.who===me).map(l=>({t,l})),true);
  if(e.target.closest('.ck')){const l=t.leaf.find(l=>l.id===e.target.closest('.sub').dataset.l);if(l)toggle([{t,l}],!l.done)}
};
// Auswertung
const dayK=t=>+sod(t);
function often(ev){
  const m=new Map();for(const e of ev){const o=m.get(e.k)||m.set(e.k,{k:e.k,x:every().find(t=>t.id===e.k)?.x??e.x,r:e.r,last:e,a:new Set(),b:new Set(),s:new Map()}).get(e.k);
    for(const w of['a','b'])if(e.w===w||e.w==='ab')o[w].add(dayK(e.t));
    if(e.s){const lk=String(e.l).split('~')[0],q=o.s.get(lk)||o.s.set(lk,{x:e.s,last:e,a:0,b:0,t:new Set()}).get(lk);for(const w of['a','b'])if(e.w===w||e.w==='ab')if(!q.t.has(e.t+w)){q.t.add(e.t+w);q[w]++}}}
  return[...m.values()].sort((x,y)=>y.a.size+y.b.size-x.a.size-x.b.size||y.last.t-x.last.t);
}
// Wie zuverlässig läuft eine Routine? Zählt abgeschlossene Zeiträume, der laufende nur, wenn er schon geschafft ist.
const pauseIn=(w,a,b)=>Object.values(st('names')['p'+w]||{}).some(x=>x?.v&&+pd(x.v)<b&&(!x.b||+pd(x.b)>=a));
const restful=(t,p)=>{const l=[...new Set(t.leaf.map(l=>l.who))];return l.every(w=>w==='a'||w==='b'?pauseIn(w,...p):w==='ab'?pauseIn('a',...p)&&pauseIn('b',...p):false)};
// Ziele: Zeitraum d, w, w2, m, q, h, y oder eigener, z. B. x10d (alle 10 Tage) und x2m (alle 2 Monate) ab einem Starttag
const zfOk=f=>/^(i|d|w|w2|m|q|h|y|x[1-9]\d{0,2}[dm])$/.test(f||'')?f:'w';
function gPer(f,start,t=Date.now()){
  f=zfOk(f);if(f==='i')return[0,Infinity];if(f[0]!=='x')return period(f,t);
  const n=parseInt(f.slice(1)),s=/^\d{4}-\d\d-\d\d$/.test(start||'')?pd(start):new Date(2026,0,1),x=+sod(t);
  if(f.endsWith('d')){const k=Math.floor(Math.round((x-s)/864e5)/n);return[plus(+s,k*n),plus(+s,(k+1)*n)]}
  const at=k=>{const y=new Date(s.getFullYear(),s.getMonth()+k*n,1),l=new Date(y.getFullYear(),y.getMonth()+1,0).getDate();y.setDate(Math.min(s.getDate(),l));return+y};
  let k=Math.floor(((new Date(x).getFullYear()-s.getFullYear())*12+new Date(x).getMonth()-s.getMonth())/n);if(at(k)>x)k--;return[at(k),at(k+1)];
}
const gEach=f=>({d:'pro Tag',w:'pro Woche',w2:'in 2 Wochen',m:'pro Monat',q:'pro Vierteljahr',h:'pro Halbjahr',y:'pro Jahr'})[f]||(n=>f.endsWith('m')?`in ${n===1?'einem Monat':n+' Monaten'}`:n%7?`in ${n===1?'einem Tag':n+' Tagen'}`:`in ${n===7?'einer Woche':n/7+' Wochen'}`)(parseInt(f.slice(1)));
const gNow=t=>({d:'heute',w:'diese Woche',m:'diesen Monat',q:'dieses Vierteljahr',h:'dieses Halbjahr',y:'dieses Jahr'})[t.zf]||`bis ${dt(t.gp[1]-1)}`;
// Gratis-Schieben gibt es erst ab Zielen über mindestens eine Woche
const gBig=f=>f!=='d'&&f!=='i'&&!(f[0]==='x'&&f.endsWith('d')&&parseInt(f.slice(1))<7);
const gLog=t=>t.zf==='w'?{z:t.z}:{z:t.z,zf:t.zf,...(t.zs?{zs:t.zs}:{})};
function periods(t){ // [{p:[von,bis], n: Anteil 0..1, run: läuft noch}]
  const ev=EV.filter(e=>e.k===t.id),now=Date.now(),out=[];const f0=per4(t,t.fc,1)[0],s0=t.ab?slot(t.ab,t.wk)[0]:0;let p=per4(t,Math.min(t.fc,ev.length?ev[ev.length-1].t:t.fc),1),first=true;
  for(let i=0;i<1500&&p[0]<=now;i++){
    const pe=ev.filter(e=>e.t>=p[0]&&e.t<p[1]),got=t.leaf.filter(l=>pe.some(e=>covers(e,l))).length,run=p[3]>now,n=t.fd>=p[0]&&t.fd<p[1]?1:Math.min(1,got/t.n);
    // der angebrochene erste Zeitraum zählt nur, wenn etwas geschafft wurde; Pausen und spätere Startdaten zählen nicht
    if(n>0||(!run&&!first&&p[0]>f0&&p[0]>=s0&&!restful(t,[p[0],p[2]])&&!(t.date&&p[1]<=+pd(t.date))))out.push({p:[p[0],p[2]],n,run});
    first=false;p=per4(t,p[1],1);
  }
  return out;
}
const hgroups=()=>{const m=new Map();for(const e of PV){const k=(e.art||'')+(e.fr||'')+(e.z?e.i:'')+e.t+'|'+e.k+'|'+e.w;(m.get(k)||m.set(k,[]).get(k)).push(e)}return[...m.values()]};
const since=k=>{const d=sod(Date.now());if(k==='w')return week(0)[0];if(k==='m')d.setDate(1);else if(k==='j')d.setMonth(0,1);else return 0;return+d};
const weekSum=o=>{const[a,b]=week(o),l=PV.filter(e=>e.t>=a&&e.t<b),x=Math.round(share(l,'a')*10)/10,y=Math.round(share(l,'b')*10)/10;return{o,r:[a,b],l,a:x,b:y,w:x>y?'a':y>x?'b':''}};
const oldest=()=>{const t=PV.length?PV[PV.length-1].t:Date.now();let o=0;while(week(o)[0]>t&&o<520)o++;return o};
const wins=()=>{if(WN)return WN;const o=oldest(),l=WN=[];for(let i=1;i<=o;i++){const w=weekSum(i);if(w.l.length)l.push(w)}return l};
function evalu(n,all,N){
  const[cut,end]=per==='w'?week(wo):[since(per),Infinity],ir=e=>e.t>=cut&&e.t<end,ev=EV.filter(ir),pv=PV.filter(ir);
  const S=JSON.stringify([n,per,wo,week(0),cred('a'),cred('b'),vetos('a'),vetos('b'),Z.map(z=>[z.id,z.x,z.n,z.w,z.zf,z.zs]),oall,hn,ro,ini(),+sod(Date.now()),PV.map(e=>[e.i,e.w,e.t,e.p]),all.map(l=>[l.who,l.done,l.t.m]),M.map(t=>[t.id,t.x,t.f,t.n,t.w,t.fc]),st('names').pa,st('names').pb,ev.length]);
  if(S===esig)return;esig=S;
  document.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===per));
  const pa=share(pv,'a'),pb=share(pv,'b'),df=Math.round((pa-pb)*10)/10;
  const fin=per==='w'&&wo>0;
  $('wn2').hidden=per!=='w';$('wr2').textContent=(wo===0?'Diese Woche':wo===1?'Letzte Woche':'Woche')+', '+span(week(wo));$('wp').disabled=wo>=oldest();$('wx').disabled=wo===0;
  $('pts').textContent=per==='w'?(fin||isLast()?'Wochenauswertung':'Zwischenstand'):'Punktestand';
  const zs=per==='w'?Z.filter(z=>z.c<end):[],zp=z=>z.tk?[cut,end]:gPer(z.zf,z.zs,Math.min(end-1,Date.now())),zc=z=>{const[a,b]=zp(z);return EV.filter(e=>e.k===z.id&&e.t>=a&&e.t<b).length};
  $('zr').innerHTML=zs.length?`<strong>Ziele</strong>`+zs.map(z=>{const c=zc(z),o=c>=z.n,fin=zp(z)[1]<=Date.now();return`<div class="h">${av(z.w)}<div>${esc(z.x)}<small>${z.tk?'Ticker, '+(wo?'in dieser Woche':'diese Woche'):`${c} von ${z.n} ${gEach(z.zf)}`}</small></div><strong>${z.tk?c+'×':o?'Geschafft':fin?'Nicht geschafft':'Offen'}</strong></div>`}).join(''):'';
  $('lead').textContent=!pv.length?'Noch keine Punkte in diesem Zeitraum.':fin?(df?`${df>0?n.a:n.b} hat mit ${num(Math.abs(df))} ${Math.abs(df)===1?'Punkt':'Punkten'} Vorsprung gewonnen und bekommt ein Veto.`:'Unentschieden!'):df?`${df>0?n.a:n.b} führt mit ${num(Math.abs(df))} ${Math.abs(df)===1?'Punkt':'Punkten'} Vorsprung.`:'Gleichstand!';
  {const sc=isFirst()&&!isLast()&&weekSum(1);$('hw').hidden=!sc||!sc.l.length;if(sc)$('hwt').textContent=`${sc.w?n[sc.w]+' hat gewonnen und bekommt ein Veto':'Es ging unentschieden aus'}. Endstand: ${n.a} ${num(sc.a)}, ${n.b} ${num(sc.b)} Punkte.`}
  $('gut').innerHTML=['a','b'].map(w=>`<div>${av(w)} <strong>${esc(n[w])}</strong><p style="margin-top:6px">${cred(w)}× Gratis-Schieben<br>${vetos(w)} ${vetos(w)===1?'Veto':'Vetos'}</p></div>`).join('');
  $('bigs').innerHTML=['a','b'].map(w=>{const l=ev.filter(e=>e.w===w||e.w==='ab'),mi=share(pv.filter(e=>e.art==='s'),w),da=share(pv.filter(e=>e.art==='d'),w),pl=share(ev,w),hc=new Set(l.filter(forW).map(e=>e.k+e.t)).size;return`<div class="big w${w}"><div class="row">${av(w)}${esc(n[w])}</div><b>${num(pl+mi+da)}</b>${num(pl)} verdient${da?`<br>${num(da)} als Dankeschön`:''}${mi?`<br>${num(mi)} fürs Verschieben`:''}<br>${l.length} Mal erledigt${hc?`<br>${hc} Mal für ${esc(n[other(w)])} miterledigt`:''}</div>`}).join('');
  const wi=wins();$('wk').hidden=!wi.length;
  if(wi.length){$('wt').textContent=`Gewonnene Wochen: ${n.a} ${wi.filter(x=>x.w==='a').length}, ${n.b} ${wi.filter(x=>x.w==='b').length}`;$('wl2').innerHTML=wi.slice(0,8).map(x=>{return`<div class="h">${x.w?av(x.w):'<span class="av n">=</span>'}<div>${span(x.r)}<small>${esc(n.a)} ${num(x.a)}, ${esc(n.b)} ${num(x.b)}</small></div></div>`}).join('')}
  const dd=[...Array(14)].map((_,i)=>{const d=sod(Date.now());d.setDate(d.getDate()-13+i);const l=EV.filter(e=>dayK(e.t)===+d);return{d,a:l.filter(e=>e.w==='a').length,b:l.filter(e=>e.w==='b').length,ab:l.filter(e=>e.w==='ab').length}}),mx=Math.max(1,...dd.map(x=>x.a+x.b+x.ab));
  $('days').hidden=!EV.length;$('days').innerHTML=dd.map(x=>`<div>${['a','b','ab'].map(w=>x[w]?`<i class="w${w}" style="height:${x[w]/mx*84}px"></i>`:'').join('')}<span>${x.d.getDate()}.</span></div>`).join('');
  const rs=M.filter(t=>isR(t)&&t.f!=='i').map(t=>{const l=periods(t).filter(x=>x.p[1]-1>=cut&&x.p[0]<end&&(x.run?x.n===1:x.p[1]<=end));return{t,k:l.length,y:l.filter(x=>x.n===1).length,h:l.filter(x=>x.n>0&&x.n<1).length}}).filter(x=>x.k).sort((a,b)=>a.y/a.k-b.y/b.k||b.k-a.k),rk=rs.reduce((a,x)=>a+x.k,0),ry=rs.reduce((a,x)=>a+x.y,0),rh=rs.reduce((a,x)=>a+x.h,0);
  $('rsum').textContent=rk?`${ry} von ${rk} geschafft (${pc(ry,rk)} %)${rh?`, ${rh} nur teilweise`:''}, ${rk-ry-rh} ausgefallen.`:'Hier siehst du, wie regelmäßig eure Routine klappt, sobald der erste Zeitraum vorbei ist.';
  $('rlist').innerHTML=rs.slice(0,oall?999:10).map(x=>`<div class="p k${x.t.f}">${av(x.t.w==='mix'?'ab':x.t.w)}<strong>${esc(x.t.x)}</strong><b>${x.y} von ${x.k}</b><div class="bar"><i style="width:${pc(x.y,x.k)}%"></i></div><small>${esc(RN[x.t.r])}, ${FQ[x.t.f].toLowerCase()}${x.h?`, ${x.h}-mal teilweise`:''}</small></div>`).join('');
  const of=often(ev),last=e=>`<small class="last">zuletzt ${dt(e.t)} von ${esc(wn(e.w))}</small>`;
  const op=new Set([...document.querySelectorAll('#often details[open]')].map(d=>d.dataset.k));
  $('often').innerHTML=of.length?`<div class="g"><strong>An wie vielen Tagen</strong>${av('a')}${av('b')}</div>`+(oall?of:of.slice(0,10)).map(o=>{const h=`<span><span class="${o.s.size?'nm':''}">${esc(o.x)}</span><small>${esc(RN[o.r]||'')}</small></span><b>${o.a.size}</b><b>${o.b.size}</b>${last(o.last)}`;return o.s.size?`<details data-k="${esc(o.k)}" ${op.has(o.k)?'open':''}><summary class="g">${h}</summary>${[...o.s.values()].map(q=>`<div class="g"><span>${esc(q.x)}</span><b>${q.a}</b><b>${q.b}</b>${last(q.last)}</div>`).join('')}</details>`:`<div class="g">${h}</div>`}).join(''):'<p>In diesem Zeitraum ist noch nichts abgehakt. Sobald ihr etwas erledigt, steht hier, wer es wie oft gemacht hat.</p>';
  $('omore').hidden=of.length<=10&&rs.length<=10;$('omore').textContent=oall?'Weniger anzeigen':'Alle anzeigen';
  const hg=hgroups();
  $('hist').innerHTML=hg.slice(0,hn).map((g,i)=>{const e=g[0];return`<div class="h" data-h="${i}"><button class="who" ${ro?'disabled':''} aria-label="Zählt für ${esc(wn(e.w))}. Tippen zum Ändern">${av(e.w)}</button><div class="${e.art?'':'edt'}">${esc(e.x)}${steps(g)>1?` (${steps(g)} Unterpunkte)`:e.s?' – '+esc(e.s):''}${e.art==='s'?' geschoben':e.art==='v'?': Veto eingelegt':''} <strong>${e.art==='v'?'':e.fr?'gratis':e.ps?'Pause':num(g.reduce((a,x)=>a+(+x.p||0),0)).replace(/^(?!−|0$)/,'+')}</strong><small>${g.some(forW)?`Für ${esc(n[other(e.w)])} miterledigt · `:''}${esc(RN[e.r]||'')}, ${dt(e.t)} um ${new Date(e.t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})}</small></div><button class="x" ${ro?'disabled':''} aria-label="Eintrag löschen">×</button></div>`}).join('')||'<p>Noch keine Einträge.</p>';
  $('hmore').hidden=hg.length<=hn;
  const pr=['a','b','0'].map(w=>{const l=all.filter(x=>x.who===w);return{w,l,d:l.filter(x=>x.done).length}});
  $('sum').textContent=N?`${N-pr[2].l.length} von ${N} Schritten sind zugeteilt.`:'Noch keine Aufgaben angelegt.';
  $('ppl').innerHTML=pr.map(p=>`<div class="p w${p.w}">${av(p.w)}<strong>${esc(n[p.w])}</strong><b>${pc(p.d,p.l.length)} %</b><div class="bar"><i style="width:${pc(p.d,p.l.length)}%"></i></div><small>${p.d} von ${p.l.length} Schritten erledigt, offen: ${dur(p.l.filter(x=>!x.done).reduce((a,x)=>a+x.t.m*x.wt,0))}</small></div>`).join('');
}
// Diagramme: wer hat wie viel wann für wen gemacht
let sv='u',gsel=null,gmore=false;
const G0={z:'w',p:'',f:'',a:'',r:'',t:'',v:'',b:'',y:'p',g:'zeit'};let gq={...G0};
try{const x=JSON.parse(ls.get('diagramm')||'{}');gq.y=x.y||'p';gq.g=x.g||'zeit'}catch{}
const kindOf=e=>{if(e.art==='d')return'd';if(e.z||e.r==='ich')return'g';if(e.o)return'o';const f=(M.find(t=>t.id===e.k)||st(e.k)).f;return!f||f==='o'?'o':'r'};
function gRange(){const d=sod(Date.now()),y=d.getFullYear(),m=d.getMonth(),D=(...a)=>+new Date(...a);
  switch(gq.z){case'w':return week(0);case'w1':return week(1);case'w4':return[week(3)[0],week(0)[1]];case'm':return[D(y,m,1),D(y,m+1,1)];case'm1':return[D(y,m-1,1),D(y,m,1)];case'j':return[D(y,0,1),D(y+1,0,1)];
    case'x':{const a=gq.v?+pd(gq.v):+d,b=gq.b?+pd(gq.b):+d,e=new Date(Math.max(a,b));e.setDate(e.getDate()+1);return[Math.min(a,b),+e]}
    default:{const o=PV.length?Math.min(PV[PV.length-1].t,+d):+d;return[+sod(o),D(y,m,d.getDate()+1)]}}}
// Zeitabschnitte: bis zwei Wochen Tage, bis ein Vierteljahr Wochen, sonst Monate oder Jahre
function gBins([a,b]){const n=Math.round((b-a)/864e5),out=[];let t=a;
  if(n<=14){while(t<b){const d=new Date(t),e=new Date(t);e.setDate(e.getDate()+1);out.push([t,+e,n<=7?d.toLocaleDateString('de-DE',{weekday:'short'}).replace('.',''):d.getDate()+'.',d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})]);t=+e}}
  else if(n<=95){while(t<b){const w=weekAt(t),e=Math.min(w[1],b);out.push([t,e,new Date(t).toLocaleDateString('de-DE',{day:'numeric',month:'numeric'}),span([t,e])]);t=e}}
  else{const yr=n>740;while(t<b){const d=new Date(t),e=Math.min(b,+(yr?new Date(d.getFullYear()+1,0,1):new Date(d.getFullYear(),d.getMonth()+1,1)));out.push([t,e,yr?String(d.getFullYear()):d.toLocaleDateString('de-DE',{month:'short'}).slice(0,3),yr?String(d.getFullYear()):d.toLocaleDateString('de-DE',{month:'long',year:'numeric'})]);t=e}}
  return out}
const GY={p:['Punkte','verdiente Punkte'],n:['Anzahl','erledigte Schritte'],m:['Zeit','geschätzte Zeit'],s:['Minuspunkte','Abzüge fürs Verschieben']};
const gVal=e=>{const h=e.w==='ab'?.5:1;return gq.y==='n'?1:gq.y==='m'?(+e.m||0)*h:gq.y==='s'?-(+e.p||0)*h:(+e.p||0)*h};
const gFmt=x=>gq.y==='m'?(x>=90?num(x/60)+' Std.':Math.round(x)+' Min.'):(gq.y==='s'&&x?'−':'')+num(x);
const sel=(e,o,v)=>{const h=o.map(([k,x])=>`<option value="${esc(k)}">${esc(x)}</option>`).join('');if(e._h!==h){e._h=h;e.innerHTML=h}if(e.value!==v)e.value=v};
function dGraph(){
  const n=names(),[a,b]=gRange(),neg=gq.y==='s';
  sel($('gz'),[['w','Diese Woche'],['w1','Letzte Woche'],['w4','4 Wochen'],['m','Dieser Monat'],['m1','Letzter Monat'],['j','Dieses Jahr'],['g','Gesamt'],['x','Eigener Zeitraum']],gq.z);
  sel($('gp'),[['','Wir beide'],['a',n.a],['b',n.b]],gq.p);sel($('gf2'),[['','Alles'],['e','Eigenes'],['a','Für '+n.a],['b','Für '+n.b]],gq.f);
  sel($('ga'),[['','Alles'],['o','Grundordnung'],['r','Routine'],['g','Ziele']],gq.a);sel($('gr'),[['','Alle'],...R.map(r=>[r.id,r.n])],gq.r);
  sel($('gy'),Object.entries(GY).map(([k,v])=>[k,v[0]]),gq.y);sel($('gg'),[['zeit','Zeitverlauf'],['raum','Räume'],['auf','Aufgaben'],['tag','Wochentage'],['wen','Für wen']],gq.g);
  $('gzr').hidden=gq.z!=='x';for(const[i,k]of[['gv','v'],['gb','b']]){$(i).max=day(0);if(document.activeElement!==$(i)&&$(i).value!==gq[k])$(i).value=gq[k]}
  const c=['f','a','r','t'].filter(k=>gq[k]).length;$('gms').textContent='Weitere Filter'+(c?` (${c} aktiv)`:'');$('gx2').hidden=!c&&!gq.p&&gq.z==='w';
  const tx=e=>every().find(t=>t.id===e.k)?.x??e.x,base=PV.filter(e=>(neg?e.art==='s'&&+e.p:!e.art||e.art==='d'&&gq.y==='p')&&e.t>=a&&e.t<b&&(!gq.r||e.r===gq.r)&&(!gq.a||kindOf(e)===gq.a)&&(!gq.p||e.w===gq.p||e.w==='ab')&&(!gq.f||(gq.f==='e'?!forW(e):forW(e)===gq.f)));
  const ts=[...new Map(base.map(e=>[e.k,tx(e)]))].sort((x,y)=>x[1].localeCompare(y[1],'de'));if(gq.t&&!ts.some(t=>t[0]===gq.t))ts.push([gq.t,every().find(t=>t.id===gq.t)?.x||'Aufgabe']);
  sel($('gt'),[['','Alle'],...ts],gq.t);
  const ev=base.filter(e=>!gq.t||e.k===gq.t),P=gq.p?[gq.p]:['a','b'],tm=gq.g==='zeit'||gq.g==='tag';
  // Gruppen: [Schlüssel, kurz, lang]
  let gs,key;
  if(gq.g==='zeit'){const bi=gBins([a,b]);gs=bi.map((x,i)=>[String(i),x[2],x[3]]);key=e=>String(bi.findIndex(x=>e.t>=x[0]&&e.t<x[1]))}
  else if(gq.g==='tag'){gs=[1,2,3,4,5,6,0].map(d=>[String(d),WT[d].slice(0,2),WT[d]]);key=e=>String(new Date(e.t).getDay())}
  else if(gq.g==='raum'){key=e=>e.r;gs=[...new Set(ev.map(key))].map(k=>[k,'',k==='ich'?'Ziele':RN[k]||'Anderes'])}
  else if(gq.g==='auf'){key=e=>e.k;gs=[...new Map(ev.map(e=>[e.k,tx(e)]))].map(([k,x])=>[k,'',x])}
  else{key=e=>forW(e)||'e';gs=[['e','','Eigenes'],['a','',`Für ${n.a} miterledigt`],['b','',`Für ${n.b} miterledigt`]].filter(g=>ev.some(e=>key(e)===g[0]))}
  const D=new Map(gs.map(g=>[g[0],{a:[0,0],b:[0,0]}])),tot={a:[0,0],b:[0,0]};
  for(const e of ev)for(const w of P)if(e.w===w||e.w==='ab'){const v=gVal(e),j=forW(e)?1:0,d=D.get(key(e));if(d)d[w][j]+=v;tot[w][j]+=v}
  const sm=x=>x[0]+x[1],ga=g=>P.reduce((q,w)=>q+sm(D.get(g[0])[w]),0);if(!tm&&gq.g!=='wen')gs.sort((x,y)=>ga(y)-ga(x)||x[2].localeCompare(y[2],'de'));
  if(gsel!=null&&!gs.some(g=>g[0]===gsel))gsel=null;
  const mx=Math.max(0,...gs.flatMap(g=>P.map(w=>sm(D.get(g[0])[w])))),un=gq.y==='m'?(mx>=120?60:5):1,q=Math.max(mx/un,1),e10=10**Math.floor(Math.log10(q)),top=tm?[1,1.2,1.6,2,3,4,5,6,8,10].map(k=>Math.round(k*e10*10)/10).find(k=>k>=q)*un:mx||1;
  const lab=(g)=>`${g[2]}: ${P.map(w=>`${n[w]} ${gFmt(sm(D.get(g[0])[w]))}`).join(', ')}`,seg=(x,h)=>[1,0].filter(j=>x[j]>0).map(j=>`<i class="${j?'hx':''}" style="${h}:${x[j]/top*100}%"></i>`);
  const help=tot.a[1]||tot.b[1];let H=`<div class="gs" ${P.length<2?'style="grid-template-columns:1fr"':''}>${P.map(w=>`<div class="c${w}"><span><i class="sq"></i>${esc(n[w])}</span><b>${gFmt(sm(tot[w]))}</b><small>${GY[gq.y][1]}${tot[w][1]?`,<br>davon ${gFmt(tot[w][1])} für ${esc(n[other(w)])}`:''}</small></div>`).join('')}</div>`;
  if(!ev.length)H+='<p class="soft" style="padding:16px 0 4px">Für diese Auswahl gibt es keine Einträge. Wähle einen längeren Zeitraum oder weniger Filter.</p>';
  else{
    if(tm){const dl2=gs.length<=7,step=Math.ceil(gs.length/8);
      H+=`<div class="pl">${[0,.5,1].map(k=>`<div class="gl" style="bottom:${k*100}%"><span>${top*k%1&&gq.y!=='m'?'':gFmt(top*k)}</span></div>`).join('')}${gs.map(g=>`<button data-g="${esc(g[0])}" aria-pressed="${gsel===g[0]}" aria-label="${esc(lab(g))}">${P.map(w=>{const x=D.get(g[0])[w];return`<span class="co c${w}">${dl2&&P.length===1&&sm(x)?`<em>${gFmt(sm(x))}</em>`:''}${seg(x,'height').join('')}</span>`}).join('')}</button>`).join('')}</div><div class="xl" aria-hidden="true">${gs.map((g,i)=>`<span>${i%step?'':esc(g[1])}</span>`).join('')}</div>`}
    else{const l=gmore?gs:gs.slice(0,8);H+=`<div style="margin-top:12px">${l.map(g=>`<button class="hb" data-g="${esc(g[0])}" aria-pressed="${gsel===g[0]}" aria-label="${esc(lab(g))}"><strong>${esc(g[2])}</strong>${P.map(w=>{const x=D.get(g[0])[w];return`<span class="hr c${w}"><div>${seg(x,'width').reverse().join('')}</div><em>${gFmt(sm(x))}</em></span>`}).join('')}</button>`).join('')}</div>${gs.length>8?`<button class="alt wide" data-more>${gmore?'Weniger anzeigen':`Alle ${gs.length} anzeigen`}</button>`:''}`}
    H+=`<div class="lg">${P.map(w=>`<span class="c${w}"><i class="sq"></i>${esc(n[w])}</span>`).join('')}${help?`<span class="c${tot.a[1]&&P.includes('a')?'a':'b'}"><i class="sq hx"></i>gestreift: für den anderen miterledigt</span>`:''}</div>`+(gq.y==='n'?'<p class="soft" style="margin-top:8px">Jeder Unterpunkt und jeder Teil einer gemeinsamen Aufgabe zählt einmal.</p>':'')}
  set($('gc2'),H);
  const S=gs.find(g=>g[0]===gsel),le=S?ev.filter(e=>key(e)===gsel):ev,m=new Map();for(const e of le){const k=(e.z?e.i:'')+e.t+'|'+e.k+'|'+e.w+(e.art||'')+forW(e);(m.get(k)||m.set(k,[]).get(k)).push(e)}
  const L=[...m.values()];$('gl2').hidden=!ev.length;
  set($('gl2'),`<h2>${S?esc(S[2]):'Alle Einträge'}</h2><p class="soft">${S?`${P.map(w=>`${esc(n[w])} ${gFmt(sm(D.get(gsel)[w]))}`).join(', ')}`:'Tippe oben auf einen Balken, um nur seine Einträge zu sehen.'}</p>${L.slice(0,hn).map(g=>{const e=g[0],f=forW(e);return`<div class="h">${av(e.w)}<div>${esc(tx(e))}${steps(g)>1?` (${steps(g)} Unterpunkte)`:e.s?' – '+esc(e.s):''}${neg?' geschoben':''} <strong>${num(g.reduce((q,x)=>q+(+x.p||0),0)).replace(/^(?!−|0$)/,'+')}</strong><small>${f?`Für ${esc(n[f])} miterledigt · `:''}${esc(RN[e.r]||'Ziel')}, ${dt(e.t)}</small></div></div>`}).join('')||'<p class="soft" style="margin-top:8px">Keine Einträge.</p>'}${S?'<button class="alt wide" data-all>Wieder alle Einträge</button>':''}${L.length>hn?'<button class="alt wide" data-next>Mehr anzeigen</button>':''}`);
}
$('sm').onclick=e=>{const x=e.target.closest('button')?.dataset.sm;if(x){sv=x;hn=12;draw()}};
for(const[i,k]of[['gz','z'],['gp','p'],['gf2','f'],['ga','a'],['gr','r'],['gt','t'],['gv','v'],['gb','b'],['gy','y'],['gg','g']])$(i).onchange=e=>{gq[k]=e.target.value;if(k==='z'&&gq.z==='x'&&!gq.v){const d=new Date();d.setDate(d.getDate()-6);gq.v=ymd(d);gq.b=day(0)}gsel=null;gmore=false;hn=12;ls.set('diagramm',JSON.stringify({y:gq.y,g:gq.g}));draw()};
$('gx2').onclick=()=>{gq={...G0,y:gq.y,g:gq.g};gsel=null;hn=12;draw()};
$('gc2').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.more!=null)gmore=!gmore;else{gsel=gsel===b.dataset.g?null:b.dataset.g;hn=12}draw()};
$('gl2').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.all!=null)gsel=null;else hn+=20;draw()};
$('per').onclick=e=>{const p=e.target.dataset.p;if(p!=null){per=p;wo=0;draw()}};
$('wp').onclick=()=>{wo++;draw()};$('wx').onclick=()=>{wo--;draw()};$('hwb').onclick=()=>{per='w';wo=1;draw()};
$('omore').onclick=()=>{oall=!oall;draw()};$('hmore').onclick=()=>{hn+=20;draw()};
const dropEv=g=>{const live=[],lg={};for(const e of g){const p=pairs([e.l])[0];if(p&&p.l.ev?.[1]===e.i)live.push(p);else(lg[e.k2]??={e:{}}).e[e.i]=null}if(live.length)uncheck(live);const o=Object.entries(lg);if(o.length)save(o)};
function delG(g){const keep=g.map(({i,k2,...v})=>[k2,{e:{[i]:v}}]),lv=pairs(g.map(x=>x.l)).filter(p=>g.some(x=>x.i===p.l.ev?.[1])).map(p=>[p.l.id,{done:true,at:p.l.at,by:p.l.by,ev:p.l.ev}]);dropEv(g);offer('Eintrag gelöscht',[...keep,...lv]);}
// Erledigte Aufgaben: Kreis antippen öffnet sie wieder, so wie sie vorher waren
let eN=30,eW=null,eR='';
const eList=()=>hgroups().filter(g=>!g[0].art&&(!eR||g[0].r===eR)&&(eW===''||g.some(e=>e.w===(eW??me)||e.w==='ab')));
function dErl(){
  const n=names(),l=eList(),A=[...every(),...GL];sel($('erw'),[['a',n.a],['b',n.b],['','Wir beide']],eW??me??'');sel($('err'),[['','Alle'],...R.map(r=>[r.id,r.n])],eR);
  let last='',H='';l.slice(0,eN).forEach((g,i)=>{const e=g[0],d=dayK(e.t),t=A.find(t=>t.id===e.k),f=forW(e),x=t?.x??e.x;
    if(d!==last){H+=`${last?'</div>':''}<p class="kh2">${d===dayK(Date.now())?'Heute':d===dayK(+pd(day(-1)))?'Gestern':new Date(e.t).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}</p><div class="list">`;last=d}
    H+=`<div class="task go done" data-g="${i}"><button class="ck" role="checkbox" aria-checked="true" aria-label="${esc(x)} wieder öffnen" ${!t||!ready||ro?'disabled':''}></button><button class="open"><span>${esc(x)}${steps(g)>1?` (${steps(g)} Unterpunkte)`:e.s?' – '+esc(e.s):''}</span><small>${[RN[e.r]||'Ziel',clock(e.t),(p=>p?'+'+num(p):'')(Math.round(g.reduce((a,e)=>a+(+e.p||0),0)*100)/100),eW===''?wn(e.w):'',f?'für '+n[f]+' miterledigt':'',t?'':'gelöscht'].filter(Boolean).map(esc).join(' · ')}</small></button></div>`});
  set($('el2'),l.length?H+'</div>'+(l.length>eN?'<button class="alt wide" id="emo">Mehr anzeigen</button>':''):'<p class="soft" style="padding:20px 4px">Hier ist noch nichts erledigt.</p>');
}
$('erw').onchange=e=>{eW=e.target.value;eN=30;draw()};$('err').onchange=e=>{eR=e.target.value;eN=30;draw()};
$('erb').onclick=()=>{eW=null;eR='';eN=30;nav({v:'erl'})};
$('el2').onclick=e=>{
  if(e.target.closest('#emo')){eN+=30;return draw()}
  const i=e.target.closest('[data-g]')?.dataset.g,b=e.target.closest('button');if(i==null||!b)return;const g=eList()[i],gl=GL.find(x=>x.id===g[0].k);if(gl)return b.matches('.ck')?tickG(gl,String(g[0].l).split('#')[1]):nav({v:'glas',id:gl.id});const t=every().find(t=>t.id===g[0].k);if(!t)return;
  if(b.matches('.ck')){if(ready&&!ro)reopen(g,t)}else nav({v:'task',id:t.id,r:t.r,from:'erl'});
};
function reopen(g,t){
  const s=st(t.id),snap=[t.id,Object.fromEntries(['nx','fd','wk','ab','date','sh','pv'].map(k=>[k,s[k]??null]))],keep=g.map(({i,k2,...v})=>[k2,{e:{[i]:v}}]),
    lv=pairs(g.map(x=>x.l)).filter(p=>g.some(x=>x.i===p.l.ev?.[1])).map(p=>[p.l.id,{done:true,at:p.l.at,by:p.l.by,ev:p.l.ev}]);
  dropEv(g);const now=every().find(q=>q.id===t.id),open=t.f!=='g'&&t.f!=='i'&&lv.length&&now&&now.leaf.some(l=>!l.done);
  offer(open?`„${t.x}“ ist wieder offen`:'Eintrag zurückgenommen',[...keep,...(t.f==='g'?[]:[snap]),...lv]);
}
$('hist').onclick=e=>{
  const b=e.target.closest('button'),i=e.target.closest('.h')?.dataset.h;if(i==null||!ready||ro)return;const g=hgroups()[i];if(!b){if(e.target.closest('.edt'))openLate(null,g);return}
  if(b.matches('.x'))return delG(g);
  if(g[0].art==='v'||g[0].art==='d')return;const w=g.some(x=>String(x.l).includes('~'))&&g[0].w!=='ab'?other(g[0].w):nextW(g[0].w)==='0'?'a':nextW(g[0].w),ops=[];for(const x of g){ops.push([x.k2,{e:{[x.i]:{w}}}]);if(pairs([x.l])[0]?.l.ev?.[1]===x.i)ops.push([x.l,{by:w}])}save(ops);
};


for(const i of['rf','hf'])$(i).onclick=e=>{const f=e.target.closest('button')?.dataset.f;if(f!=null){F=f;draw()}};
$('mode').onclick=e=>{const m=e.target.closest('button')?.dataset.mode;if(m){mode=m;draw()}};
for(const i of['rl','hl','hi','hp','zl'])$(i).onclick=e=>{const b=e.target.closest('button'),t=every().find(t=>t.id===e.target.closest('.task,.tkc')?.dataset.t);if(!t)return;
  if(b?.matches('.tm'))untick(t);else if(b?.matches('.tp1'))t.tk?hitGoal(t):tick(t);else if(b?.matches('.push'))plan(t,day(1));else if(t.f==='g'&&b?.matches('.ck'))hitGoal(t);else if(b?.matches('.ck')){if(!me)return whoAreYou();const v=seen(t).filter(can);if(!v.length)return say(`Das ist der Teil von ${names()[other(me)]}.`);toggle(v.map(l=>({t,l})),!v.every(l=>l.done))}else nav({v:'task',id:t.id,r:t.r,from:V.v==='heute'||V.v==='ziele'?V.v:undefined})};
// Schnell erfassen: mehrere Aufgaben oder Unterpunkte nacheinander, das Feld bleibt aktiv
// Übliche Dauer je Aufwand, solange nichts Eigenes eingetragen ist
const MIN={2:2,5:5,10:15,20:30,40:60},mins=v=>Math.min(480,Math.max(1,Math.round(+v)||5)),nxO='<option value="">Bleibt erledigt</option>'+FO.slice(1).map(f=>`<option value="${f}">${FQ[f]}</option>`).join('');let qzOwn=false;
$('qz').oninput=()=>{qzOwn=$('qz').value!==''};$('qp').onchange=()=>{if(!qzOwn)$('qz').value=MIN[$('qp').value]};
const qk={o:'0',r:'w'},ptO=(e,f,v)=>{const h=PT.map(([v,x])=>`<option value="${v}">${x}, ${num(plusO(v,f))} P.</option>`).join('');if(e._h!==h){e._h=h;const k=v??e.value;e.innerHTML=h;e.value=k||10}else if(v!=null)e.value=v};
$('qk').onchange=e=>{qk[mode]=e.target.value;draw()};$('qn').onchange=()=>draw();
$('qa').onsubmit=e=>{e.preventDefault();const x=$('qx').value.trim(),d=$('qd').value;if(!x||!ready||ro)return;if(!me)return whoAreYou();if(d&&d<day(0))return say('Die Fälligkeit liegt in der Vergangenheit.');$('qx').value=$('qd').value='';$('qx').focus();const ops=newOps({x,g:mode==='o'?+qk.o:2,f:mode==='o'?'o':qk.r,m:mins($('qz').value||MIN[$('qp').value]),nx:mode==='o'?$('qn').value:'',wk:$('qwl').hidden?0:+$('qwk').value,p:+$('qp').value,r:V.r,who:$('qw').value||'0',date:d||null,subs:[]});qzOwn=false;$('qz').value=MIN[$('qp').value];save(ops)};
$('sa').onsubmit=e=>{e.preventDefault();const x=$('sx').value.trim(),t=curT();if(!x||!t||!ready||ro)return;$('sx').value='';$('sx').focus();const w=$('sw').value;save([[uid(),{p:t.id,text:x,done:false,at:0,who:w===''?null:w,wb:me}]])};
$('tk').onclick=e=>{const k=e.target.closest('[data-ic]')?.dataset.ic,t=curT();if(k&&t&&ready&&!ro)save([[t.id,{ic:k}]])};
const curT=()=>every().find(t=>t.id===V.id);
$('thp').onclick=()=>{const t=curT(),o=theirs(t),q=o.filter(l=>!l.done);if(q.length)helpDo(t,t.leaf.filter(l=>!l.done&&(l.shared||l.who===me||l.who==='0')));else uncheck(o.filter(l=>l.by===me).map(l=>({t,l})))};
$('tl').onclick=e=>{const b=e.target.closest('.hlp,.ck,.who,.tx'),t=curT(),s=t?.subs.find(s=>s.id===e.target.closest('.sub')?.dataset.l);if(!s||!b||!ready||ro)return;if(b.matches('.hlp'))helpDo(t,s.parts.filter(q=>!q.done));else if(b.matches('.who'))assign(t,s,nextW(s.who));else{if(!me)return whoAreYou();const l=s.parts?s.parts.find(q=>q.who===me):s;toggle([{t,l}],!l.done)}};
$('tall').onclick=()=>{const t=curT();if(t.f==='g')return hitGoal(t);if(t.f==='i')return tick(t);if(!me)return whoAreYou();const a=t.leaf.filter(can).map(l=>({t,l}));if(!a.every(p=>p.l.done))toggle(a,true);else if(t.f==='o')toggle(a,false);else{const ids=check(a);offer(`+${num(a.reduce((q,p)=>q+worth(t,p.l),0))} Punkte`,()=>uncheck(pairs(ids)))}};
$('tw').onclick=e=>{const w=e.target.closest('button')?.dataset.w,t=curT();if(w&&ready&&w!==t.w)assign(t,null,w)};
$('nf').onsubmit=e=>{e.preventDefault();saveLate()};$('nc').onclick=()=>$('ndg').close();
$('ndel').onclick=()=>{const g=PV.filter(e=>nt.g.includes(e.i));$('ndg').close();delG(g)};
$('na').onclick=()=>openLate(curT());
$('hy').onclick=e=>{const i=e.target.closest('[data-y]')?.dataset.y,x=missedY().find(x=>x.t.id===i);if(!x||!ready||ro)return;if(!me)return whoAreYou();const o=x.ls[0].who;late(x.t,x.ls,day(-1),W.includes(o)&&x.ls.every(l=>l.who===o)?o:me)};
// Einkauf
document.querySelectorAll('.buyf').forEach(f=>{
  const sel=f.elements.r;if(sel)sel.innerHTML=R.map(r=>`<option value="${r.id}">${r.n}</option>`).join('');
  f.onsubmit=e=>{e.preventDefault();if(!ready||ro)return;const X=f.elements.x,U=f.elements.u,raw=X.value.trim(),u=link(U.value)||link(raw);
    const P=f.elements.p,pr=price(P.value);if(U.value.trim()&&!link(U.value))return say('Das ist kein gültiger Link.');if(!(pr>=0))return say('Der Preis ist keine Zahl.');
    const x=(raw.replace(/https?:\/\/\S+/gi,'').trim()||(u?'Artikel von '+shop(u):'')).slice(0,140);if(!x)return;
    const t=V.v==='task'?curT():null;X.value=U.value=P.value='';X.focus();
    save([[uid(),{buy:true,text:x,url:u||null,pr,room:t?t.r:V.v==='room'?V.r:sel.value,t:t?.id||null,s:null,done:false,at:0,q:1,who:null}]])};
});
const bClick=e=>{const id=e.target.closest('[data-b]')?.dataset.b,b=B.find(b=>b.id===id);if(!b||e.target.closest('a')||!ready||ro)return;
  if(e.target.closest('.ck')){const on=!b.done;save([[b.id,{done:on,at:on?Date.now():0,by:me}]]);const t=M.find(t=>t.id===b.t);offer(on?(t&&t.d<t.n&&!needs(t).length?`Alles da: „${t.x}“ kann losgehen`:'Gekauft'):'Wieder auf der Liste',[[b.id,{done:b.done,at:b.at}]])}
  else openB(b)};
for(const i of['re','he','bt'])$(i).addEventListener('click',bClick);
let be=null;$('btn2').onclick=()=>{if(ready&&!ro)openB(null,curT())};
const subO=(tid,v)=>{const t=M.find(t=>t.id===tid);$('bsl').hidden=!t?.subs.length;$('bs').innerHTML='<option value="">Ganze Aufgabe</option>'+(t?.subs||[]).map(s=>`<option value="${esc(s.id)}">${esc(s.x)}</option>`).join('');$('bs').value=v||''};
function openB(b,t0){
  be=b?.id||null;const rm=b?.r||t0?.r||(V.v==='room'?V.r:'ku');$('byh').textContent=b?'Einkauf bearbeiten':'Neuer Einkauf';$('bx').value=b?.x||'';$('bu').value=b?.u||'';$('bp').value=b?.pr?String(b.pr).replace('.',','):'';$('bqn').value=b?.q||1;
  $('br').innerHTML=R.map(r=>`<option value="${r.id}">${r.n}</option>`).join('');$('br').value=rm;taskO(rm,b?.t||t0?.id);subO(b?.t||t0?.id,b?.s);opts($('bwh'),b?.who||'0');$('byd').hidden=!b;$('bye').textContent='';$('byg').showModal();
}
const taskO=(rm,v)=>{$('btk').innerHTML='<option value="">Keine Aufgabe</option>'+M.filter(t=>t.r===rm&&(t.d<t.n||t.id===v)).map(t=>`<option value="${esc(t.id)}">${esc(t.x)}</option>`).join('');$('btk').value=v||''};
$('br').onchange=()=>{taskO($('br').value,'');subO('','')};$('btk').onchange=()=>subO($('btk').value,'');
$('byf').onsubmit=e=>{e.preventDefault();const x=$('bx').value.trim(),u=link($('bu').value),pr=price($('bp').value);if(!x)return;
  if($('bu').value.trim()&&!u)return void($('bye').textContent='Das ist kein gültiger Link.');if(!(pr>=0))return void($('bye').textContent='Der Preis ist keine Zahl.');
  $('byg').close();save([[be||uid(),{text:x,url:u||null,pr,q:Math.min(99,Math.max(1,Math.round(+$('bqn').value)||1)),room:$('br').value,t:$('btk').value||null,s:$('bs').value||null,who:$('bwh').value==='0'?null:$('bwh').value,...(be?{}:{buy:true,done:false,at:0})}]])};
$('byc').onclick=()=>$('byg').close();$('byd').onclick=()=>{const id=be;$('byg').close();save([[id,{hidden:true}]]);offer('Einkauf gelöscht',[[id,{hidden:false}]])};
$('v1').onclick=()=>doVeto(other(me));$('v2').onclick=()=>doVeto('ab');$('v3').onclick=()=>$('vd').close();
$('pbs').onclick=e=>{const d=e.target.dataset.d,t=curT();if(d==null||!ready)return;if(d)plan(t,d);else{save([[t.id,{date:null,sh:0}]]);offer('Termin entfernt',[[t.id,{date:t.date,sh:t.sh}]])}};
$('pdt').onchange=e=>{const d=e.target.value;e.target.blur();if(d&&ready)plan(curT(),d)};
$('more').onclick=()=>{$('bi').textContent=`${RN[V.r]}, ${mode==='o'?'Grundordnung':'Routine'}: alle Aufgaben samt Unterpunkten`;$('bw').innerHTML=four('');$('bd').showModal()};
$('bc').onclick=()=>$('bd').close();
$('bw').onclick=e=>{const w=e.target.closest('button')?.dataset.w;if(!w)return;const t=M.filter(t=>t.r===V.r&&(t.f==='o')===(mode==='o')&&(w===me||!t.leaf.some(locked))),b=t.flatMap(back);if(!me){$('bd').close();return whoAreYou()}$('bd').close();save(t.flatMap(x=>give(x,w)));offer(`Zugeteilt: ${names()[w]}`,b)};
let hAll=false;
$('hl').addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.hall!=null){hAll=!hAll;draw()}else if(b?.dataset.hw2!=null){hz='w';draw();scrollTo(0,0)}});
$('hp').addEventListener('click',e=>{if(e.target.closest('[data-hsh]'))$('shb').click()});
$('hi').addEventListener('click',e=>{if(!e.target.closest('[data-tkn]'))return;if(!me)return whoAreYou();$('tkx').value='';$('tkr').innerHTML=R.map(r=>`<option value="${r.id}">${r.n}</option>`).join('');$('tkr').value='ku';$('tkp').innerHTML=PT.slice(0,3).map(([v,x])=>`<option value="${v}">${v} Punkte, ${x.toLowerCase()}</option>`).join('');$('tkp').value=2;$('tkd').showModal()});
$('tkq').onclick=e=>{const b=e.target.closest('button');if(b)$('tkx').value=b.textContent};
$('tkc').onclick=()=>$('tkd').close();
$('tkf').onsubmit=e=>{e.preventDefault();const x=$('tkx').value.trim(),p=+$('tkp').value;if(!x||!ready||ro)return;$('tkd').close();save(newOps({x,date:null,g:2,f:'i',nx:'',wk:0,m:MIN[p],p,r:$('tkr').value,who:'0',subs:[]}));say(`„${x}“ ist jetzt ein Ticker.`)};
$('hm').onclick=e=>{const h=e.target.closest('button')?.dataset.hz;if(h){hz=h;draw()}};
const isE=()=>V.v==='room'&&mode==='e'||V.v==='heute'&&hz==='e';
$('act').onclick=()=>{if(V.v==='glas'){const g=curG();return g&&openJ(g)}if(isE())return openB(null);const t=V.v==='task'?curT():null;V.v==='ziele'||t?.f==='g'?editG(t):edit(t)};

// Profile
function prof(force){
  const h=['a','b'].map(k=>`<div class="card prof w${k}"><div class="row">${av(k)}<strong>${k===me?'Das bist du':'Profil '+(k==='a'?1:2)}</strong></div><label>Name<input id="pn-${k}" maxlength="20" autocomplete="off" placeholder="${k==='a'?'Dein Name':'Name deines Freundes'}"></label><div><strong>Farbe</strong><div class="sw">${COL.map((c,i)=>`<button type="button" data-c="${k}${i}" aria-label="Farbe ${i+1}" aria-pressed="${color(k)===c}" style="background:${c}"></button>`).join('')}</div></div><div><strong>Stil</strong><div class="two" style="margin-top:6px">${[['modern','Modern'],['elegant','Elegant']].map(([s,x])=>`<button type="button" class="alt" data-s="${k}${s}" aria-pressed="${styleOf(k)===s}">${x}</button>`).join('')}</div></div>${k===me?'':`<button type="button" class="btn" data-me="${k}">Das bin ich</button>`}</div>`).join('');
  // Beim Zeichnen nur Zustände auffrischen, nie die Eingabefelder ersetzen
  if(force)$('pf').innerHTML=h;const s=st('names');
  for(const k of['a','b']){const e=$('pn-'+k);if(force||document.activeElement!==e&&s[k]!=null&&!e._d)e.value=s[k]||''}
  document.querySelectorAll('#pf [data-c]').forEach(b=>b.setAttribute('aria-pressed',color(b.dataset.c[0])===COL[+b.dataset.c.slice(1)]));
  document.querySelectorAll('#pf [data-s]').forEach(b=>b.setAttribute('aria-pressed',styleOf(b.dataset.s[0])===b.dataset.s.slice(1)));
  document.querySelectorAll('#pf .prof .av').forEach((e,i)=>face(e,'ab'[i]));
}
$('pf').oninput=e=>{e.target._d=true};
$('pf').onchange=e=>{e.target._d=false;const k=e.target.id?.slice(3);if(ready&&(k==='a'||k==='b'))save([['names',{[k]:e.target.value.trim()}]])};
$('pf').onclick=e=>{
  const d=e.target.closest('button')?.dataset;if(!d)return;
  if(d.me){me=d.me;ls.set('ich',me);if(uidv&&db&&!ro)db.doc(`data/users/${uidv}/profile`).set({me}).catch(()=>{});prof(true);nav({v:'haus'})}
  else if(!ready)return;
  else if(d.c)save([['names',{['c'+d.c[0]]:COL[+d.c.slice(1)]}]]);
  else if(d.s)save([['names',{['s'+d.s[0]]:d.s.slice(1)}]]);
};

// Sicherungskopie: alle Daten als Datei, ohne Haus-Schlüssel und ohne die Zugänge für Mitteilungen
$('bak').onclick=async()=>{const S=t=>{$('bakt').textContent=t};if(!(live.t&&live.l))return S('Gerade nicht verbunden. Bitte mit Internet noch einmal versuchen.');
  const o=m=>Object.fromEntries([...m].filter(([k])=>!k.startsWith('push_'))),t=o(server),l=o(logs),n=Object.keys(t).length,e=Object.values(l).reduce((s,x)=>s+Object.values(x.e||{}).filter(Boolean).length,0),
    name=`Zuhause-Sicherung_${day(0)}.json`,f=new File([JSON.stringify({app:'zuhause',version:1,zeit:new Date().toISOString(),tasks:t,log:l})],name,{type:'application/json'}),fertig=`Gesichert: ${n} Einträge und ${e} Protokolleinträge.`;
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return S(fertig)}catch(x){if(x?.name==='AbortError')return S('Nicht gespeichert.')}
  const u=URL.createObjectURL(f),k=document.createElement('a');k.href=u;k.download=name;document.body.append(k);k.click();k.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);S(fertig)};
$('inv').onclick=async()=>{const url=ZUHAUSE.link();if(navigator.share)try{await navigator.share({title:'Zuhause',url});return}catch(e){if(e?.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);$('invt').textContent='Link kopiert.'}catch{$('invt').textContent=url}};
// Woche und Pause
$('ws').innerHTML=[1,2,3,4,5,6,0].map(d=>`<option value="${d}">${WT[d]} bis ${WT[(d+6)%7]}</option>`).join('');
$('ws').onchange=e=>{if(ready&&!ro)setWeek(+e.target.value)};
function dSet(){
  const C=changes(),x=C[C.length-1],now=+sod(Date.now()),s=x?x.s:1;
  if(document.activeElement!==$('ws'))$('ws').value=s;$('ws').disabled=!ready||ro;
  $('wsi').textContent=x&&x.f>now?`Die laufende Woche endet am ${dt(x.f-1)} Ab ${WT[x.s]}, ${dt(x.f)}, gilt die neue Zählung.`:`Laufende Woche: ${span(week(0))} Eine Änderung gilt ab dem nächsten passenden Tag, frühere Wochen bleiben, wie sie waren.`;
  $('hc').textContent=ZUHAUSE.code();$('hcs').textContent=live.t&&live.l&&navigator.onLine?`Verbunden. ${M.length} ${M.length===1?'Aufgabe':'Aufgaben'} und ${Z.length} ${Z.length===1?'Ziel':'Ziele'} im gemeinsamen Haus.`:'Gerade nicht verbunden. Änderungen werden später übertragen.';
  for(const w of['a','b']){
    const on=paused(w),q=Object.values(st('names')['p'+w]||{}).find(q=>q?.v&&q.v<=day(0)&&(!q.b||q.b>=day(0)));
    $('pn'+w).textContent=names()[w];$('ps'+w).textContent=on?(q.b?`Pause bis ${dt(pd(q.b))}`:'Pause, bis du sie beendest'):'Keine Pause';
    $('pb'+w).textContent=on?'Beenden':'Starten';$('pb'+w).disabled=!ready||ro;$('pe'+w).hidden=on;$('pd'+w).min=day(0);
  }
}
for(const w of['a','b'])$('pb'+w).onclick=()=>{
  const P=Object.entries(st('names')['p'+w]||{}),on=P.filter(([,q])=>q?.v&&q.v<=day(0)&&(!q.b||q.b>=day(0)));
  if(on.length)save([['names',{['p'+w]:Object.fromEntries(on.map(([i,q])=>[i,q.v===day(0)?null:{v:q.v,b:day(-1)}]))}]]);
  else{const b=$('pd'+w).value;save([['names',{['p'+w]:{[uid()]:{v:day(0),b:b&&b>=day(0)?b:null}}}]]);$('pd'+w).value=''}
};
// Bearbeiten
function edit(t){
  const m=V.v==='heute'?'r':mode==='e'?'o':mode;
  ed=t?{id:t.id,nx:t.nx,wk:t.wk,ab:MON[t.f]?ymd(new Date(t.leaf.every(l=>l.done)||t.rest?t.pr[1]:t.pr[0])).slice(0,7):'',x:t.x,g:t.g,f:t.f,m:t.m,p:t.pts,r:t.r,who:t.w,subs:t.subs.map(s=>({id:s.id,x:s.x,who:s.who}))}:{id:null,nx:'',wk:0,ab:'',x:'',g:m==='o'?0:2,f:m==='o'?'o':'w',m:15,p:10,r:V.r||'ku',who:F||'0',subs:[]};
  $('dh').textContent=t?'Aufgabe bearbeiten':'Neue Aufgabe';$('en').textContent='';
  $('eg2').innerHTML=G.map((g,i)=>`<option value="${i}">${g}</option>`).join('');$('er').innerHTML=R.map(r=>`<option value="${r.id}">${r.n}</option>`).join('');$('efq').innerHTML=FO.map(f=>`<option value="${f}">${FQ[f]}</option>`).join('');
  opts($('ew'),ed.who,ed.who==='mix'?'<option value="mix">Aufgeteilt</option>':'');
  ptO($('ep'),ed.f,ed.p);$('ex').value=ed.x;$('eg2').value=ed.g;$('em').value=ed.m;$('er').value=ed.r;$('efq').value=ed.f;$('enx').innerHTML=nxO;$('enx').value=ed.nx;$('enl').hidden=ed.f!=='o';ed.own=!!t;ed.dn=!!t&&t.leaf.every(l=>l.done);$('ewk').innerHTML=wkO;$('ewk').value=ed.wk;abO($('eab'),ed.ab);ed.pc=!t;ed.abT=!!t&&!!ed.ab;edP();$('edel').hidden=!t;
  // Ist eine Aufgabe schon dran, geht Ändern nur über Schieben in der Aufgabe
  const du=t?.date&&t.date<=day(0);ed.date=t?.date||'';$('ed').value=ed.date;$('ed').min=day(0);$('ed').disabled=!!du;$('edi').textContent=du?'Heute dran. Verschieben kannst du sie in der Aufgabe.':'';rows();$('dlg').showModal();
}
function edP(){const f=ed.f==='o'?ed.nx:ed.f,m=!!MON[f],now=ed.f!=='o'||ed.dn;$('epl').hidden=!m;$('eabl').hidden=!now;if(m&&!ed.abT)$('eab').value=ed.ab=abDef(f,ed.wk,ed.dn);
  $('epi').textContent=!m?'':now?slot(ed.ab,ed.wk)[1]<=Date.now()&&ed.pc?'Dieser Termin ist schon vorbei. Wähle einen späteren.':planTx(f,ed.wk,ed.ab):'Den Monat fürs nächste Mal wählst du, wenn du sie das erste Mal abhakst.'}
function rows(){
  $('es').innerHTML=ed.subs.map((s,i)=>s.del?'':`<div class="sr" data-i="${i}"><input id="es${i}" maxlength="140" aria-label="Unterpunkt" value="${esc(s.x)}"><button type="button" class="who" aria-label="Zugeteilt: ${esc(wn(s.who))}. Tippen zum Ändern">${av(s.who)}</button><button type="button" class="x" aria-label="Unterpunkt entfernen">×</button></div>`).join('');
}
$('ef').oninput=e=>{const i=e.target.closest('.sr')?.dataset.i;if(i!=null)ed.subs[i].x=e.target.value;else{ed.x=$('ex').value;ed.g=+$('eg2').value;ed.f=$('efq').value;ptO($('ep'),ed.f);ed.nx=$('enx').value;{const i=e.target.id;ed.wk=+$('ewk').value;if(i==='eab'){ed.ab=$('eab').value;ed.abT=ed.pc=true}else if(i==='efq'||i==='enx'||i==='ewk'){ed.pc=true;if(!ed.abT||i!=='ewk'||slot(ed.ab,ed.wk)[1]<=Date.now())ed.abT=false}edP()}$('enl').hidden=ed.f!=='o';if(e.target.id==='em')ed.own=true;else if(e.target.id==='ep'&&!ed.own)$('em').value=MIN[$('ep').value];ed.m=$('em').value;ed.p=+$('ep').value;ed.date=$('ed').value;ed.r=$('er').value;if(e.target.id==='ew'){ed.who=$('ew').value;if(ed.who!=='mix'){ed.subs.forEach(s=>s.who=ed.who);rows()}}}};
$('ef').onkeydown=e=>{if(e.key==='Enter'&&e.target.closest('.sr')){e.preventDefault();$('eadd').click()}};
$('es').onclick=e=>{const b=e.target.closest('button'),i=b?.closest('.sr').dataset.i;if(!b)return;if(b.matches('.x'))ed.subs[i].del=true;else ed.subs[i].who=nextW(ed.subs[i].who);rows()};
const addSub=x=>ed.subs.push({id:null,x,who:ed.who==='mix'?'0':ed.who});
$('eadd').onclick=()=>{addSub('');rows();$('es'+(ed.subs.length-1)).focus()};
$('ecan').onclick=()=>$('dlg').close();$('dlg').onclose=()=>{ed=null};
$('edel').onclick=()=>{const id=ed.id;$('dlg').close();if(V.v==='task')goBack();save([[id,{hidden:true}]]);offer('Aufgabe gelöscht',[[id,{hidden:false}]])};
const newOps=(o,id=uid())=>[[id,{text:o.x,g:o.g,f:o.f,m:o.m,...(o.f==='o'&&o.nx?{nx:o.nx,wk:o.wk||0}:MON[o.f]?{wk:o.wk||0,ab:o.ab||abDef(o.f,o.wk||0)}:{}),pts:o.p??10,room:o.r,done:false,at:0,c:Date.now(),who:o.who==='0'?null:o.who,wb:me,...(o.date?{date:o.date,sh:0,pb:me}:{})}],...o.subs.map((s,k)=>[uid()+String(k).padStart(3,'0'),{p:id,text:s.x,done:false,at:0,who:s.who??null,wb:me}])];
$('ef').onsubmit=e=>{
  e.preventDefault();const x=ed.x.trim();if(!x)return;
  const old=M.find(t=>t.id===ed.id),tw=ed.who==='mix'?old?.who??'0':ed.who,bad=old?.leaf.some(l=>locked(l)&&(ed.subs.find(q=>q.id===l.id)?.who??tw)!==me);if(bad){$('en').textContent=`${names()[other(me)]} hat dir davon etwas zugeteilt. Abgeben geht nur mit einem Veto über den Kreis in der Aufgabe.`;return}
  const m=mins(ed.m),id=ed.id||uid();let out=[];
  const own=w=>w===tw?null:w,rf=ed.f==='o'?ed.nx:ed.f,pn=ed.f!=='o'||ed.dn;
  if(MON[rf]&&pn&&ed.pc&&slot(ed.ab,ed.wk)[1]<=Date.now()){$('en').textContent='Dieser Termin ist schon vorbei. Wähle einen späteren Monat.';return}
  if(ed.date&&ed.date<day(0)){$('en').textContent='Die Fälligkeit liegt in der Vergangenheit.';return}
  if(!old)out=newOps({x,date:ed.date||null,g:ed.g,f:ed.f,nx:ed.nx,wk:ed.wk,ab:ed.ab,m,p:ed.p,r:ed.r,who:tw,subs:ed.subs.filter(s=>!s.del&&s.x.trim()).map(s=>({x:s.x.trim(),who:own(s.who)}))},id);
  else{
    const v={};if(x!==old.x)v.text=x;if(ed.g!==old.g)v.g=ed.g;if(ed.f!==old.f){v.f=ed.f;v.fc=Date.now();v.nx=null;v.fd=0}if(ed.f==='o'&&(ed.nx!==old.nx||ed.f!==old.f)){v.nx=ed.nx||null;v.fd=ed.nx&&old.f==='o'&&old.leaf.every(l=>l.done)?Math.max(...old.leaf.map(l=>l.at)):0}if(ed.pc){v.wk=MON[rf]?ed.wk:0;v.ab=MON[rf]&&pn?ed.ab:null}if(m!==old.m)v.m=m;if(ed.p!==old.pts)v.pts=ed.p;if((ed.date||null)!==old.date&&!(old.date&&old.date<=day(0)))Object.assign(v,{date:ed.date||null,sh:0,pb:me});if(ed.r!==old.r)v.room=ed.r;if(tw!==old.who){v.who=tw==='0'?null:tw;v.wb=me}
    if(Object.keys(v).length)out.push([id,v]);
    ed.subs.forEach((s,k)=>{const o=old.subs.find(q=>q.id===s.id),sx=s.x.trim(),w=own(s.who);
      if(!s.id){if(sx&&!s.del)out.push([uid()+String(k).padStart(3,'0'),{p:id,text:sx,done:false,at:0,who:w,wb:me}])}
      else if(s.del||!sx)out.push([s.id,{hidden:true}]);
      else if(o){const c={};if(sx!==o.x)c.text=sx;if(w!==o.ow){c.who=w;c.wb=me}if(Object.keys(c).length)out.push([s.id,c])}});
  }
  mode=ed.f==='o'?'o':'r';const r=ed.r;$('dlg').close();if(out.length)save(out);if(old)draw();else if(V.v==='room'&&V.r===r){draw();say(`„${x}“ ist angelegt.`)}else nav({v:'task',id,r});
};

$('wd').oncancel=e=>e.preventDefault();
$('wj').onclick=()=>{if(!ZUHAUSE.join($('wl').value))$('we').textContent='Das ist kein gültiger Einladungslink.'};
$('wn').onclick=()=>ZUHAUSE.create();
addEventListener('zuhause-fehler',e=>say(/permission/.test(e.detail)?'Speichern wurde abgelehnt. Bitte prüfe den Einladungslink.':'Verbindungsproblem. Deine Änderungen werden später übertragen.'));
if(history.state?.v)V=history.state;else history.replaceState(V,'',location.href);
show('');
let today=+sod(Date.now());const tickDay=()=>{if(+sod(Date.now())!==today){today=+sod(Date.now());draw();roll()}};setInterval(tickDay,60000);document.addEventListener('visibilitychange',tickDay);
(async()=>{
  const slow=setTimeout(()=>{if(!ready)say('Das Laden dauert länger als sonst. Prüfe bitte dein Internet.',true)},10000);
  if(!ZUHAUSE.has()){clearTimeout(slow);say('');$('wd').showModal();return}
  try{db=await ZUHAUSE.connect()}catch{clearTimeout(slow);say('Keine Verbindung. Bitte prüfe dein Internet und lade die Seite neu.',true);return}
  const got={},on=k=>{got[k]=1;if(!got.t||!got.l)return;clearTimeout(slow);if(!ready){ready=true;say('')}if(!asked){asked=true;if(!me){show('');nav({v:'profil'},'');roll();return}}show('');roll()};
  const bad=()=>{clearTimeout(slow);ready=false;draw();say('Dein Stand konnte nicht geladen werden. Bitte lade die Seite neu.',true)};
  db.collection('tasks').onSnapshot(s=>{server=new Map(s.docs.map(x=>[x.id,x.data()]));live.t=s.live;on('t')},bad);
  db.collection('log').onSnapshot(s=>{logs=new Map(s.docs.map(x=>[x.id,x.data()]));live.l=s.live;on('l')},bad);
})();
