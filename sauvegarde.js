{
const $=i=>document.getElementById(i),K=stock.CLE+'.sauvegarde';
if(stock.android){$('fich').removeAttribute('accept');$('pdf').textContent='Enregistrer le PDF dans le téléphone';
  if(stock.partageable()){$('pdfpart').hidden=false;$('pdfpart').onclick=async()=>{if($('pdf').disabled)return;stock.partager=true;try{await $('pdf').onclick()}finally{stock.partager=false}}}}
const quand=()=>{let d=null;try{d=localStorage.getItem(K)}catch{}$('savdate').textContent=d?'Dernière sauvegarde : '+new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})+'.':'Aucune sauvegarde pour le moment.'};
const bon=(p,d)=>d&&typeof d==='object'&&(p==='reglages/app'||(/^seances\/[\w-]+$/.test(p)&&/^\d{4}-\d\d-\d\d$/.test(d.date)&&d.min>0&&d.min<=1440&&typeof d.type==='string'));
$('sav').onclick=async()=>{try{const j=new Date(),n='sauvegarde-108-heures-'+j.getFullYear()+'-'+String(j.getMonth()+1).padStart(2,'0')+'-'+String(j.getDate()).padStart(2,'0')+'.json';
  await stock.save({filename:n,data:new Blob([JSON.stringify({appli:'mes-108-heures',donnees:stock.lire()})],{type:'application/json'})});
  localStorage.setItem(K,j.toISOString());quand();$('savmsg').textContent=stock.android?'Sauvegarde enregistrée dans le dossier Téléchargements du téléphone. Envoyez-la-vous par mail pour ne pas la perdre.':'Sauvegarde créée. Gardez ce fichier, par exemple en vous l’envoyant par mail.'}
  catch(e){$('savmsg').textContent=e?.name==='AbortError'?'Sauvegarde annulée.':'La sauvegarde n’a pas abouti. Réessayez.'}};
$('rest').onclick=()=>$('fich').click();
$('fich').onchange=async()=>{const f=$('fich').files[0];if(!f)return;try{const o=JSON.parse(await f.text());if(o.appli!=='mes-108-heures')throw 0;
  const e=Object.entries(o.donnees).filter(([p,d])=>bon(p,d));stock.ecrire({...stock.lire(),...Object.fromEntries(e)});
  $('savmsg').textContent=e.filter(([p])=>p.startsWith('seances/')).length+' séances récupérées.'}catch{$('savmsg').textContent='Ce fichier n’est pas une sauvegarde de cette appli.'}$('fich').value=''};
quand();
}
