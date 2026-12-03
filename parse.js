// Lecture d'une ordonnance (texte OCR) -> propositions de médicaments
const ORD=(()=>{
const NUMW={un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8,neuf:9,dix:10,onze:11,douze:12,quinze:15,vingt:20,trente:30};
const NW='(\\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|quinze|vingt|trente)';
const num=w=>/^\d+$/.test(w)?+w:NUMW[w.toLowerCase()];
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const BYN={1:['08:00'],2:['08:00','20:00'],3:['08:00','13:00','20:00'],4:['08:00','12:00','16:00','20:00'],5:['08:00','11:00','14:00','17:00','20:00'],6:['07:00','10:00','13:00','16:00','19:00','22:00']};
const byCount=n=>BYN[Math.max(1,Math.min(6,n))];
const FORMS='granules?|gouttes?|comprim[ée]s?|g[ée]lules?|sachets?|applications?|cuill[eè]res?|pulv[ée]risations?|bouff[ée]es?|doses?|ampoules?|suppositoires?|ovules?|patchs?|injections?|capsules?|pastilles?|unit[ée]s?|noisettes?';
const INSTR=new RegExp('(?:^|\\s)(?:'+NW+'\\s*(?:à\\s*\\d+\\s*)?(?:'+FORMS+')(?!\\p{L})|prendre(?!\\p{L})|faire(?!\\p{L})|appliquer(?!\\p{L})|mettre(?!\\p{L})|instiller(?!\\p{L})|1\\)|utiliser(?!\\p{L}))','iu');
const PACK=/\b(?:\d+|un|une|deux|trois)\s*(?:tubes?|flacons?|bo[iî]tes?|boites?|bo[iî]te|unit[ée]s?\s*de\s*vente|conditionnements?)\b|\bqsp\b.*$|\bnr\b/gi;
const SUPPLY=/compresses?|pansements?|seringues?|aiguilles?|bandelettes?|lancettes?|coton|s[ée]rum physiologique|thermom[eè]tre|bandes?\b|sparadrap/i;
const PRODUCT=/^(spray|compresses?|collyre|cr[eè]me|pommade|sirop|gel|solution|ampoules?|lotion|shampo|savon|bain de bouche|s[ée]rum|eau\b|patch|suppositoires?)\b/i;
const STOP=/^(docteur|dr\b|monsieur|madame|mademoiselle|mme\b|m\.|tel|tél|fax|rpps|adeli|finess|ordonnance|nancy|paris|sur rendez|www|cabinet|centre|clinique|h[oô]pital|chu\b|service|conventionn|honoraires|ancien|chef|m[ée]daille|laur[ée]at|membre|dipl[oô]m|sp[ée]cialiste|m[ée]decin|ophtalmolog|maladie|chirurgie|cardiolog|dermatolog|p[ée]diatr|gyn[ée]colog|g[ée]n[ée]raliste|neurolog|rhumatolog|\d{5}\b|n°)/i;
function clean(l){return l.replace(/^[^\p{L}\d(]+/u,'').replace(/^\d\s+(?=\d)/,'').replace(/(^|\s)(?<!\d\s)(?![àaÀAy])\p{L}(?=\s|$)/gu,'$1').replace(/\s+[|“”"=#~_*•·>]+\s*$/,'').replace(/\s{2,}/g,' ').trim()}
function isUpperWord(w){return w.length>=3&&/^[A-ZÀ-ÖØ-Ý][A-ZÀ-ÖØ-Ý0-9\-®']+$/.test(w)&&/[A-Z]{3}/.test(w.normalize('NFD').replace(/[̀-ͯ]/g,''))}
function startsItem(l){const w=l.split(/\s+/)[0];if(STOP.test(l))return false;if(/^\d\)/.test(l))return false;return isUpperWord(w)||PRODUCT.test(l)}
function duration(t){
 let m=t.match(new RegExp('(?:pendant|durant|pour|sur)\\s*'+NW+'\\s*(jours?|j\\b|semaines?|sem\\b|mois|heures?|h\\b)','i'))||t.match(new RegExp('\\b'+NW+'\\s*(jours?|j\\b|semaines?|mois)\\b','i'));
 if(!m)return null;const n=num(m[1]),u=m[2].toLowerCase();if(!n)return null;
 if(u.startsWith('h'))return Math.max(1,Math.round(n/24));if(u.startsWith('sem'))return n*7;if(u==='mois')return n*30;return n}
function times(t){
 const s=t.toLowerCase().replace(/apr[eè]s[- ]midi/g,' APM ');
 let m=s.match(new RegExp(NW+'\\s*(?:fois|x)\\s*(?:par|/)\\s*(?:jour|j\\b|24)'));if(m&&num(m[1]))return{t:byCount(num(m[1])),sure:true};
 m=s.match(/toutes les\s*(\d+)\s*h/);if(m&&+m[1]>0)return{t:byCount(Math.floor(24/+m[1])),sure:true};
 const sl=[];if(/\bmatin\b|petit[- ]d[ée]jeuner|au r[ée]veil/.test(s))sl.push('08:00');if(/\bmidi\b|d[ée]jeuner\b/.test(s.replace(/petit[- ]d[ée]jeuner/g,'')))sl.push('13:00');if(/ APM |go[uû]ter/.test(s))sl.push('16:00');if(/\bsoir\b|d[iî]ner/.test(s))sl.push('20:00');if(/coucher/.test(s))sl.push('22:00');
 if(sl.length)return{t:sl,sure:true};
 m=s.match(new RegExp(NW+'\\s*(?:fois|x)\\b'));if(m&&num(m[1]))return{t:byCount(num(m[1])),sure:false};
 if(/par jour|\/\s*j\b|quotidien|chaque jour|tous les jours/.test(s))return{t:['08:00'],sure:true};
 return{t:['08:00'],sure:false}}
function splitName(first){
 let l=first.replace(PACK,' ').replace(/\s{2,}/g,' ').trim();
 const m=l.match(INSTR);
 if(m&&m.index>2){return[l.slice(0,m.index).trim(),l.slice(m.index).trim()]}
 return[l,'']}
function prettyName(n){return n.replace(/\b([A-ZÀ-ÖØ-Ý]{2,})(\d)/g,'$1 $2').replace(/(\d)(CH|DH|MG|ML)\b/gi,'$1 $2').replace(/\b[A-ZÀ-ÖØ-Ý][A-ZÀ-ÖØ-Ý'\-]{2,}\b/g,w=>w.charAt(0)+w.slice(1).toLowerCase()).replace(/\b(Ch|Dh|Mg|Ml)\b/g,x=>x==='Mg'||x==='Ml'?x.toLowerCase():x.toUpperCase()).trim()}
function phaseLabel(t,i){if(/avant|pr[ée][- ]?op/i.test(t))return'avant l’opération';if(/apr[eè]s|post[- ]?op/i.test(t))return'après l’opération';return'étape '+(i+1)}
function parse(text){
 const raw=String(text||'').split(/\r?\n/).map(clean).filter(l=>l.length>1);
 const out={doctor:'',patient:'',date:'',items:[]};
 let start=0;
 raw.forEach((l,i)=>{let m;
  if(!out.doctor&&(m=l.match(/\b(?:docteur|dr\.?)\s+([A-ZÀ-Ý][\p{L}\-']+(?:\s+[A-ZÀ-Ý][\p{L}\-']+){0,2})/iu)))out.doctor='Dr '+m[1].replace(/\b([A-ZÀ-Ý])([A-ZÀ-Ý\-']+)\b/g,(a,b,c)=>b+c.toLowerCase());
  if((m=l.match(/\b(monsieur|madame|mademoiselle|mme|enfant)\s+(.+)/i))&&i<raw.length*0.7){out.patient=m[2].trim();start=Math.max(start,i+1)}
  if((m=l.match(new RegExp('(\\d{1,2})\\s*(?:er)?\\s+('+MOIS.join('|')+')\\s+(\\d{4})','i')))&&i<raw.length*0.7){out.date=m[1]+' '+m[2].toLowerCase()+' '+m[3];start=Math.max(start,i+1)}
  if((m=l.match(/\b(\d{1,2})[\/.](\d{1,2})[\/.](\d{2,4})\b/))&&!out.date&&i<raw.length*0.7&&!/t[ée]l|fax/i.test(l)){out.date=m[0];start=Math.max(start,i+1)}
 });
 const blocks=[];let cur=null;
 for(let i=start;i<raw.length;i++){const l=raw[i];
  if(/^(?:docteur|dr\.?)\s/i.test(l)&&blocks.length)break;
  const sur=out.doctor.split(' ').pop();if(blocks.length&&sur&&sur.length>2&&new RegExp('\\b'+sur+'\\b','i').test(l)&&l.split(/\s+/).length<6)break;
  if(startsItem(l)){cur={first:l,rest:[]};blocks.push(cur)}
  else if(cur)cur.rest.push(l)}
 for(const b of blocks){
  let[name,tail]=splitName(b.first);
  name=prettyName(name.replace(/[,:;\-]+$/,''));
  let body=[tail,...b.rest].join(' ').replace(PACK,' ').replace(/\s+(tube|flacon|boîte)s?\s*$/i,'').replace(/\s{2,}/g,' ').trim();
  const parts=body.split(/\b(?:\d\)\s*)?puis\b[,\s]*/i).map(s=>s.replace(/^\d\)\s*/,'').trim()).filter(Boolean);
  const common=parts.length>1?parts.slice(1).join(' ').match(/(?:à laisser|à avaler|à prendre|au cours|pendant les repas|à jeun|sous la langue)[^.]*$/i):null;
  const phases=parts.length>1&&parts.filter(p=>duration(p)).length>=2?parts:[body];
  let off=0;
  phases.forEach((p,i)=>{const d=duration(p),tm=times(p),supply=SUPPLY.test(name)&&!/\bfois\b|matin|soir|par jour/i.test(body);
   let cons=p.replace(/^\d\)\s*/,'').replace(/^prendre\s+/i,'').trim();
   if(phases.length>1&&common&&i===0&&!cons.includes(common[0]))cons+=' ('+common[0].trim()+')';
   cons=cons.charAt(0).toUpperCase()+cons.slice(1);
   const warn=[];if(!d)warn.push('Durée non trouvée sur l’ordonnance');if(!tm.sure)warn.push('Heures à vérifier');
   out.items.push({on:!supply,n:phases.length>1?name+' ('+phaseLabel(p,i)+')':name,d:cons,off,days:d||7,times:tm.t,warn,supply});
   off+=d||0});
 }
 return out}
return{parse,duration,times}})();
if(typeof module!=='undefined')module.exports=ORD;
