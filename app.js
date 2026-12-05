'use strict';
const root=document.getElementById('root');
const KEY='traitements-famille';
const SEED={"people":[],"treats":[],"meds":[],"done":{},"sel":"all","tab":"jour","t":0};
let S=SEED;
try{const L=JSON.parse(localStorage.getItem(KEY)||'null');
 if(L&&L.people)S=L;
 }catch(e){}
const PAL=['#d99a00','#1d5fd1','#3f9bc4','#c2527a','#2e8b57','#7a5af8','#e0663a','#5d6b7a'];
const PCOL=['#1d5fd1','#c2527a','#2e8b57','#d97706','#7a5af8','#0f766e','#9f1239','#475569'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pd=x=>{const[a,b,c]=x.split('-').map(Number);return new Date(a,b-1,c)};
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const add=(x,n)=>{const d=pd(x);d.setDate(d.getDate()+n);return ds(d)};
const today=ds(new Date());
const fmt=(x,o)=>pd(x).toLocaleDateString('fr-FR',o||{weekday:'long',day:'numeric',month:'long'});
const short=x=>fmt(x,{day:'numeric',month:'short'});
const end=m=>add(m.start,m.days-1);
const hhmm=t=>t.replace(/^0/,'').replace(':','h').replace(/h00$/,'h');
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const person=id=>S.people.find(p=>p.id===id);
const treat=id=>S.treats.find(t=>t.id===id);
const ownerOf=m=>{const t=treat(m.tid);return t?person(t.pid):null};
const ini=n=>esc((n||'?').trim().charAt(0).toUpperCase());
const av=p=>`<span class="av" style="background:${esc(p.c)}">${ini(p.name)}</span>`;
let view=today,edit=null,confirmDel=false,showDone=false;
try{view=sessionStorage.getItem('trt-view')||today}catch(e){}
if(S.sel!=='all'&&!person(S.sel))S.sel=S.people.length?S.people[0].id:'all';
const visMeds=()=>S.meds.filter(m=>{const p=ownerOf(m);return p&&(S.sel==='all'||p.id===S.sel)});
const visTreats=()=>S.treats.filter(t=>person(t.pid)&&(S.sel==='all'||t.pid===S.sel));
function items(x){const out=[];for(const m of visMeds()){if(x>=m.start&&x<=end(m))for(const t of m.times)out.push({m,t,key:x+'|'+m.id+'|'+t})}return out.sort((p,q)=>p.t<q.t?-1:p.t>q.t?1:0)}
function range(){let a=today,z=today;for(const m of visMeds()){if(m.start<a)a=m.start;const e=end(m);if(e>z)z=e}return[a,z]}
function parseTimes(s){const out=[];for(const r of s.matchAll(/(\d{1,2})\s*[h:H.]?\s*(\d{2})?/g)){const h=+r[1],mi=+(r[2]||0);if(h<24&&mi<60)out.push(String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0'))}return[...new Set(out)].sort()}
const isEdit=(k,id)=>edit&&edit.k===k&&edit.id===id;
const delBtn=id=>`<button class="pill del" type="button" data-act="del" data-id="${esc(id)}">${confirmDel?'Confirmer la suppression':'Supprimer'}</button>`;
const btns=(isNew,id,label)=>`<div class="acts"><button class="pill pri" type="submit">${isNew?label:'Enregistrer'}</button><button class="pill" type="button" data-act="cancel">Annuler</button>${isNew?'':delBtn(id)}</div>`;
function personForm(p){const isNew=!p.id;return `<form id="f" data-k="person"><label for="pn">Prénom</label><input id="pn" required maxlength="30" value="${esc(p.name||'')}" placeholder="Ex. Léa" autocomplete="off">${isNew?'':'<p class="hint">Supprimer cette personne supprime aussi ses traitements.</p>'}${btns(isNew,p.id,'Ajouter la personne')}</form>`}
function treatForm(t){const isNew=!t.id,pid=t.pid||(S.sel!=='all'?S.sel:S.people[0]&&S.people[0].id);
 return `<form id="f" data-k="treat"><label for="tn">Nom du traitement</label><input id="tn" required value="${esc(t.name||'')}" placeholder="Ex. Angine, Opération, Traitement de fond" autocomplete="off"><label for="tnote">Médecin ou remarque (facultatif)</label><input id="tnote" value="${esc(t.note||'')}" placeholder="Ex. Dr Martin · ordonnance du 2 décembre"><label for="tp">Pour</label><select id="tp">${S.people.map(p=>`<option value="${esc(p.id)}"${p.id===pid?' selected':''}>${esc(p.name)}</option>`).join('')}</select>${isNew?'<p class="hint">Vous ajouterez ensuite les médicaments de ce traitement.</p>':'<p class="hint">Supprimer ce traitement supprime aussi ses médicaments.</p>'}${btns(isNew,t.id,'Créer le traitement')}</form>`}
function medForm(m){const isNew=!m.id,tid=m.tid,pid=(treat(tid)||{}).pid;
 const opts=S.treats.filter(t=>t.pid===pid).map(t=>`<option value="${esc(t.id)}"${t.id===tid?' selected':''}>${esc(t.name)}</option>`).join('');
 return `<form id="f" data-k="med"><label for="fn">Médicament ou soin</label><input id="fn" required value="${esc(m.n||'')}" placeholder="Ex. Doliprane 1000 mg" autocomplete="off"><label for="fd">Consigne</label><textarea id="fd" rows="2" placeholder="Ex. 1 comprimé avec un verre d’eau">${esc(m.d||'')}</textarea><div class="row"><div><label for="fs">Premier jour</label><input type="date" id="fs" required value="${esc(m.start||today)}"></div><div><label for="fj">Durée (jours)</label><input type="number" id="fj" min="1" max="366" inputmode="numeric" required value="${m.days||7}"></div></div><label for="ft">Heures des prises</label><input id="ft" required value="${esc((m.times||['08:00']).map(hhmm).join(', '))}" placeholder="Ex. 8h, 13h, 20h"><p class="hint">Séparez les heures par des virgules. 1 mois ≈ 30 ou 31 jours.</p>${S.treats.filter(t=>t.pid===pid).length>1?`<label for="ftid">Traitement</label><select id="ftid">${opts}</select>`:`<input type="hidden" id="ftid" value="${esc(tid)}">`}${btns(isNew,m.id,'Ajouter le médicament')}</form>`}
function medRow(m){if(isEdit('med',m.id))return medForm(m);
 let tot=0,ok=0;for(let k=0;k<m.days;k++){const x=add(m.start,k);for(const t of m.times){tot++;if(S.done[x+'|'+m.id+'|'+t])ok++}}
 const fin=end(m)<today;
 return `<button class="bar${fin?' past':''}" style="--c:${esc(m.c)}" data-act="editmed" data-id="${esc(m.id)}" aria-label="Modifier ${esc(m.n)}"><span class="n"><span class="dot" style="background:${esc(m.c)}"></span>${esc(m.n)}</span><span class="c">${ok} / ${tot} ›</span><span class="track"><i style="width:${tot?ok/tot*100:0}%"></i></span><span class="m">${fin?'Terminé · ':''}Du ${short(m.start)} au ${short(end(m))} · ${m.times.map(hhmm).join(', ')}</span></button>`}
function treatCard(t){
 const ms=S.meds.filter(m=>m.tid===t.id).sort((a,b)=>(end(a)<today)-(end(b)<today)||(a.start<b.start?-1:1));
 const fin=ms.length&&ms.every(m=>end(m)<today),p=person(t.pid);
 let h=`<section class="tcard${fin?' past':''}">`;
 h+=isEdit('treat',t.id)?treatForm(t):`<div class="th">${S.sel==='all'?av(p):''}<div><h3>${esc(t.name)}</h3><p>${S.sel==='all'?esc(p.name)+(t.note?' · ':''):''}${esc(t.note||'')}${fin?' · terminé':''}</p></div><button class="pill sm" data-act="edittreat" data-id="${esc(t.id)}">Modifier</button></div>`;
 if(!ms.length&&!isEdit('med','new'))h+='<p class="empty">Aucun médicament pour l’instant.</p>';
 h+=ms.map(medRow).join('');
 h+=(edit&&edit.k==='med'&&edit.id==='new'&&edit.tid===t.id)?medForm({tid:t.id}):`<button class="pill addm" data-act="addmed" data-id="${esc(t.id)}">+ Ajouter un médicament</button>`;
 return h+'</section>'}
let zoomLvl=0;try{zoomLvl=Math.min(2,Math.max(0,parseInt(localStorage.getItem('trt-zoom'))||0))}catch(e){}
function applyZoom(){document.documentElement.style.setProperty('--z',[1,1.18,1.36][zoomLvl]);document.body.classList.toggle('zoomed',zoomLvl>0)}
applyZoom();
function render(){
 if(scan&&scan.step==='review')syncScan();
 const ZL=['Normal','Grand','Très grand'];let h='<div class="wrap"><div class="titre"><h1>Traitements</h1><button class="pill zoom" data-act="zoom" aria-label="Taille du texte : '+ZL[zoomLvl]+'. Appuyer pour changer">'+['A','A+','A++'][zoomLvl]+'<small>Texte</small></button></div><p class="sub">Cochez chaque prise au fil de la journée.</p><div class="people" role="tablist" aria-label="Personnes">';
 if(S.people.length>1)h+=`<button class="pchip${S.sel==='all'?' sel':''}" data-act="sel" data-id="all" role="tab" aria-selected="${S.sel==='all'}"><span class="av all">★</span>Toute la famille</button>`;
 for(const p of S.people)h+=`<button class="pchip${S.sel===p.id?' sel':''}" data-act="sel" data-id="${esc(p.id)}" role="tab" aria-selected="${S.sel===p.id}">${av(p)}${esc(p.name)}</button>`;
 h+='<button class="pchip addp" data-act="addperson">+ Personne</button></div>';
 if(isEdit('person','new'))h+=personForm({});
 const cur=S.sel!=='all'?person(S.sel):null;
 if(cur&&isEdit('person',cur.id))h+=personForm(cur);
 if(!S.people.length){if(!edit)h+='<div class="welcome"><h2>Bienvenue</h2><p>Ajoutez la première personne à suivre : vous, un enfant, un parent… Vous pourrez ensuite lui créer un ou plusieurs traitements, à la main ou en scannant une ordonnance.</p><button class="pill pri" data-act="addperson">+ Ajouter une personne</button></div>'}
 else{
  const tab=S.tab==='trt'?'trt':'jour';
  h+=`<div class="seg" role="tablist" aria-label="Affichage"><button role="tab" aria-selected="${tab==='jour'}" class="${tab==='jour'?'on':''}" data-act="tab" data-id="jour">Prises du jour</button><button role="tab" aria-selected="${tab==='trt'}" class="${tab==='trt'?'on':''}" data-act="tab" data-id="trt">${cur?'Traitements':'Tous les traitements'}</button></div>`;
  if(tab==='jour'){
   const vm=visMeds();
   if(vm.length){
    const[a,z]=range();if(view<a||view>z)view=today;
    h+='<div class="strip">';
    for(let x=a;x<=z;x=add(x,1)){const it=items(x),dn=it.filter(i=>S.done[i.key]).length,p=it.length?Math.round(dn/it.length*100):0;
     h+=`<button class="chip${x===view?' sel':''}${x===today?' td':''}" data-act="day" data-id="${x}" aria-label="${fmt(x)}, ${dn} sur ${it.length}">${fmt(x,{weekday:'short'}).replace('.','')}<b style="--p:${p}"><span>${pd(x).getDate()}</span></b>${x===today?'auj.':fmt(x,{month:'short'}).replace('.','')}</button>`}
    h+='</div>';
    const it=items(view),dn=it.filter(i=>S.done[i.key]).length;
    h+=`<section class="day"><div class="dh"><button class="nav" data-act="go" data-id="-1" aria-label="Jour précédent">‹</button><div class="t"><h3>${view===today?'Aujourd’hui':fmt(view)}</h3><p>${view===today?fmt(view)+' · ':''}${dn} / ${it.length} prise${it.length>1?'s':''} faite${it.length>1?'s':''}</p></div><button class="nav" data-act="go" data-id="1" aria-label="Jour suivant">›</button></div>`;
    if(!it.length)h+='<p class="empty">Rien à prendre ce jour-là.</p>';
    const doseHTML=(i,withTime)=>{const on=!!S.done[i.key],p=ownerOf(i.m);return `<button class="dose${on?' on':''}" data-act="tick" data-id="${esc(i.key)}" aria-pressed="${on}">${S.sel==='all'?av(p):`<span class="dot" style="background:${esc(i.m.c)}"></span>`}<span class="x">${withTime?`<em class=\"tm\">${hhmm(i.t)}</em>`:''}<strong>${S.sel==='all'?esc(p.name)+' · ':''}${esc(i.m.n)}</strong>${i.m.d?`<small>${esc(i.m.d)}</small>`:''}</span><span class="ck">${on?'✓':''}</span></button>`};
    const todo=it.filter(i=>!S.done[i.key]),fait=it.filter(i=>S.done[i.key]);
    if(it.length&&!todo.length)h+='<p class="alldone">✓ Toutes les prises de la journée sont faites.</p>';
    let last='';for(const i of todo){if(i.t!==last){h+=`<div class="slot">${hhmm(i.t)}</div>`;last=i.t}h+=doseHTML(i,false)}
    if(fait.length)h+=`<div class="faits${showDone?' open':''}"><button type="button" class="fh" data-act="faits" aria-expanded="${showDone}"><span class="chev" aria-hidden="true">›</span>Prises faites (${fait.length})<span class="fx">${showDone?'Masquer':'Afficher'}</span></button>${showDone?`<p class="hint">Appuyez sur une prise pour la décocher.</p>${fait.map(i=>doseHTML(i,true)).join('')}`:''}</div>`;
    if(view!==today)h+='<button class="pill" data-act="today" style="margin:6px 0 10px">Revenir à aujourd’hui</button>';
    h+='</section>';
   }else h+='<p class="empty">Aucune prise prévue.</p><button class="pill pri" data-act="tab" data-id="trt">+ Ajouter un traitement</button>';
  }else{
   if(scan)h+=scanHTML();else{
   h+=`<div class="acts0"><button class="pill pri" data-act="addtreat">+ Nouveau traitement</button><button class="pill pri2" data-act="scanstart">Scanner une ordonnance</button>${cur&&!isEdit('person',cur.id)?`<button class="pill" data-act="editperson">Modifier ${esc(cur.name)}</button>`:''}</div>`;
   if(isEdit('treat','new'))h+=treatForm({});
   const ts=visTreats();
   const active=t=>{const ms=S.meds.filter(m=>m.tid===t.id);return !ms.length||ms.some(m=>end(m)>=today)};
   if(ts.length)h+=[...ts].sort((x,y)=>active(y)-active(x)).map(treatCard).join('');
   else if(!edit)h+='<p class="empty">Aucun traitement. Appuyez sur « + Nouveau traitement » ou « Scanner une ordonnance ».</p>';
   }
  }
 }
 h+='<p class="hint" style="margin-top:28px">En cas de doute sur une dose ou une durée, demandez à votre médecin ou pharmacien.</p></div>';
 root.innerHTML=h;
 const c=root.querySelector('.chip.sel');if(c)c.scrollIntoView({inline:'center',block:'nearest'});
 const f=document.getElementById('f');if(f){f.scrollIntoView({block:'start',behavior:'smooth'});if(edit&&edit.id==='new'){const i=f.querySelector('input:not([type=hidden])');if(i)i.focus({preventScroll:true})}}
}
function save(){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function setView(x){view=x;try{sessionStorage.setItem('trt-view',x)}catch(e){}render()}
function openEdit(e){edit=e;confirmDel=false;render()}
function delMeds(ids){const set=new Set(ids);S.meds=S.meds.filter(m=>!set.has(m.id));for(const k in S.done)if(set.has(k.split('|')[1]))delete S.done[k]}
root.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b)return;const id=b.dataset.id;
 switch(b.dataset.act){
  case 'tick':if(S.done[id])delete S.done[id];else S.done[id]=1;render();save();break;
  case 'day':setView(id);break;
  case 'go':setView(add(view,+id));break;
  case 'today':setView(today);break;
  case 'sel':S.sel=id;edit=null;render();save();break;
  case 'faits':showDone=!showDone;render();break;
  case 'scanstart':case 'scanpaste':case 'scancancel':case 'scantext':case 'scanrot':scanAct(b.dataset.act);break;
  case 'zoom':zoomLvl=(zoomLvl+1)%3;applyZoom();try{localStorage.setItem('trt-zoom',String(zoomLvl))}catch(e){}render();break;
  case 'tab':S.tab=id;edit=null;render();save();window.scrollTo(0,0);break;
  case 'addperson':openEdit({k:'person',id:'new'});break;
  case 'editperson':openEdit({k:'person',id:S.sel});break;
  case 'addtreat':openEdit({k:'treat',id:'new'});break;
  case 'edittreat':openEdit({k:'treat',id});break;
  case 'addmed':openEdit({k:'med',id:'new',tid:id});break;
  case 'editmed':openEdit({k:'med',id});break;
  case 'cancel':edit=null;render();break;
  case 'del':
   if(!confirmDel){confirmDel=true;b.textContent='Confirmer la suppression';return}
   if(edit.k==='med')delMeds([id]);
   if(edit.k==='treat'){delMeds(S.meds.filter(m=>m.tid===id).map(m=>m.id));S.treats=S.treats.filter(t=>t.id!==id)}
   if(edit.k==='person'){const tids=new Set(S.treats.filter(t=>t.pid===id).map(t=>t.id));delMeds(S.meds.filter(m=>tids.has(m.tid)).map(m=>m.id));S.treats=S.treats.filter(t=>t.pid!==id);S.people=S.people.filter(p=>p.id!==id);S.sel=S.people.length?S.people[0].id:'all'}
   edit=null;confirmDel=false;render();save();break;
 }});
root.addEventListener('submit',e=>{e.preventDefault();
 if(e.target.id==='scf'){scanSubmit(e.target);return}
 const f=e.target,g=id=>{const el=document.getElementById(id);return el?el.value.trim():''};
 if(f.dataset.k==='person'){const name=g('pn');if(!name)return;
  if(edit.id==='new'){const used=new Set(S.people.map(p=>p.c));const p={id:uid('p'),name,c:PCOL.find(c=>!used.has(c))||PCOL[S.people.length%PCOL.length]};S.people.push(p);S.sel=p.id}
  else{const p=person(edit.id);if(p)p.name=name}}
 if(f.dataset.k==='treat'){const name=g('tn'),pid=g('tp');if(!name||!person(pid))return;
  if(edit.id==='new'){const t={id:uid('t'),pid,name,note:g('tnote')};S.treats.push(t);if(S.sel!=='all')S.sel=pid;edit={k:'med',id:'new',tid:t.id};render();save();return}
  const t=treat(edit.id);if(t)Object.assign(t,{name,note:g('tnote'),pid})}
 if(f.dataset.k==='med'){const times=parseTimes(g('ft')),days=Math.max(1,Math.min(366,parseInt(g('fj'))||1));
  if(!g('fn')||!g('fs')||!times.length){document.getElementById(times.length?'fn':'ft').focus();return}
  const v={n:g('fn'),d:g('fd'),start:g('fs'),days,times,tid:g('ftid')||edit.tid};
  if(edit.id==='new')S.meds.push({id:uid('m'),c:PAL[S.meds.length%PAL.length],...v});
  else{const m=S.meds.find(x=>x.id===edit.id);if(m)Object.assign(m,v)}}
 edit=null;render();save()});
/* ---------- Scanner une ordonnance ---------- */
const diff=(a,b)=>Math.round((pd(a)-pd(b))/864e5);
let scan=null,tessP=null,worker=null,ocrPhase={a:0,b:100,label:''};
function loadTess(){return tessP||(tessP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=()=>res(window.Tesseract);s.onerror=()=>{tessP=null;rej(new Error('load'))};document.head.appendChild(s)}))}
function setProg(p,msg){if(!scan)return;scan.prog=Math.max(0,Math.min(100,Math.round(p)));if(msg)scan.msg=msg;const b=document.getElementById('progbar'),m=document.getElementById('progmsg');if(b)b.style.width=scan.prog+'%';if(m)m.textContent=scan.msg}
function onLog(m){if(m.status==='recognizing text')setProg(ocrPhase.a+(ocrPhase.b-ocrPhase.a)*m.progress,ocrPhase.label);else if(/load|init/i.test(m.status)&&ocrPhase.a<10)setProg(2+8*(m.progress||0),'Préparation du lecteur (la première fois, il se télécharge)…')}
async function getWorker(){if(worker)return worker;const T=await loadTess();worker=await T.createWorker('fra',1,{logger:onLog});return worker}
function rotCanvas(max){const im=scan.img,r=((scan.rot%360)+360)%360,sw=im.naturalWidth,sh=im.naturalHeight,k=Math.min(1,max/Math.max(sw,sh)),w=Math.round(sw*k),h=Math.round(sh*k),c=document.createElement('canvas'),side=r===90||r===270;c.width=side?h:w;c.height=side?w:h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.translate(c.width/2,c.height/2);x.rotate(r*Math.PI/180);x.drawImage(im,-w/2,-h/2,w,h);return c}
function enhance(c){const w=c.width,h=c.height,x=c.getContext('2d');
 const sw=Math.max(1,Math.round(w/24)),sh=Math.max(1,Math.round(h/24)),sm=document.createElement('canvas');sm.width=sw;sm.height=sh;const sx=sm.getContext('2d');sx.imageSmoothingEnabled=true;sx.imageSmoothingQuality='high';sx.drawImage(c,0,0,sw,sh);
 const bc=document.createElement('canvas');bc.width=w;bc.height=h;const bx=bc.getContext('2d');bx.imageSmoothingEnabled=true;bx.imageSmoothingQuality='high';bx.drawImage(sm,0,0,w,h);
 const d=x.getImageData(0,0,w,h),p=d.data,q=bx.getImageData(0,0,w,h).data;
 for(let i=0;i<p.length;i+=4){const g=.299*p[i]+.587*p[i+1]+.114*p[i+2],bg=.299*q[i]+.587*q[i+1]+.114*q[i+2]+1;let v=(g/bg*255-60)*1.342;v=v<0?0:v>255?255:v;p[i]=p[i+1]=p[i+2]=v}
 x.putImageData(d,0,0);return c}
function preview(){scan.preview=rotCanvas(700).toDataURL('image/jpeg',.8)}
async function runOCR(auto){
 scan.step='ocr';scan.err='';scan.prog=0;scan.msg='Préparation du lecteur…';preview();render();
 try{const w=await getWorker();
  if(auto){const land=scan.img.naturalWidth>scan.img.naturalHeight,order=land?[90,270,0,180]:[0,180,90,270];let best={c:-1,r:0};
   for(let i=0;i<order.length;i++){if(!scan)return;scan.rot=order[i];ocrPhase={a:10+i*7,b:17+i*7,label:'Recherche du bon sens de la photo…'};
    const r=await w.recognize(enhance(rotCanvas(900)));if(r.data.confidence>best.c)best={c:r.data.confidence,r:order[i]};if(best.c>=70)break}
   if(!scan)return;scan.rot=best.r;preview();render()}
  ocrPhase={a:40,b:100,label:'Lecture de l’ordonnance…'};setProg(40,ocrPhase.label);
  const r=await w.recognize(enhance(rotCanvas(2200)));if(!scan)return;
  scan.text=r.data.text;scan.conf=r.data.confidence;analyse(true);
 }catch(e){if(!scan)return;scan.step='start';scan.err='La lecture n’a pas pu se faire. Vérifiez la connexion internet (nécessaire la première fois), ou collez le texte de l’ordonnance.';render()}
}
function analyse(fromPhoto){
 const res=ORD.parse(scan.text);scan.res=res;
 if(!res.items.length){scan.step='text';scan.err=fromPhoto?'Aucun médicament reconnu. Corrigez le texte ci-dessous, ou reprenez une photo plus nette, bien à plat.':'Aucun médicament reconnu dans ce texte.';render();return}
 const pn=(res.patient||'').toLowerCase();
 const match=S.people.find(p=>pn&&pn.split(/\s+/).includes(p.name.toLowerCase()));
 scan.pid=match?match.id:(S.sel!=='all'&&person(S.sel)?S.sel:S.people[0].id);
 scan.target='new';scan.tname=res.date?'Ordonnance du '+res.date:'Ordonnance du '+fmt(today,{day:'numeric',month:'long',year:'numeric'});
 scan.tnote=res.doctor||'';scan.start=today;
 scan.items=res.items.map(it=>({...it,tstr:it.times.map(hhmm).join(', ')}));
 scan.step='review';scan.err='';render();window.scrollTo(0,0)}
function syncScan(){if(!scan||scan.step!=='review'||!document.getElementById('sc-start'))return;const v=id=>{const e=document.getElementById(id);return e?e.value:''};
 scan.tname=v('sc-tn')||scan.tname;scan.tnote=document.getElementById('sc-tnote')?v('sc-tnote'):scan.tnote;scan.pid=v('sc-pid')||scan.pid;scan.target=v('sc-target')||'new';
 const st=scan.start;
 scan.items.forEach((it,i)=>{const on=document.getElementById('sc-on-'+i);if(!on)return;it.on=on.checked;it.n=v('sc-n-'+i);it.d=v('sc-d-'+i);it.days=Math.max(1,Math.min(366,parseInt(v('sc-j-'+i))||1));it.tstr=v('sc-t-'+i);const dd=v('sc-s-'+i);if(dd)it.off=diff(dd,st)});
 const ns=v('sc-start');if(ns)scan.start=ns}
function scanHTML(){const s=scan;let h='<section class="scan">';
 if(s.step==='start'){
  h+=`<h2>Scanner une ordonnance</h2><p class="hint">Posez l’ordonnance bien à plat, dans un endroit éclairé, et prenez-la en photo en entier. L’appli lit le texte et prépare les médicaments : vous vérifiez tout avant de les ajouter.</p>${s.err?`<p class="err">${esc(s.err)}</p>`:''}<label class="pill pri file">Prendre ou choisir une photo<input type="file" accept="image/*" id="scanfile" class="vh"></label><div class="acts"><button class="pill" data-act="scanpaste">Coller le texte à la place</button><button class="pill" data-act="scancancel">Annuler</button></div><p class="hint">Fonctionne avec les ordonnances imprimées. Les ordonnances écrites à la main sont rarement lisibles.</p>`}
 else if(s.step==='ocr'){
  h+=`<h2>Lecture en cours</h2>${s.preview?`<img class="scprev" src="${s.preview}" alt="Photo de l’ordonnance">`:''}<div class="prog"><i id="progbar" style="width:${s.prog}%"></i></div><p class="hint" id="progmsg">${esc(s.msg)}</p><div class="acts"><button class="pill" data-act="scancancel">Annuler</button></div>`}
 else if(s.step==='text'){
  h+=`<h2>Texte de l’ordonnance</h2>${s.err?`<p class="err">${esc(s.err)}</p>`:''}<p class="hint">${s.text?'Voici le texte lu. Vous pouvez le corriger avant l’analyse.':'Collez ici le texte de l’ordonnance. Sur iPhone, ouvrez la photo dans Photos, appuyez longuement sur le texte, puis « Tout sélectionner » et « Copier ».'}</p><form id="scf" data-k="scantext"><textarea id="sc-text" rows="10" placeholder="Ex. DOLIPRANE 1000 mg : 1 comprimé matin, midi et soir pendant 5 jours">${esc(s.text||'')}</textarea><div class="acts"><button class="pill pri" type="submit">Analyser ce texte</button>${s.img?'<button class="pill" type="button" data-act="scanrot">Pivoter la photo et relire</button>':''}<button class="pill" type="button" data-act="scancancel">Annuler</button></div></form>`}
 else if(s.step==='review'){
  const pts=S.treats.filter(t=>t.pid===s.pid);if(s.target!=='new'&&!pts.some(t=>t.id===s.target))s.target='new';
  h+=`<h2>Vérifiez avant d’ajouter</h2><p class="hint">Lu sur l’ordonnance${s.res.doctor?' de '+esc(s.res.doctor):''}${s.res.date?' du '+esc(s.res.date):''}. Corrigez ce qui est faux et décochez ce qui ne se prend pas.</p><form id="scf" data-k="scanadd"><div class="row"><div><label for="sc-pid">Pour</label><select id="sc-pid">${S.people.map(p=>`<option value="${esc(p.id)}"${p.id===s.pid?' selected':''}>${esc(p.name)}</option>`).join('')}</select></div><div><label for="sc-start">Premier jour</label><input type="date" id="sc-start" value="${esc(s.start)}"></div></div><label for="sc-target">Ajouter à</label><select id="sc-target"><option value="new">Un nouveau traitement</option>${pts.map(t=>`<option value="${esc(t.id)}"${t.id===s.target?' selected':''}>${esc(t.name)}</option>`).join('')}</select>${s.target==='new'?`<label for="sc-tn">Nom du traitement</label><input id="sc-tn" value="${esc(s.tname)}"><label for="sc-tnote">Médecin ou remarque</label><input id="sc-tnote" value="${esc(s.tnote)}">`:''}`;
  s.items.forEach((it,i)=>{h+=`<div class="scitem${it.on?'':' off'}"><label class="chk"><input type="checkbox" id="sc-on-${i}"${it.on?' checked':''}> <span>Ajouter ce médicament</span></label>${it.supply?'<p class="hint">Semble être du matériel de soin : non coché.</p>':''}${it.warn.length?`<p class="warn">${it.warn.map(esc).join(' · ')}</p>`:''}<label for="sc-n-${i}">Médicament</label><input id="sc-n-${i}" value="${esc(it.n)}"><label for="sc-d-${i}">Consigne</label><textarea id="sc-d-${i}" rows="2">${esc(it.d)}</textarea><div class="row"><div><label for="sc-s-${i}">Début</label><input type="date" id="sc-s-${i}" value="${add(s.start,it.off)}"></div><div><label for="sc-j-${i}">Durée (jours)</label><input type="number" id="sc-j-${i}" min="1" max="366" inputmode="numeric" value="${it.days}"></div></div><label for="sc-t-${i}">Heures des prises</label><input id="sc-t-${i}" value="${esc(it.tstr)}"></div>`});
  h+=`<div class="acts"><button class="pill pri" type="submit">Ajouter les médicaments cochés</button><button class="pill" type="button" data-act="scantext">Voir le texte lu</button><button class="pill" type="button" data-act="scancancel">Annuler</button></div></form>`}
 return h+'</section>'}
function scanAct(act){
 if(act==='scanstart'){scan={step:'start'};edit=null;render();window.scrollTo(0,0)}
 else if(act==='scanpaste'){scan={step:'text',text:''};render()}
 else if(act==='scancancel'){scan=null;render()}
 else if(act==='scantext'){syncScan();scan.step='text';scan.err='';render()}
 else if(act==='scanrot'){scan.rot=(scan.rot+90)%360;runOCR(false)}}
function scanSubmit(f){
 if(f.dataset.k==='scantext'){scan.text=document.getElementById('sc-text').value;analyse(false);return}
 syncScan();const s=scan,chosen=s.items.filter(i=>i.on);
 if(!chosen.length){s.err='';alertMsg('Cochez au moins un médicament.');return}
 let tid=s.target;
 if(tid==='new'){const t={id:uid('t'),pid:s.pid,name:(s.tname||'Ordonnance').trim(),note:(s.tnote||'').trim()};S.treats.push(t);tid=t.id}
 for(const it of chosen){const times=parseTimes(it.tstr);S.meds.push({id:uid('m'),tid,c:PAL[S.meds.length%PAL.length],n:it.n.trim()||'Médicament',d:it.d.trim(),start:add(s.start,it.off),days:it.days,times:times.length?times:['08:00']})}
 S.sel=s.pid;S.tab='trt';scan=null;render();save();window.scrollTo(0,0)}
function alertMsg(t){const f=document.getElementById('scf');if(!f)return;let p=f.querySelector('.err');if(!p){p=document.createElement('p');p.className='err';f.prepend(p)}p.textContent=t;p.scrollIntoView({block:'center'})}
root.addEventListener('change',e=>{const t=e.target;if(!scan)return;
 if(t.id==='scanfile'&&t.files&&t.files[0]){const im=new Image();im.onload=()=>{scan.img=im;scan.rot=0;runOCR(true)};im.onerror=()=>{scan.err='Cette image n’a pas pu être ouverte.';render()};im.src=URL.createObjectURL(t.files[0])}
 else if(t.id==='sc-pid'||t.id==='sc-target'||t.id==='sc-start'){syncScan();render()}
 else if(t.id&&t.id.startsWith('sc-on-')){t.closest('.scitem').classList.toggle('off',!t.checked)}});

render();
const APP_VERSION='12';
{const bn=document.createElement('div');bn.id='maj';bn.hidden=true;bn.setAttribute('role','status');bn.innerHTML='<span>Nouvelle version disponible</span><button type="button">Mettre à jour</button>';document.body.appendChild(bn);
 const ft=document.createElement('p');ft.className='ver';ft.textContent='Version '+APP_VERSION;document.body.appendChild(ft);
 if('serviceWorker'in navigator){let waiting=null,refreshing=false;
  const show=w=>{waiting=w;bn.hidden=false};
  bn.querySelector('button').addEventListener('click',()=>{if(!waiting)return location.reload();refreshing=true;bn.querySelector('span').textContent='Mise à jour…';waiting.postMessage('SKIP_WAITING')});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refreshing)location.reload()});
  window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').then(reg=>{
   if(reg.waiting&&navigator.serviceWorker.controller)show(reg.waiting);
   reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)show(w)})});
   const check=()=>reg.update().catch(()=>{});
   setInterval(check,60000);
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  }).catch(()=>{})});
 }}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ds(new Date())!==today)location.reload()});
