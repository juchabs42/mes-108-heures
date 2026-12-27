{
const $=i=>document.getElementById(i),K=stock.CLE+'.sauvegarde';
if(document.documentElement.classList.contains('vue')){
  $('vpdf').onclick=async()=>{if($('pdf').disabled)return;await $('pdf').onclick();$('vmsg').textContent=$('pdfmsg').textContent};
  $('vfin').onclick=()=>{location.replace(location.pathname)};
  $('vcopie').onclick=()=>{const v=stock.vue;if(!v)return;try{const o=stock.lire(),an=d=>+d.slice(0,4)-(+d.slice(5,7)>=9?0:1);
    if(Object.entries(o).some(([p,d])=>p.startsWith('seances/')&&an(d.date)===v.annee)){$('vmsg').textContent='Cet appareil contient déjà des séances pour cette année. Rien n’a été copié, pour éviter les doublons.';return}
    stock.ecrire({...v.donnees,...o,'reglages/app':{...v.donnees['reglages/app'],...o['reglages/app']}});$('vmsg').textContent='Séances copiées. Fermez ce récapitulatif pour les voir.'}catch{$('vmsg').textContent='La copie n’a pas abouti.'}};
  const nul=()=>{$('vt').textContent='Lien incomplet';$('vx').textContent='Ce lien a été coupé ou modifié. Demandez un nouvel envoi du mail.'};
  if(document.documentElement.classList.contains('vuenon'))nul();else new MutationObserver((_,m)=>{if(document.documentElement.classList.contains('vuenon')){nul();m.disconnect()}}).observe(document.documentElement,{attributes:true})}
if(stock.android){$('fich').removeAttribute('accept');$('pdf').textContent='Enregistrer le PDF dans le téléphone';
  $('autre').hidden=false;(async()=>{const u=navigator.userAgentData,h=u?.getHighEntropyValues?await u.getHighEntropyValues(['platformVersion','model','fullVersionList']).catch(()=>null):null,q=await navigator.storage?.estimate?.().catch(()=>null),nav=(h?.fullVersionList||[]).filter(b=>!/not|chromium/i.test(b.brand)).map(b=>b.brand+' '+b.version).join(', ')||(navigator.userAgent.match(/(XiaoMi\/MiuiBrowser|OPR|SamsungBrowser|Firefox|Chrome)\/[\d.]+/)||['navigateur inconnu'])[0];
   $('infos').textContent='Infos pour le dépannage : '+[h?.model,h?.platformVersion&&'Android '+h.platformVersion,nav,matchMedia('(display-mode:standalone)').matches?'appli installée':'ouverte dans le navigateur',q?.quota&&'espace pour l’appli : '+Math.round(q.quota/1048576)+' Mo'].filter(Boolean).join(' ; ')})();
  if(stock.partageable()){$('pdfpart').hidden=false;$('pdfpart').onclick=async()=>{if($('pdf').disabled)return;stock.partager=true;try{await $('pdf').onclick()}finally{stock.partager=false}}}}
const quand=()=>{let d=null;try{d=localStorage.getItem(K)}catch{}$('savdate').textContent=d?'Dernière sauvegarde : '+new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})+'.':'Aucune sauvegarde pour le moment.'};
const bon=(p,d)=>d&&typeof d==='object'&&(p==='reglages/app'||(/^seances\/[\w-]+$/.test(p)&&/^\d{4}-\d\d-\d\d$/.test(d.date)&&d.min>0&&d.min<=1440&&typeof d.type==='string'));
$('sav').onclick=async()=>{try{const j=new Date(),n='sauvegarde-108-heures-'+j.getFullYear()+'-'+String(j.getMonth()+1).padStart(2,'0')+'-'+String(j.getDate()).padStart(2,'0')+'.json';
  await stock.save({filename:n,data:new Blob([JSON.stringify({appli:'mes-108-heures',donnees:stock.lire()})],{type:'application/json'})});
  localStorage.setItem(K,j.toISOString());quand();$('savmsg').textContent=stock.android?'La sauvegarde doit arriver dans le dossier Téléchargements du téléphone. Vérifiez qu’elle y est, puis envoyez-la-vous par mail.':'Sauvegarde créée. Gardez ce fichier, par exemple en vous l’envoyant par mail.'}
  catch(e){$('savmsg').textContent=e?.name==='AbortError'?'Sauvegarde annulée.':'La sauvegarde n’a pas abouti. Réessayez.'}};
$('rest').onclick=()=>$('fich').click();
$('fich').onchange=async()=>{const f=$('fich').files[0];if(!f)return;try{const o=JSON.parse(await f.text());if(o.appli!=='mes-108-heures')throw 0;
  const e=Object.entries(o.donnees).filter(([p,d])=>bon(p,d));stock.ecrire({...stock.lire(),...Object.fromEntries(e)});
  $('savmsg').textContent=e.filter(([p])=>p.startsWith('seances/')).length+' séances récupérées.'}catch{$('savmsg').textContent='Ce fichier n’est pas une sauvegarde de cette appli.'}$('fich').value=''};
quand();
}
