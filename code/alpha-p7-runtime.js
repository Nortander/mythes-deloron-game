import {installPartCardPresentation} from './part-card-presentation.js';
import {installP7Dependencies} from './alpha-p7-dependencies.js';
import {P7_DEPENDENCY_COSTS,structuredDependencyCost} from './alpha-p7-dependency-costs.js';
import {sartariusCreationPlan,lordKnightOwnBonus,chooseProducedResource,createOccurrenceBonuses} from './alpha-p7-card-rules.js';
const data=window.AlphaP7Cards;
const initialProduction=id=>id==='R000021'?{soul:5}:id==='R000027'?{soul:2}:productionInitialVector(supplyDefinition(id)?.production);
if(!data)throw Error('P7_SOURCE_DATA_MISSING');
for(const id of Object.keys(data.cards))if(CARDS_DATA[id])throw Error('P7_DUPLICATE_CARD: '+id);
Object.assign(CARDS_DATA,data.cards);
for(const id of Object.keys(P7_DEPENDENCY_COSTS)){if(getCanonicalCostDefinition(id))throw Error('P7_DEPENDENCY_ALREADY_STRUCTURED: '+id);const cost=structuredDependencyCost(id,COST_RESOURCE_ORDER);EXTRA_CARD_COST_DEFINITIONS[id]=createCostDefinition(cost.total,cost.allowedForTotal,cost.requirements,cost.conditions);}
for(const[id,cost]of Object.entries(data.costs))EXTRA_CARD_COST_DEFINITIONS[id]=createCostDefinition(cost.total,cost.allowedForTotal,cost.requirements,cost.conditions);
const properties=createOccurrenceBonuses(),events=[],auraMembers=new Set(['H000040','H000041','H000042','H000043','H000044','H000045']);
const rt=window.AlphaP7={properties,events,ready:new Set(),source:data.source};
const living=p=>livingServantCardsForPlayer(playerState(p));
const record=(type,detail={})=>{const event={type,turn:turnSequence,...detail};events.push(event);return event;};
const propertyOf=fc=>properties.get(fc?.dataset?.p7PhysicalOccurrence||fc?.dataset?.instance||fc?.dataset?.supplyInstance);
const ownBonus=fc=>{const p=propertyOf(fc);if(!p)return{atk:0,pdvMax:0};const lord=fc.dataset.id==='H000044'?lordKnightOwnBonus(p.lordGains):{atk:0,pdvMax:0};return{atk:p.atk+lord.atk,pdvMax:p.pdvMax+lord.pdvMax};};
rt.usesStatLayer=fc=>auraMembers.has(fc?.dataset.id)||!!propertyOf(fc);
const originalBase=batch05BaseStat;
batch05BaseStat=function(fc,key){return originalBase(fc,key)+Number(ownBonus(fc)[key]||0);};
const passive=batch05PassiveBuffFor;
batch05PassiveBuffFor=function(fc){const result=passive(fc);if(auraMembers.has(fc?.dataset.id)){
 const sources=living(fc.dataset.player).filter(s=>s!==fc&&s.dataset.id==='H000039'&&canResolveServantAbility(s,{triggerType:'passive'}));
 if(sources.length){result.atk+=sources.length;result.pdvMax+=sources.length;result.sources.push(...sources.map(()=> 'H000039'));}
 }return result;};
