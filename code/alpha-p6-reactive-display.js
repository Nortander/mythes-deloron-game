(() => {
 'use strict';const rt=AlphaP6Runtime;
 const acquiredCraig="[Insensible] [Rempart] [Vigilance] [Initiative] Pour chaque faction représentée dans votre deck de départ, gagne définitivement 1 ATK. Chaque fois que Craig Un'Shallach inflige des dégâts à un serviteur adverse, applique à ce serviteur et aux serviteurs directement adjacents [Pestilence]. Une attaque portée par Craig Un'Shallach à un serviteur déjà affecté par [Pestilence] accroît de 1 les dégâts périodiques de l'effet.";
 const ringText="Bénéficie de l'Anneau des ombres, qui octroie les capacités [Vigilance] et [Rempart]. À la mort de ce serviteur, une « Ombre » apparaît à sa place. Détruire l'« Ombre » voleuse de l'anneau permet à votre adversaire de récupérer le précieux bijou.";
 const statuses=batch03DynamicStatusTexts;batch03DynamicStatusTexts=function(fc){
  const lines=statuses(fc);
  for(const n of new Set((fc?.p6ShanRemedies||[]).filter(e=>e.remaining>0).map(e=>e.remaining)))lines.push("Bénéficie de Remède de Shan ("+n+" tour(s) restant(s)) : récupère 2 PDV à chacun de vos débuts de tour, tant que dure l'effet.");
  if(fc?.dataset.p6ShadowRing==='1')lines.push(ringText);return [...new Set(lines)];
 };
 const previewData=batch03PreviewCardData;batch03PreviewCardData=function(id,data,context={}){
  const fc=context.sourceElement;const input=id==='EN000015'&&fc?.dataset.p6CraigPestilence==='1'?{...data,cap:acquiredCraig,detail:acquiredCraig}:data;const view=fc&&['DIV000019','EN000015'].includes(id)?{...input,atk:Number(fc.dataset.atk),pdv:Number(fc.dataset.pdv)}:input;return previewData(id,view,context);
 };
 const display=getRuntimeCardDisplayModel;getRuntimeCardDisplayModel=function(card,player,context={}){
  const value=display(card,player,context),fc=typeof card==='string'?context.sourceElement:card,count=Number(fc?.dataset?.batch06Disease||0);
  return {...value,keywords:[...new Set([...(value.keywords||[]),...(count>0?['Pestilence']:[])])],runtime:{...value.runtime,p6Disease:count}};
 };
 const tooltips=buildCanonicalCardTooltips;buildCanonicalCardTooltips=function(model,context){
  const value=tooltips(model,context),count=Number(model?.runtime?.p6Disease||0);
  if(count>0){const tip=value.right.find(t=>t.title.toLocaleLowerCase('fr-FR')==='pestilence');if(tip)tip.body+=' Dégâts périodiques actuels : '+count+'.';}return value;
 };
 function stats(fc){
  if(!fc?.dataset)return;
  fc.classList.toggle('p6-positive-atk',fc.dataset.id==='DIV000019'?Number(fc.dataset.atk)>0:fc.dataset.id==='EN000015'&&Number(fc.dataset.atk)>3);
  fc.classList.toggle('p6-positive-health',fc.dataset.id==='DIV000019'&&Number(fc.dataset.pdv)>0);
 }
 for(const name of ['batch03UpdateStats','batch05SetStats']){
  const original=name==='batch03UpdateStats'?batch03UpdateStats:batch05SetStats,wrapped=function(fc,...args){const result=original(fc,...args);stats(fc);return result;};
  if(name==='batch03UpdateStats')batch03UpdateStats=wrapped;else batch05SetStats=wrapped;
 }
 const damage=applyDamage;applyDamage=async function(fc,...args){const result=await damage(fc,...args);stats(fc);return result;};
 const heal=applyHeal;applyHeal=function(fc,...args){const result=heal(fc,...args);stats(fc);return result;};
 const preview=buildCanonicalCardPreview;buildCanonicalCardPreview=function(id,context={}){
  let html=preview(id,context);const fc=context.sourceElement;
  if(fc?.dataset.id===id){const atk=id==='DIV000019'?Number(fc.dataset.atk)>0:id==='EN000015'&&Number(fc.dataset.atk)>3,hp=id==='DIV000019'&&Number(fc.dataset.pdv)>0;html=html.replace('canonical-card-preview ','canonical-card-preview '+(atk?'p6-positive-atk ':'')+(hp?'p6-positive-health ':''));}return html;
 };
 const previousShan=new WeakMap();let updating=false;const passives=syncBatch05Passives;syncBatch05Passives=function(...args){
  const result=passives(...args);if(updating)return result;updating=true;
  try{for(const p of [player1,player2].filter(Boolean)){
   const n=livingServantCardsForPlayer(p).filter(fc=>fc.dataset.id==='H000038').length,before=previousShan.get(p);previousShan.set(p,n);
   if(before!==undefined&&before!==n)renderPlayerHand(p,{faceUp:p.key===currentPlayer,preserveLayout:true});
   livingServantCardsForPlayer(p).filter(fc=>['DIV000019','EN000015'].includes(fc.dataset.id)).forEach(stats);
  }}finally{updating=false;}return result;
 };
 rt.reactiveDisplay={stats,acquiredCraig,ringText};
})();