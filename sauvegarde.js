{
const $=i=>document.getElementById(i),K=stock.CLE+'.sauvegarde';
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