rt.onAttackCommitted=(attacker,target)=>{
 if(target?.dataset.id!=='H000040'||!isBatch03UndeadServant(attacker)||!canResolveServantAbility(target,{triggerType:'damage-received'}))return;
 const result=applyBatch03DivineWrath(attacker,playerState(target.dataset.player),{sourceCardId:'H000040',sourceInstanceId:target.dataset.instance,reason:'urias-attacked-by-undead'});
 if(result?.success!==false)pulseBatch03Ability(target,'p7-urias-punishment');record('urias-punishment',{source:targetSummary(target),target:targetSummary(attacker),result});
};
const reduction=adjustBatch03IncomingDamage;
adjustBatch03IncomingDamage=function(fc,amount){const result=reduction(fc,amount);return fc?.dataset.id==='H000040'?Math.max(0,result-1):result;};
rt.onCemeteryTransfer=(fc,owner)=>{
 if(fc.p7CemeteryNotified)return;fc.p7CemeteryNotified=true;
 if(fc.dataset.type!=='appro'&&/^H0000(?:39|4[0-5])$/.test(fc.dataset.id)){
  for(const lord of living(fc.dataset.player).filter(s=>s!==fc&&s.dataset.id==='H000044'&&canResolveServantAbility(s,{triggerType:'allied-death'}))){
   const property=properties.ensure(lord.dataset.p7PhysicalOccurrence||lord.dataset.instance,'H000044');const before=lordKnightOwnBonus(property.lordGains);property.lordGains++;
   const after=lordKnightOwnBonus(property.lordGains);if(after.atk!==before.atk||after.pdvMax!==before.pdvMax)pulseBatch03Ability(lord,'p7-order-death');record('order-permanent-gain',{instance:lord.dataset.instance,gains:property.lordGains,ownBonus:after});
  }
 }
 const killer=fc._killer;if(isBatch03UndeadServant(fc)&&killer?.isConnected&&!killer.dataset.dead&&killer.dataset.id==='H000040'&&canResolveServantAbility(killer,{triggerType:'destroy'})){
  const healed=applyHeal(killer,2);if(healed.success)pulseBatch03Ability(killer,'p7-urias-heal');record('urias-kill-heal',{target:targetSummary(killer),healed});
 }
 const identity=fc.dataset.p7PhysicalOccurrence||fc.dataset.instance||fc.dataset.supplyInstance;
 if(properties.get(identity)&&owner?.graveyard?.length){properties.alias(fc.dataset.instance||fc.dataset.supplyInstance,identity);batch15EAssignZoneIdentity(owner,'graveyard',owner.graveyard.length-1,{cardId:fc.dataset.id,occurrenceId:identity,originalOwnerId:fc.dataset.batch15eOriginalOwner||owner.key});}
 syncBatch05Passives();
};
const start=applyStartTurnServantAbilities;
applyStartTurnServantAbilities=async function(player){const result=await start(player),p=playerState(player);
 for(const source of living(p).filter(fc=>['H000039','H000045'].includes(fc.dataset.id)&&canResolveServantAbility(fc,{triggerType:'start-turn'}))){
  const marker=p.key+':'+turnSequence;if(source.dataset.p7Start===marker)continue;source.dataset.p7Start=marker;
  if(source.dataset.id==='H000039'){
   const plan=sartariusCreationPlan({handFree:Math.max(0,MAX_HAND-p.hand.length),boardFree:qs(playerZoneSelector(p,'servants')).querySelectorAll('.slot').length,random:gameRandom});
   if(!plan.some(c=>c.zone!=='refused')){record('sartarius-no-capacity',{source:source.dataset.instance,plan});continue;}
   await AlphaP6Presentation.pulse(source,'hum',{event:'p7-sartarius'});const created=[];
   for(const c of plan){if(c.zone==='refused'){created.push({...c,success:false});continue;}if(c.zone==='hand'){const success=addCardToHand(p,c.id,{refresh:true});created.push({...c,success,occurrenceId:success?batch03HandOccurrenceAt(p,p.hand.length-1):null});}
    else created.push({...c,...await summonBatch03Servant(p,c.id,{sourceCardId:'H000039',sourceInstanceId:source.dataset.instance})});}
   syncBatch05Passives();record('sartarius-created',{source:source.dataset.instance,created});
  }else{
   const candidates=living(p).filter(fc=>Number(fc.dataset.pdv)<Number(fc.dataset.pdvMax));if(!candidates.length)continue;
   const target=candidates.length===1?candidates[0]:candidates[Math.floor(gameRandom()*candidates.length)];await AlphaP6Presentation.pulse(source,'hum',{event:'p7-order-heal'});
   const healed=applyHeal(target,2);record('order-start-heal',{source:source.dataset.instance,target:targetSummary(target),healed});
  }
 }return result;};
