
import {P7_DEPENDENCY_CARDS} from './alpha-p7-dependency-cards.js';
export function installP7Dependencies(rt){
 for(const[id,card]of Object.entries(P7_DEPENDENCY_CARDS)){if(CARDS_DATA[id])throw Error('P7_EXISTING_DEPENDENCY_DUPLICATE: '+id);CARDS_DATA[id]=card;}
 const wolves=new Set(['B000013','B000014']),living=p=>livingServantCardsForPlayer(playerState(p));
 const count=fc=>living(fc.dataset.player).filter(other=>other!==fc&&wolves.has(other.dataset.id)).length;
 const statLayer=rt.usesStatLayer;rt.usesStatLayer=fc=>wolves.has(fc?.dataset.id)||statLayer(fc);
 const passive=batch05PassiveBuffFor;batch05PassiveBuffFor=function(fc){const result=passive(fc);if(wolves.has(fc?.dataset.id)&&canResolveServantAbility(fc,{triggerType:'passive'})){const n=count(fc);if(n){if(fc.dataset.id==='B000013')result.pdvMax+=n;else result.atk+=n;result.sources.push(fc.dataset.id);}}return result;};
 const glow=batch05ShouldShowPassiveGlow;batch05ShouldShowPassiveGlow=function(fc){return glow(fc)||wolves.has(fc?.dataset.id)&&count(fc)>0&&canResolveServantAbility(fc,{triggerType:'passive'});};
 const initiative=triggerInitiative;triggerInitiative=async function(id,player,context={}){
  if(!['B000012','DIV000013'].includes(id))return initiative(id,player,context);
  const p=playerState(player),source=context.sourceInstanceId?document.querySelector('.fc[data-instance="'+CSS.escape(context.sourceInstanceId)+'"]'):findBoardCard(p,id);
  if(!canResolveServantAbility(source,{triggerType:'initiative'}))return {success:false,reason:'ability-locked'};
  const kind=id==='B000012'?'damage':'hypnosis',candidates=getAffectableTargets({sourcePlayer:p,sourceCardId:id,targets:living(opponentOf(p)),effectKind:kind,isAbility:true});
  if(!candidates.length)return {success:true,handled:true,reason:'no-eligible-target'};
  const target=id==='B000012'?candidates[Math.floor(gameRandom()*candidates.length)]:(await chooseBoardTargets({title:CARDS_DATA[id].name,prompt:'Choisissez le serviteur adverse à hypnotiser.',targets:candidates,minCount:1,maxCount:1}))[0];
  if(!target)return {success:false,reason:'cancelled'};
  await AlphaP6Presentation.pulse(source,facColor(CARDS_DATA[id].fac),{event:'p7-existing-dependency-initiative'});
  const result=id==='B000012'?{amount:Number(source.dataset.atk),died:await tryApplyAbilityDamage({sourcePlayer:p,sourceCardId:id,sourceFC:source,targetFC:target,amount:Number(source.dataset.atk)})}:applyBatch04Hypnosis(target,{untilDamage:true,sourceCardId:id,sourcePlayer:p});
  rt.events.push({type:'existing-dependency-initiative',turn:turnSequence,cardId:id,target:targetSummary(target),result});return {success:true,handled:true,result};
 };
 // Capture the real adjacent supports before the central target can leave the board.
 const attack=rt.onAttackCommitted;rt.onAttackCommitted=(attacker,target)=>{
  if(attacker?.dataset.id==='DIV000012'&&canResolveServantAbility(attacker,{triggerType:'attack'}))attacker.p7GiantSplash={target:target.dataset.instance,targets:batch03AdjacentServants(target).filter(fc=>fc.dataset.player===target.dataset.player),amount:Number(attacker.dataset.atk)};
  return attack?.(attacker,target);
 };
 const combat=triggerBatch03CombatHooks;triggerBatch03CombatHooks=async function(attacker,target,context={}){
  const result=await combat(attacker,target,context),splash=attacker?.p7GiantSplash;if(attacker?.dataset.id!=='DIV000012'||context.phase!=='attack'||!splash||splash.target!==target.dataset.instance)return result;
  delete attacker.p7GiantSplash;const hits=[];for(const adjacent of splash.targets){if(!adjacent.isConnected||adjacent.dataset.dead)continue;adjacent._killer=attacker;hits.push({target:targetSummary(adjacent),died:await applyDamage(adjacent,splash.amount)});}
  if(hits.length)pulseBatch03Ability(attacker,'p7-giant-adjacent');rt.events.push({type:'giant-adjacent-damage',turn:turnSequence,amount:splash.amount,hits});return [...result,{type:'giant-adjacent-damage',hits}];
 };
 rt.dependencies={cards:P7_DEPENDENCY_CARDS,wolves,count,copyRingPolicy:false};
 async function copyElemental(source){
  const owner=playerState(source?.dataset.player);if(!source?.isConnected||source.dataset.dead||!owner)return {success:false,reason:'invalid-copy-source'};
  const snapshot={...source.dataset},stats={atk:Number(source.dataset.atk),pdv:Number(source.dataset.pdv),pdvMax:Number(source.dataset.pdvMax)},permanent=rt.properties.get(source.dataset.p7PhysicalOccurrence||source.dataset.instance),remedies=structuredClone(source.p6ShanRemedies||[]);
  await AlphaP6Presentation.pulse(source,'div',{event:'p7-elemental-perfect-copy'});
  const result=await summonBatch03Servant(owner,'DIV000005',{sourceCardId:'DIV000005',sourceInstanceId:source.dataset.instance,triggerInitiativeEffect:false});if(!result.success)return result;
  const copy=document.querySelector('.fc[data-instance="'+CSS.escape(result.instanceId)+'"]'),excluded=new Set(['instance','p7PhysicalOccurrence','batch15eOriginalOwner','batch03SummonedBy','batch03SourceInstance','new','cemeteryRecorded','p7CemeteryNotified','dead']);
  for(const[key,value]of Object.entries(snapshot))if(!excluded.has(key))copy.dataset[key]=value;
  copy.dataset.batch15eOriginalOwner=owner.key;copy.dataset.p7ElementalCopy='1';
  if(permanent){Object.assign(rt.properties.ensure(copy.dataset.instance,'DIV000005'),structuredClone(permanent));copy.dataset.p7PhysicalOccurrence=copy.dataset.instance;}
  if(remedies.length)copy.p6ShanRemedies=remedies;
  if(snapshot.p6ShadowRing==='1'){if(rt.dependencies.copyRingPolicy===true)AlphaP6Runtime.shadows.carriers.add(copy.dataset.instance);else{delete copy.dataset.p6ShadowRing;if(!batch10LinkedKeywordList(copy).includes('Rempart')&&copy.dataset.batch09InstableRempart!=='1')delete copy.dataset.rempart;}}
  batch03UpdateStats(copy,stats);syncBatch05Passives();if(copy.dataset.burning)projectBurnState(copy);if(copy.dataset.frozen)applyVFXOverlays(copy,'gel',Number(copy.dataset.frozen));if(copy.dataset.frozen_cdg)applyVFXOverlays(copy,'cdg',Number(copy.dataset.frozen_cdg));syncBatch04HypnosisVisual(copy);syncBatch06DiseaseCounter(copy);layoutStatusCountersForCard(copy);
  rt.events.push({type:'elemental-perfect-copy',turn:turnSequence,source:source.dataset.instance,copy:copy.dataset.instance,stats,target:targetSummary(copy)});return result;
 }
 rt.dependencies.copyElemental=copyElemental;
 const damage=applyDamage;applyDamage=async function(target,amount,options={}){let actual=0;const result=await damage(target,amount,{...options,onDamageRendered:(fc,info)=>{actual+=info.amount;options.onDamageRendered?.(fc,info);}});if(target?.dataset.id==='DIV000005'&&actual>0&&!result&&target.isConnected&&!target.dataset.dead&&canResolveServantAbility(target,{triggerType:'damage-received'})){const roll=gameRandom();let copy=null;if(roll<.5)copy=await copyElemental(target);rt.events.push({type:'elemental-survived-damage',turn:turnSequence,source:target.dataset.instance,actual,roll,copy});}return result;};
}
