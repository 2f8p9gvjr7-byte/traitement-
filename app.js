'use strict';
const root=document.getElementById('root');
const KEY='traitements-famille';
const SEED={"people": [{"id": "p1", "name": "Ahmed", "c": "#1d5fd1"}], "treats": [{"id": "t1", "pid": "p1", "name": "Opération des paupières", "note": "Dr Jean-Luc Fau · ordonnance du 9 novembre 2026"}], "meds": [{"id": "m1", "n": "Arnica 9 CH (avant l’opération)", "d": "3 granules à laisser fondre sous la langue", "c": "#d99a00", "start": "2026-12-02", "days": 2, "times": ["08:00", "13:00", "20:00"], "tid": "t1"}, {"id": "m2", "n": "Arnica 9 CH (après l’opération)", "d": "5 granules à laisser fondre sous la langue", "c": "#d99a00", "start": "2026-12-04", "days": 10, "times": ["08:00", "11:00", "14:00", "17:00", "20:00"], "tid": "t1"}, {"id": "m3", "n": "Hyloconfort collyre", "d": "1 goutte du côté opéré", "c": "#1d5fd1", "start": "2026-12-04", "days": 31, "times": ["08:00", "13:00", "20:00"], "tid": "t1"}, {"id": "m4", "n": "Spray Avène – toilette de la cicatrice", "d": "Vaporiser ou appliquer sur une compresse stérile, tamponner sur les paupières sans frotter. Toilette quotidienne, avant la pommade. Durée choisie : 1 mois, à ajuster si besoin", "c": "#3f9bc4", "start": "2026-12-04", "days": 31, "times": ["20:30"], "tid": "t1"}, {"id": "m5", "n": "Lacryadex", "d": "1 application le soir sur les cicatrices, après la toilette au spray", "c": "#c2527a", "start": "2026-12-04", "days": 7, "times": ["20:35"], "tid": "t1"}], "done": {"2026-12-02|m1|08:00": 1, "2026-12-02|m1|13:00": 1, "2026-12-02|m1|20:00": 1}, "sel": "p1", "t": 0};
let S=SEED;
try{const L=JSON.parse(localStorage.getItem(KEY)||'null');
 if(L&&L.people)S=L;
 else{const O=JSON.parse(localStorage.getItem('mes-traitements')||'null');if(O&&O.meds)S={...SEED,meds:O.meds.map(m=>({...m,tid:m.tid||'t1'})),done:O.done||{}}}}catch(e){}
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
 return `<form id="f" data-k="med"><label for="fn">Médicament ou soin</label><input id="fn" required value="${esc(m.n||'')}" placeholder="Ex. Doliprane 1000 mg" autocomplete="off"><label for="fd">Consigne</label><textarea id="fd" rows="2" placeholder="Ex. 1 comprimé avec un verre d’eau">${esc(m.d||'')}</textarea><div class="row"><div><label for="fs">Premier jour</label><input type="date" id="fs" required value="${esc(m.start||today)}"></div><div><label for="fj">Durée (jours)</label><input type="number" id="fj" min="1" max="366" inputmode="numeric" required value="${m.days||7}"></div></div><label for="ft">Heures des prises</label><input id="ft" required value="${esc((m.times||['08:00']).map(hhmm).join(', '))}" placeholder="Ex. 8h, 13h, 20h"><p class="hint">Séparez les heures par des virgules. 1 mois ≈ 30 ou 31 jours.</p>${S.treats.filter(t=>t.pid===pid).length>1?`<label for="ftid">Traitement</label><select id="ftid">${opts}</select>`:`<input type="hidden" id="ftid" value="${esc(tid)}">`}<p class="hint">Les rappels de l’iPhone ne se mettent pas à jour depuis cette appli : demandez à Claude de modifier les deux en même temps.</p>${btns(isNew,m.id,'Ajouter le médicament')}</form>`}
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
function render(){
 let h='<div class="wrap"><h1>Traitements</h1><p class="sub">Cochez chaque prise au fil de la journée.</p><div class="people" role="tablist" aria-label="Personnes">';
 if(S.people.length>1)h+=`<button class="pchip${S.sel==='all'?' sel':''}" data-act="sel" data-id="all" role="tab" aria-selected="${S.sel==='all'}"><span class="av all">★</span>Toute la famille</button>`;
 for(const p of S.people)h+=`<button class="pchip${S.sel===p.id?' sel':''}" data-act="sel" data-id="${esc(p.id)}" role="tab" aria-selected="${S.sel===p.id}">${av(p)}${esc(p.name)}</button>`;
 h+='<button class="pchip addp" data-act="addperson">+ Personne</button></div>';
 if(isEdit('person','new'))h+=personForm({});
 const cur=S.sel!=='all'?person(S.sel):null;
 if(cur&&isEdit('person',cur.id))h+=personForm(cur);
 if(!S.people.length){if(!edit)h+='<p class="empty">Commencez par ajouter une personne avec le bouton « + Personne ».</p>'}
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
   h+=`<div class="acts0"><button class="pill pri" data-act="addtreat">+ Nouveau traitement</button>${cur&&!isEdit('person',cur.id)?`<button class="pill" data-act="editperson">Modifier ${esc(cur.name)}</button>`:''}</div>`;
   if(isEdit('treat','new'))h+=treatForm({});
   const ts=visTreats();
   const active=t=>{const ms=S.meds.filter(m=>m.tid===t.id);return !ms.length||ms.some(m=>end(m)>=today)};
   if(ts.length)h+=[...ts].sort((x,y)=>active(y)-active(x)).map(treatCard).join('');
   else if(!edit)h+='<p class="empty">Aucun traitement. Appuyez sur « + Nouveau traitement » pour en créer un.</p>';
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
render();
const APP_VERSION='7';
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