const end=applyBatch03EndTurnAbilities;
applyBatch03EndTurnAbilities=async function(player){const result=await end(player),p=playerState(player);
 for(const source of living(p).filter(fc=>fc.dataset.id==='H000045'&&canResolveServantAbility(fc,{triggerType:'end-turn'}))){
  const marker=p.key+':'+turnSequence;if(source.dataset.p7End===marker)continue;source.dataset.p7End=marker;
  const candidates=getAffectableTargets({sourcePlayer:p,sourceCardId:'H000045',targets:living(opponentOf(p)),effectKind:'damage',isAbility:true});if(!candidates.length)continue;
  const target=candidates.length===1?candidates[0]:candidates[Math.floor(gameRandom()*candidates.length)],amount=2+Math.floor(gameRandom()*3);
  await AlphaP6Presentation.pulse(source,'hum',{event:'p7-order-end-damage'});const died=await tryApplyAbilityDamage({sourcePlayer:p,sourceCardId:'H000045',sourceFC:source,targetFC:target,amount});record('order-end-damage',{source:source.dataset.instance,target:targetSummary(target),amount,died});
 }return result;};

// Project permanent properties before native modifiers and payments, never by card ID.
const supply=supplyDefinition;
supplyDefinition=function(id){return data.productions[id]?{production:{kind:'fixed',vector:data.productions[id]}}:supply(id);};
rt.fallbackCost=(id,context={})=>properties.get(context.handOccurrenceId)?.genericSpellCost&&CARDS_DATA[id]?.type==='Sort'&&Number.isFinite(CARDS_DATA[id].cost)?createCostDefinition(CARDS_DATA[id].cost,COST_RESOURCE_ORDER,[],[]):null;
rt.printedCost=(printed,id,context={})=>{
 if(!properties.get(context.handOccurrenceId)?.genericSpellCost)return printed;
 return {...printed,allowedForTotal:[...COST_RESOURCE_ORDER],requirements:(printed.requirements||[]).filter(r=>!['minimum','oneOf','groupMinimum','compatiblePool'].includes(r.kind))};
};
const prime=fc=>{if(fc?.dataset.type!=='appro'){originalBase(fc,'atk');originalBase(fc,'pdvMax');}};
function attachBoard(fc,occurrence){if(!fc||!properties.get(occurrence))return;prime(fc);properties.alias(fc.dataset.instance||fc.dataset.supplyInstance,occurrence);fc.dataset.p7PhysicalOccurrence=occurrence;}
const origin=batch15EApplyBoardOrigin;
batch15EApplyBoardOrigin=function(fc,occurrence){origin(fc,occurrence);attachBoard(fc,occurrence);};
const handData=batch08HandCardData;
batch08HandCardData=function(id,printed,player,occurrence){const value=handData(id,printed,player,occurrence),p=properties.get(occurrence);return p&&value.type==='Serviteur'?{...value,atk:Number(value.atk)+p.atk+(id==='H000044'?lordKnightOwnBonus(p.lordGains).atk:0),pdv:Number(value.pdv)+p.pdvMax+(id==='H000044'?lordKnightOwnBonus(p.lordGains).pdvMax:0)}:value;};
const previewData=batch03PreviewCardData;
batch03PreviewCardData=function(id,value,context={}){const base=previewData(id,value,context),el=context.sourceElement,wrapper=el?.closest?.('[data-occurrence-id]');if(el?.classList.contains('fc'))return base;return batch08HandCardData(id,base,context.player||context.playerId,context.handOccurrenceId||context.occurrenceId||el?.dataset.handOccurrence||wrapper?.dataset.occurrenceId);};
function supplyProperty(i){return properties.get(i?.p7PhysicalId||i?.instanceId);}
function applyProduction(i){const p=supplyProperty(i);if(!p)return;const previous=i.p7AppliedProduction||{};let changed=false;
 for(const[key,bonus]of Object.entries(p.production)){if(key==='soul')continue;const delta=bonus-Number(previous[key]||0);if(delta){i.currentProduction[key]=Number(i.currentProduction[key]||0)+delta;changed=true;}}
 if(p.bazar&&!i.p7SettingBazar&&i.productionState?.selectedResource){const key=i.productionState.selectedResource,delta=p.bazar-Number(i.p7AppliedBazar||0);if(delta){i.currentProduction[key]=Number(i.currentProduction[key]||0)+delta;changed=true;}i.p7AppliedBazar=p.bazar;}
 i.p7AppliedProduction={...p.production};if(changed){i.productionState||={};i.productionState.currentVector={...i.currentProduction};}
}
const production=batch14CEffectiveSupplyProduction;
batch14CEffectiveSupplyProduction=function(player,i){applyProduction(i);return production(player,i);};
const bazar=setBazarProduction;
setBazarProduction=function(player,i,key){i.p7SettingBazar=true;let result;try{result=bazar(player,i,key);}finally{delete i.p7SettingBazar;}if(!result)return result;i.p7AppliedBazar=0;applyProduction(i);projectSupplyInstanceToDom(player,i);recomputeClassicalResources(player);return result;};
const scaling=applyScalingProductionUpdate;
applyScalingProductionUpdate=function(i,definition){applyProduction(i);const key=normalizeResourceKey(definition?.update?.resource),bonus=Number(supplyProperty(i)?.production[key]||0);return scaling(i,bonus&&Number.isFinite(definition?.update?.maximum)?{...definition,update:{...definition.update,maximum:definition.update.maximum+bonus}}:definition);};
const recover=AlphaP6HarvestRules.recover;
AlphaP6HarvestRules.recover=function(instances,turn){const changed=[];for(const i of instances){const bonus=Number(supplyProperty(i)?.production.nourriture||0),before=Number(i.currentProduction?.nourriture||0),one=recover([i],turn);if(bonus&&one.length){const value=Math.min(3+bonus,before+1);i.currentProduction.nourriture=value;i.productionState.currentVector={...i.currentProduction};AlphaP6HarvestRules.state(i).active=value<3+bonus;}changed.push(...one);}return changed;};
const played=AlphaP6Runtime.onPlayedFromHand;
AlphaP6Runtime.onPlayedFromHand=function(context,fc){played?.(context,fc);attachBoard(fc,context.occurrenceId);if(context.card.type==='Approvisionnement'){const p=playerState(context.player),i=supplyInstanceById(p,fc?.dataset.supplyInstance);if(i&&properties.get(context.occurrenceId)){i.p7PhysicalId=context.occurrenceId;properties.alias(i.instanceId,context.occurrenceId);applyProduction(i);projectSupplyInstanceToDom(p,i);recomputeClassicalResources(p);}}else syncBatch05Passives();};
const cemeterySupply=sendSupplyInstanceToCemetery;
sendSupplyInstanceToCemetery=function(player,id,options){const p=playerState(player),i=supplyInstanceById(p,id),identity=i?.p7PhysicalId||i?.instanceId,result=cemeterySupply(player,id,options);if(result?.success&&properties.get(identity))batch15EAssignZoneIdentity(p,'graveyard',p.graveyard.length-1,{cardId:i.cardId,occurrenceId:identity,originalOwnerId:i.ownerId||p.key});return result;};
rt.onSpellCemetery=(p,id,occurrence)=>{if(properties.get(occurrence))batch15EAssignZoneIdentity(p,'graveyard',p.graveyard.length-1,{cardId:id,occurrenceId:occurrence,originalOwnerId:p.key});};
const initiative=triggerInitiative;
triggerInitiative=async function(id,player,context={}){
 if(id!=='H000041')return initiative(id,player,context);
 const p=playerState(player),source=context.sourceInstanceId?document.querySelector('.fc[data-instance="'+CSS.escape(context.sourceInstanceId)+'"]'):findBoardCard(p,id);
 if(!canResolveServantAbility(source,{triggerType:'initiative'}))return {success:false,reason:'ability-locked'};
 const before=new Set(ensureBatch03HandOccurrences(p)),draw=drawCardFromRuntimeDeck(p,{sourceCardId:id,sourceInstanceId:source?.dataset.instance});
 const index=ensureBatch03HandOccurrences(p).findIndex(occurrence=>!before.has(occurrence));
 if(!draw.success||index<0){record('zarim-no-physical-draw',{draw});return draw;}
 const cardId=p.hand[index],occurrence=batch03HandOccurrenceAt(p,index),card=CARDS_DATA[cardId],property=properties.ensure(occurrence,cardId);
 if(card.type==='Serviteur'){property.atk+=2;property.pdvMax+=4;}
 else if(card.type==='Sort')property.genericSpellCost=true;
 else if(card.type==='Approvisionnement'){
  if(cardId==='R000025')property.bazar++;
  else{const vector=initialProduction(cardId),resource=chooseProducedResource(vector,gameRandom);if(resource)property.production[resource]=Number(property.production[resource]||0)+1;}
 }
 refreshHand(p);await AlphaP6Presentation.pulse(source,'hum',{event:'p7-zarim-draw'});await AlphaP6Presentation.pulse(AlphaP6Presentation.physical(p,occurrence,'hand'),'hum',{event:'p7-zarim-bonus'});
 record('zarim-improved',{cardId,occurrence,property:structuredClone(property),draw});return {...draw,improved:true,occurrenceId:occurrence};
};

