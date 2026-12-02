(() => {
 'use strict';
 const rt=AlphaP6Runtime,tracked=new Set(['R000009','R000010','R000028','R000029','R000030','R000031']);let previewContext=null;
 const baseVector=id=>productionInitialVector(supplyDefinition(id)?.production);
 const physical=(id,context={})=>{
  const el=context.sourceElement,wrapper=el?.closest?.("[data-occurrence-id]"),owner=playerState(el?.dataset.player||wrapper?.dataset.sourceOwner||context.player||context.playerId);
  const instance=el?.dataset.supplyInstance?supplyInstanceById(owner,el.dataset.supplyInstance):null;
  const occurrence=context.handOccurrenceId||context.occurrenceId||wrapper?.dataset.occurrenceId||el?.dataset.handOccurrence||el?.dataset.p6PhysicalOccurrence||instance?.p6PhysicalId||instance?.instanceId;
  return {el,owner,instance,bonus:Number(rt.skerg?.properties.get(occurrence)?.bonus||0)};
 };
 function vectorFor(id,context={}){
  const found=physical(id,context);
  if(found.instance)return {...found,vector:{...batch14CEffectiveSupplyProduction(found.owner,found.instance)}};
  if(found.bonus){const vector={...baseVector(id)},resource=id==='R000009'?'fer':id==='R000010'?'aria':'nourriture';vector[resource]=Number(vector[resource]||0)+found.bonus;return {...found,vector};}
  return {...found,vector:null};
 }
 function renderVector(id,vector,context){
  if(id==='R000028'&&Number(vector.nourriture||0)===0){
   const cls=productionValueClass('negative'),icon=GH+'/icones/'+RESOURCE_ICONS.nourriture+'.png';
   return context==='board'?'<div class="board-supply-production-grid" data-resource-count="1"><span class="board-supply-resource-token"><img src="'+icon+'"><span class="'+cls+'">0</span></span></div>':'<div class="fc-appro-res resource-vector-token"><img src="'+icon+'"><span class="'+cls+'">0</span></div>';
  }
  return renderResourceVectorTokens(vector,{context,baseVector:baseVector(id)});
 }
 const project=projectSupplyInstanceToDom;
 projectSupplyInstanceToDom=function(player,instance,fc){
  const result=project(player,instance,fc);if(!tracked.has(instance?.cardId))return result;
  const target=fc||findSupplyInstanceElement(player,instance);if(!target)return result;
  const html=renderVector(instance.cardId,batch14CEffectiveSupplyProduction(player,instance),'board');
  const current=[...target.children].find(n=>n.matches('.board-supply-production-grid,.fc-appro-res-wrap,.fc-appro-res'));
  if(current&&html){const template=document.createElement('template');template.innerHTML=html;current.replaceWith(template.content.firstElementChild);}return result;
 };
 const preview=buildCanonicalCardPreview;buildCanonicalCardPreview=function(id,context={}){const old=previewContext;previewContext=context;try{return preview(id,context);}finally{previewContext=old;}};
 const cost=renderCostHTML;renderCostHTML=function(id,player,context={}){
  if(!tracked.has(id))return cost(id,player,context);
  const data=vectorFor(id,{...(previewContext||{}),...context,player});
  return data.vector?renderVector(id,data.vector,previewContext?'zoom':'hand'):cost(id,player,context);
 };
 const model=getRuntimeCardDisplayModel;getRuntimeCardDisplayModel=function(card,player,context={}){
  const value=model(card,player,context);if(!tracked.has(value.id))return value;
  const data=vectorFor(value.id,{...context,player});
  return {...value,runtime:{...value.runtime,p6Production:data.vector,p6SkergBonus:data.bonus,
   p6HarvestCycle:value.id==='R000028'?!!data.instance?.productionState?.p6Harvest?.active:false,
   p6DruidWatch:value.id==='R000028'&&!!data.instance&&livingServantCardsForPlayer(data.owner).some(fc=>fc.dataset.id==='EDG000008'&&canResolveServantAbility(fc,{triggerType:'passive'}))}};
 };
 const tips=buildCanonicalCardTooltips;buildCanonicalCardTooltips=function(value,context){
  const output=tips(value,context),runtime=value?.runtime||{},add=(title,body)=>{if(!output.right.some(t=>t.title.toLocaleUpperCase('fr-FR')===title))output.right.push({kind:'ability',title,body,order:5});};
  if(runtime.p6SkergBonus>0)add('LABEUR SKERG',"La production de cette carte est accrue par le travail d'un Esclave Skerg.");
  if(runtime.p6DruidWatch)add('VEILLE DRUIDIQUE',"La magie druidique encourage la croissance des végétaux, même au plus fort de l'Hiver, et assure une production minimale de 1.");
  if(runtime.p6HarvestCycle)add('EN CROISSANCE',"Après avoir atteint un seuil critique, la production de Nourriture se régénère lentement.");
  if(value?.id==='R000031'&&Number(runtime.p6Production?.lenya||0)>=2)add('SACRIFICES APPRÉCIÉS','Zarrach semble apprécier vos offrandes : le Lenya pousse plus vite !');
  return output;
 };
 rt.supplyDisplay={physical,vectorFor,renderVector};
})();