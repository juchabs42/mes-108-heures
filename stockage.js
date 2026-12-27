// Enregistre les séances dans ce navigateur. Rien n'est envoyé sur Internet.
{
const CLE='mes108heures.v1',L=new Set();
const lire=()=>{const t=localStorage.getItem(CLE);if(!t)return{};try{const o=JSON.parse(t);if(o&&typeof o==='object'&&!Array.isArray(o))return o}catch{}localStorage.setItem(CLE+'.illisible',t);return{}};
const ecrire=o=>{localStorage.setItem(CLE,JSON.stringify(o));L.forEach(f=>f())};
const meta={fromCache:false,hasPendingWrites:false};
const snap=(o,p)=>({id:p.split('/').pop(),exists:p in o,data:()=>o[p],metadata:meta});
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const ecoute=f=>{L.add(f);setTimeout(f,0);return()=>L.delete(f)};
const doc=p=>({
  set:async d=>{const o=lire();o[p]=d;ecrire(o);navigator.storage?.persist?.().catch(()=>{})},
  delete:async()=>{const o=lire();delete o[p];ecrire(o)},
  onSnapshot:f=>ecoute(()=>f(snap(lire(),p)))});
const db={doc,collection:c=>({doc:i=>doc(c+'/'+(i||nid())),onSnapshot:f=>ecoute(()=>{const o=lire();f({docs:Object.keys(o).filter(p=>p.startsWith(c+'/')).sort().map(p=>snap(o,p)),metadata:meta})})})};
addEventListener('storage',e=>{if(e.key===CLE)L.forEach(f=>f())});
// iPhone et iPad : menu de partage. Ailleurs : fichier enregistré dans les téléchargements,
// car sur certains téléphones Android le partage n'arrive pas jusqu'à Gmail ou au lecteur PDF.
const android=/Android/i.test(navigator.userAgent),ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const partageable=()=>{try{return !!navigator.canShare?.({files:[new File(['x'],'x.pdf',{type:'application/pdf'})]})}catch{return false}};
const save=async({filename,data},partager=ios||stock.partager)=>{
  const f=new File([data],filename,{type:data.type});
  if(partager&&navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}
  const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),600000)};
const ok=()=>{try{localStorage.setItem(CLE+'.test','1');localStorage.removeItem(CLE+'.test');return true}catch{return false}};
// Récapitulatif transmis par lien : les données sont dans l'adresse, après le #, et ne sont jamais envoyées au site.
const b64=u=>{let t='';for(const x of u)t+=String.fromCharCode(x);return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const flux=async(u,F)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(F)).arrayBuffer());
const lien=async o=>{let u=new TextEncoder().encode(JSON.stringify(o)),m='j';try{u=await flux(u,new CompressionStream('deflate-raw'));m='z'}catch{}return location.origin+location.pathname+'#recap='+m+b64(u)};
const H=location.hash.match(/^#recap=([zj])([\w-]+)$/);let V=null;
const TY=['apc','parents','concert','suivi','fcont','anim','conseil'],tx=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const ouvrir=async()=>{let u=Uint8Array.from(atob(H[2].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));if(H[1]==='z')u=await flux(u,new DecompressionStream('deflate-raw'));
  const o=JSON.parse(new TextDecoder().decode(u)),d={},c={};if(!Number.isInteger(o.a)||!Array.isArray(o.s))throw 0;
  ['apc','equipe','form','conseil'].forEach((k,i)=>{const n=o.c?.[i];if(Number.isFinite(n)&&n>=0&&n<=200)c[k]=n});
  d['reglages/app']={nom:tx(o.n,80),ecole:tx(o.e,120),cibles:c};
  o.s.slice(0,1000).forEach((x,i)=>{if(Array.isArray(x)&&TY[x[0]]&&/^\d{4}-\d\d-\d\d$/.test(x[1])&&Number.isInteger(x[2])&&x[2]>0&&x[2]<=1440)d['seances/lien'+String(i).padStart(4,'0')]={type:TY[x[0]],date:x[1],min:x[2],objet:tx(x[3],120),note:tx(x[4],2000)}});
  return{annee:o.a,detail:o.d!==0,donnees:d}};
const nonvu=async()=>{throw Error('lecture')};
const dbvue=()=>{const o=V.donnees;return{doc:p=>({set:nonvu,delete:nonvu,onSnapshot:f=>ecoute(()=>f(snap(o,p)))}),collection:c=>({doc:()=>({set:nonvu,delete:nonvu}),onSnapshot:f=>ecoute(()=>f({docs:Object.keys(o).filter(p=>p.startsWith(c+'/')).map(p=>snap(o,p)),metadata:meta}))})}};
if(H)document.documentElement.classList.add('vue');
addEventListener('hashchange',()=>{if(location.hash.startsWith('#recap='))location.reload()});
const base=async()=>{if(!H)return ok()?db:null;try{V??=await ouvrir()}catch{document.documentElement.classList.add('vuenon');return null}stock.vue=V;return dbvue()};
window.claude={use:async n=>n==='db'?base():n==='downloads'?{save}:null};
window.stock={lire,ecrire,save,CLE,android,partageable,partager:false,vue:null,lien,TY};
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