// Carry identities through the native generic zone transfer; refusing theft is atomic.
const transfer=moveRuntimeZoneEntry;
moveRuntimeZoneEntry=function(context={}){const p=playerState(context.sourcePlayer),target=playerState(context.targetPlayer),zone=normalizeRuntimeZoneName(context.sourceZone),arr=zoneArrayForPlayer(p,zone),id=getRuntimeCardId(arr?.[context.sourceIndex]);
 if(id==='R000032'&&p?.key!==target?.key)return {success:false,reason:'reserve-cannot-be-stolen',cardId:id};
 const identity=zone==='hand'?{cardId:id,occurrenceId:batch03HandOccurrenceAt(p,context.sourceIndex),originalOwnerId:p.key}:batch15EZoneIdentity(p,zone,context.sourceIndex);
 const result=transfer(context);if(result.success&&properties.get(identity?.occurrenceId)){const targetZone=normalizeRuntimeZoneName(context.targetZone);if(targetZone==='hand'){const index=target.hand.length-1;batch03RegisterHandCard(target,index,identity.occurrenceId);batch15ERegisterHandOrigin(target,index,identity);refreshHand(target);}else{const list=zoneArrayForPlayer(target,targetZone);batch15EAssignZoneIdentity(target,targetZone,targetZone==='deck'&&context.targetPosition==='bottom'?0:list.length-1,identity);}}return result;};
