'use strict';
const root=document.getElementById('root');
const SEED={"meds": [{"id": "m1", "n": "Arnica 9 CH (avant l’opération)", "d": "3 granules à laisser fondre sous la langue", "c": "#d99a00", "start": "2026-12-02", "days": 2, "times": ["08:00", "13:00", "20:00"]}, {"id": "m2", "n": "Arnica 9 CH (après l’opération)", "d": "5 granules à laisser fondre sous la langue", "c": "#d99a00", "start": "2026-12-04", "days": 10, "times": ["08:00", "11:00", "14:00", "17:00", "20:00"]}, {"id": "m3", "n": "Hyloconfort collyre", "d": "1 goutte du côté opéré", "c": "#1d5fd1", "start": "2026-12-04", "days": 31, "times": ["08:00", "13:00", "20:00"]}, {"id": "m4", "n": "Spray Avène – toilette de la cicatrice", "d": "Vaporiser ou appliquer sur une compresse stérile, tamponner sur les paupières sans frotter. Toilette quotidienne, avant la pommade. Durée choisie : 1 mois, à ajuster si besoin", "c": "#3f9bc4", "start": "2026-12-04", "days": 31, "times": ["20:30"]}, {"id": "m5", "n": "Lacryadex", "d": "1 application le soir sur les cicatrices, après la toilette au spray", "c": "#c2527a", "start": "2026-12-04", "days": 7, "times": ["20:35"]}], "done": {"2026-12-02|m1|08:00": 1, "2026-12-02|m1|13:00": 1, "2026-12-02|m1|20:00": 1}, "t": 0};
let S=SEED;
try{const L=JSON.parse(localStorage.getItem('mes-traitements')||'null');if(L&&L.meds)S=L}catch(e){}
const PAL=['#d99a00','#1d5fd1','#3f9bc4','#c2527a','#2e8b57','#7a5af8','#e0663a','#5d6b7a'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pd=x=>{const[a,b,c]=x.split('-').map(Number);return new Date(a,b-1,c)};
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const add=(x,n)=>{const d=pd(x);d.setDate(d.getDate()+n);return ds(d)};
const diff=(a,b)=>Math.round((pd(a)-pd(b))/864e5);
const today=ds(new Date());
const fmt=(x,o)=>pd(x).toLocaleDateString('fr-FR',o||{weekday:'long',day:'numeric',month:'long'});
const short=x=>fmt(x,{day:'numeric',month:'short'});
const end=m=>add(m.start,m.days-1);
const hhmm=t=>t.replace(/^0/,'').replace(':','h').replace(/h00$/,'h');
let view=today,edit=null,confirmDel=false;try{view=sessionStorage.getItem('trt-view')||today}catch(e){}
function items(x){const out=[];for(const m of S.meds){if(x>=m.start&&x<=end(m))for(const t of m.times)out.push({m,t,key:x+'|'+m.id+'|'+t})}return out.sort((p,q)=>p.t<q.t?-1:p.t>q.t?1:0)}
function range(){let a=null,z=null;for(const m of S.meds){if(!a||m.start<a)a=m.start;const e=end(m);if(!z||e>z)z=e}if(a&&today<a)a=today;if(z&&today>z)z=today;return[a,z]}
function parseTimes(s){const out=[];for(const r of s.matchAll(/(\d{1,2})\s*[h:H.]?\s*(\d{2})?/g)){const h=+r[1],mi=+(r[2]||0);if(h<24&&mi<60)out.push(String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0'))}return[...new Set(out)].sort()}
function formHTML(m){const isNew=!m.id;return `<form id="f"><label for="fn">Nom du médicament ou du soin</label><input id="fn" required value="${esc(m.n||'')}" placeholder="Ex. Doliprane 1000 mg"><label for="fd">Consigne</label><textarea id="fd" rows="2" placeholder="Ex. 1 comprimé avec un verre d’eau">${esc(m.d||'')}</textarea><div class="row"><div><label for="fs">Premier jour</label><input type="date" id="fs" required value="${esc(m.start||today)}"></div><div><label for="fj">Durée (jours)</label><input type="number" id="fj" min="1" max="366" inputmode="numeric" required value="${m.days||7}"></div></div><label for="ft">Heures des prises</label><input id="ft" required value="${esc((m.times||['08:00']).map(hhmm).join(', '))}" placeholder="Ex. 8h, 13h, 20h"><p class="hint">Séparez les heures par des virgules. 1 mois ≈ 30 ou 31 jours.</p><p class="hint">Les rappels de l’iPhone ne se mettent pas à jour depuis cette appli : demandez à Claude de modifier les deux en même temps.</p><div class="acts"><button class="pill pri" type="submit">${isNew?'Ajouter':'Enregistrer'}</button><button class="pill" type="button" data-cancel>Annuler</button>${isNew?'':`<button class="pill del" type="button" data-del="${esc(m.id)}">${confirmDel?'Confirmer la suppression':'Supprimer'}</button>`}</div></form>`}
function render(){
 let h='<div class="wrap"><h1>Mes traitements</h1><p class="sub">Cochez chaque prise au fil de la journée.</p>';
 if(S.meds.length){
  const[a,z]=range();if(view<a||view>z)view=today;
  h+='<div class="strip">';
  for(let x=a;x<=z;x=add(x,1)){const it=items(x),dn=it.filter(i=>S.done[i.key]).length,p=it.length?Math.round(dn/it.length*100):0;
   h+=`<button class="chip${x===view?' sel':''}${x===today?' td':''}" data-day="${x}" aria-label="${fmt(x)}, ${dn} sur ${it.length}">${fmt(x,{weekday:'short'}).replace('.','')}<b style="--p:${p}"><span>${pd(x).getDate()}</span></b>${x===today?'auj.':fmt(x,{month:'short'}).replace('.','')}</button>`}
  h+='</div>';
  const it=items(view),dn=it.filter(i=>S.done[i.key]).length;
  h+=`<section class="day"><div class="dh"><button class="nav" data-go="-1" aria-label="Jour précédent">‹</button><div class="t"><h3>${view===today?'Aujourd’hui':fmt(view)}</h3><p>${view===today?fmt(view)+' · ':''}${dn} / ${it.length} prise${it.length>1?'s':''} faite${it.length>1?'s':''}</p></div><button class="nav" data-go="1" aria-label="Jour suivant">›</button></div>`;
  if(!it.length)h+='<p class="empty">Rien à prendre ce jour-là.</p>';
  let last='';for(const i of it){if(i.t!==last){h+=`<div class="slot">${hhmm(i.t)}</div>`;last=i.t}const on=!!S.done[i.key];
   h+=`<button class="dose${on?' on':''}" data-k="${esc(i.key)}" aria-pressed="${on}"><span class="dot" style="background:${esc(i.m.c)}"></span><span class="x"><strong>${esc(i.m.n)}</strong>${i.m.d?`<small>${esc(i.m.d)}</small>`:''}</span><span class="ck">${on?'✓':''}</span></button>`}
  if(view!==today)h+='<button class="pill" data-today style="margin:6px 0 10px">Revenir à aujourd’hui</button>';
  h+='</section>';
 }else h+='<p class="empty" style="padding-top:24px">Aucun traitement pour l’instant. Ajoutez le premier ci-dessous.</p>';
 h+='<h2>Mes médicaments</h2>';
 const list=[...S.meds].sort((p,q)=>(end(p)<today)-(end(q)<today)||(p.start<q.start?-1:1));
 for(const m of list){
  if(edit===m.id){h+=formHTML(m);continue}
  let tot=0,ok=0;for(let k=0;k<m.days;k++){const x=add(m.start,k);for(const t of m.times){tot++;if(S.done[x+'|'+m.id+'|'+t])ok++}}
  const fin=end(m)<today;
  h+=`<div class="bar${fin?' past':''}" style="--c:${esc(m.c)}"><span class="n"><span class="dot" style="background:${esc(m.c)}"></span>${esc(m.n)}</span><span class="c">${ok} / ${tot}</span><span class="track"><i style="width:${tot?ok/tot*100:0}%"></i></span><span class="m">${fin?'Terminé · ':''}Du ${short(m.start)} au ${short(end(m))} · ${m.times.map(hhmm).join(', ')}</span><button class="pill e" data-edit="${esc(m.id)}">Modifier</button></div>`}
 h+=edit==='new'?formHTML({}):'<button class="pill pri" data-new style="margin-top:16px">+ Ajouter un traitement</button>';
 h+='<p class="hint" style="margin-top:28px">En cas de doute sur une dose ou une durée, demandez à votre médecin ou pharmacien.</p></div>';
 root.innerHTML=h;
 const c=root.querySelector('.chip.sel');if(c)c.scrollIntoView({inline:'center',block:'nearest'});
 const f=document.getElementById('f');if(f)f.scrollIntoView({block:'nearest'});
}
function save(){S.t=Date.now();try{localStorage.setItem('mes-traitements',JSON.stringify(S))}catch(e){}}
function setView(x){view=x;try{sessionStorage.setItem('trt-view',x)}catch(e){}render()}
root.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.k){if(S.done[d.k])delete S.done[d.k];else S.done[d.k]=1;render();save();return}
 if(d.day)return setView(d.day);
 if(d.go)return setView(add(view,+d.go));
 if('today'in d)return setView(today);
 if(d.edit){edit=d.edit;confirmDel=false;return render()}
 if('new'in d){edit='new';return render()}
 if('cancel'in d){edit=null;return render()}
 if(d.del){if(!confirmDel){confirmDel=true;t.textContent='Confirmer la suppression';return}
  S.meds=S.meds.filter(m=>m.id!==d.del);for(const k in S.done)if(k.split('|')[1]===d.del)delete S.done[k];edit=null;confirmDel=false;render();save()}});
root.addEventListener('submit',e=>{e.preventDefault();
 const g=id=>document.getElementById(id).value.trim();
 const times=parseTimes(g('ft')),days=Math.max(1,Math.min(366,parseInt(g('fj'))||1));
 if(!g('fn')||!g('fs')||!times.length){document.getElementById(times.length?'fn':'ft').focus();return}
 const v={n:g('fn'),d:g('fd'),start:g('fs'),days,times};
 if(edit==='new'){S.meds.push({id:'m'+Date.now().toString(36),c:PAL[S.meds.length%PAL.length],...v})}
 else{const m=S.meds.find(x=>x.id===edit);if(m)Object.assign(m,v)}
 edit=null;render();save()});
render();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ds(new Date())!==today)location.reload()});
