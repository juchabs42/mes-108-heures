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
window.claude={use:async n=>n==='db'?(ok()?db:null):n==='downloads'?{save}:null};
window.stock={lire,ecrire,save,CLE,android,partageable,partager:false};
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