const remove=removeZoneEntry;
removeZoneEntry=function(player,zone,index){const p=playerState(player),hand=normalizeRuntimeZoneName(zone)==='hand',ids=hand?[...ensureBatch03HandOccurrences(p)]:null,tracked=ids?.some(id=>properties.get(id));const result=remove(player,zone,index);if(result&&tracked){p.batch03HandOccurrences=ids.filter((_,i)=>i!==index);refreshHand(p);}return result;};
const stealable=batch14EStealableOpponentCards;
batch14EStealableOpponentCards=function(player){return stealable(player).filter(entry=>entry.cardId!=='R000032');};
const steal=removeBatch14EStealableEntry;
removeBatch14EStealableEntry=function(player,entry){const victim=opponentOf(player),list=zoneArrayForPlayer(victim,entry?.zone);if(entry?.cardId==='R000032'||getRuntimeCardId(list?.[entry?.index])==='R000032')return null;return steal(player,entry);};
const ianna=resolveBatch03IannaDrawSteal;
resolveBatch03IannaDrawSteal=function(player,id,result){if(id==='R000032')return Promise.resolve({success:false,reason:'reserve-cannot-be-stolen'});return ianna(player,id,result);};
rt.reserveAllowed=player=>{const p=playerState(player),solo=window.AlphaP7Solo;return !!(solo?.reserveAllowed?.(p)||selectedScenarioId()==='alpha-p7-reserve'&&p?.key==='player2');};
const validation=validateCardActionStart;
validateCardActionStart=function(context){if(context.cardId==='R000032'&&!rt.reserveAllowed(context.player))return {valid:false,reason:'reserve-computer-context-only'};return validation(context);};
// Hand and zoom use the same physical supply vector as the production engine.
let previewContext=null;
const preview=buildCanonicalCardPreview;
buildCanonicalCardPreview=function(id,context={}){const old=previewContext;previewContext=context;try{return preview(id,context);}finally{previewContext=old;}};
function vectorFor(id,context={}){const el=context.sourceElement,wrapper=el?.closest?.('[data-occurrence-id]'),owner=playerState(el?.dataset.player||wrapper?.dataset.sourceOwner||context.player||context.playerId),instance=el?.dataset.supplyInstance?supplyInstanceById(owner,el.dataset.supplyInstance):null,identity=context.handOccurrenceId||context.occurrenceId||el?.dataset.handOccurrence||el?.dataset.p7PhysicalOccurrence||wrapper?.dataset.occurrenceId,property=properties.get(identity);
 if(instance&&supplyProperty(instance)){const prop=supplyProperty(instance);return {vector:prop.production.soul?{soul:Number(initialProduction(id).soul||0)+prop.production.soul}:batch14CEffectiveSupplyProduction(owner,instance),property:prop};}
 if(!property)return null;const vector=initialProduction(id);for(const[key,n]of Object.entries(property.production))vector[key]=Number(vector[key]||0)+n;return {vector,property};}
const cost=renderCostHTML;
renderCostHTML=function(id,player,context={}){if(CARDS_DATA[id]?.type==='Sort'&&properties.get(context.handOccurrenceId)?.genericSpellCost)return renderStructuredCostHTML(id,player,'',context);if(CARDS_DATA[id]?.type!=='Approvisionnement')return cost(id,player,context);const found=vectorFor(id,{...(previewContext||{}),...context,player});if(!found||!Object.keys(found.property.production).length)return cost(id,player,context);if(found.vector.soul)return '<div class="fc-appro-res resource-vector-token"><img src="'+GH+'/icones/IC00000AME.png"><span class="'+productionValueClass('positive')+'">'+found.vector.soul+'</span></div>';return renderResourceVectorTokens(found.vector,{context:previewContext?'zoom':'hand',baseVector:initialProduction(id)});};
const model=getRuntimeCardDisplayModel;
getRuntimeCardDisplayModel=function(card,player,context={}){const value=model(card,player,context),el=context.sourceElement||(card?.dataset?card:null),identity=context.handOccurrenceId||context.occurrenceId||el?.dataset?.handOccurrence||el?.dataset?.p7PhysicalOccurrence||el?.closest?.('[data-occurrence-id]')?.dataset.occurrenceId,property=properties.get(identity);return property?{...value,runtime:{...value.runtime,p7PermanentBonus:structuredClone(property)}}:value;};
const tips=buildCanonicalCardTooltips;
buildCanonicalCardTooltips=function(value,context){const result=tips(value,context),p=value?.runtime?.p7PermanentBonus;if(p&&(p.atk||p.pdvMax||p.genericSpellCost||p.bazar||Object.keys(p.production).length))result.right.push({kind:'ability',title:'BONUS DE ZARIM',body:p.genericSpellCost?'Les types de ressources requis sont supprimés. Le coût total et les autres conditions restent applicables.':p.bazar?'Le Bazar produit une unité supplémentaire du type choisi.':p.atk||p.pdvMax?'Bonus permanent : +'+p.atk+' ATK / +'+p.pdvMax+' PDV.':'Production permanente augmentée : '+Object.entries(p.production).map(([k,n])=>k+' +'+n).join(', ')+'.',order:6});return result;};
const reset=setupInitialHands;
setupInitialHands=function(...args){properties.reset();events.length=0;return reset(...args);};
for(const id of Object.keys(data.cards))rt.ready.add(id);
rt.production={apply:applyProduction,property:supplyProperty,vectorFor};

rt.protectedHandExchangeIds=Object.freeze(['S000069','R000032']);

rt.supplySpecialResolution=(definition,occurrence)=>definition?.type==='addSouls'&&properties.get(occurrence)?.production.soul?{...definition,amount:definition.amount+properties.get(occurrence).production.soul}:definition;
rt.echoProductionBonus=fc=>Number(propertyOf(fc)?.production.soul||0);

installP7Dependencies(rt);

window.PartCardPresentationFetch=installPartCardPresentation({isPhysicalBonus:fc=>!!data.cards[fc?.dataset?.id]||!!propertyOf(fc)||rt.usesStatLayer(fc)});
