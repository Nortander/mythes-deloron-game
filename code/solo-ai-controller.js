import {attachP8EReview} from './solo-p8e-review.js';
import {healingValue,publicHealingThreat} from './solo-p8e-policy.js';
import {attachP8DReview} from './solo-p8d-review.js';
import {usefulSacrifice} from './solo-ai-sacrifice.js';
import {attachP8CReview} from './solo-p8c-review.js';
import {certainAvatarWin,certainCombatWin,protectionValue} from './solo-ai-tactics.js';
import {attachP7CReview} from './solo-p7c-review.js';
import {attachP7BReview} from './solo-p7b-review.js';
import {rankHandReturns,supplyReplacementGain} from './solo-ai-unblock.js';
import {createNoviceAI,seededRandom} from './novice-ai.js';
import {scoreNoviceAttack} from './novice-tactics.js';
import {createNovicePointer} from './novice-pointer.js';
// Native P6 observation, policy and cadence adapter reused for the fixed computer side.
export function installSoloAI(rt,session){
 const timeline=[];let ai=null,scope=null,generation=0,actionSequence=0,pointerIdentity=null,pointerOwner=null;
 const pointer=createNovicePointer({level:()=>Number(document.documentElement.dataset.gameCursorSize)||5,onEvent:e=>timeline.push({...e,...pointerIdentity})});
 const clearPointerFor=identity=>{if(pointerOwner===identity){pointer.cancel();pointerOwner=null;}};
 const cadence=AlphaP6PresentationCore.createCadence({random:seededRandom(crypto.getRandomValues(new Uint32Array(1))[0]),onEvent:e=>timeline.push(e)});
 const visibleNodes=new Set(),pendingVisible=new Set();
 function noteVisible(id,node,kind){
  if(!scope||scope.action.id!==id||scope.visible||!node)return;
  if(CARDS_DATA[id]?.type!=='Sort'&&kind==='history')return;
  const capture=scope;visibleNodes.add(node);
  const promise=new Promise(resolve=>{
   let frameId;const finish=()=>{cancelAnimationFrame(frameId);capture.signal.removeEventListener('abort',finish);resolve();};
   const frame=()=>{if(capture!==scope||capture.signal.aborted||!adapter.sameToken(capture.token)||!node.isConnected){finish();return;}const r=node.getBoundingClientRect(),s=getComputedStyle(node);if(r.width&&r.height&&r.bottom>0&&r.top<innerHeight&&s.visibility!=='hidden'&&Number(s.opacity)>.01){capture.visible=true;timeline.push({phase:'card-first-visible',time:performance.now(),...capture.identity,cardId:id,support:kind,opacity:s.opacity,rect:r.toJSON()});finish();}else frameId=requestAnimationFrame(frame);};
   if(capture.signal.aborted)finish();else{capture.signal.addEventListener('abort',finish,{once:true});frameId=requestAnimationFrame(frame);}
  });
  pendingVisible.add(promise);promise.finally(()=>pendingVisible.delete(promise));
 }
 async function settleVisible(signal){
  await Promise.all([...pendingVisible]);if(signal.aborted){visibleNodes.clear();return;}
  const animations=[...visibleNodes].filter(n=>n.isConnected).flatMap(n=>n.getAnimations({subtree:true})).filter(a=>a.playState!=='finished'&&Number.isFinite(a.effect?.getTiming().iterations));
  let abort;const cancellation=new Promise(resolve=>{abort=resolve;signal.addEventListener('abort',abort,{once:true});});
  try{await Promise.race([Promise.all(animations.map(a=>a.finished.catch(()=>{}))),cancellation]);}
  finally{signal.removeEventListener('abort',abort);visibleNodes.clear();}
 }
 const own=()=>player2,owns=()=>rt.isLive()&&rt.actor()?.key===own()?.key;
 rt.computerPlayerKey='player2';rt.chooseRenfortsAvatar=(player,options)=>{if(!rt.isLive()||playerKey(player)!==own().key)return Promise.resolve(null);const selected=options[Math.floor(gameRandom()*options.length)]||null;ai.journal.push({type:'renforts-avatar-choice',offered:options.map(d=>d.characterId),selected:selected?.characterId});return Promise.resolve(selected);};
 const boardChoice=chooseBoardTargets;chooseBoardTargets=function(config){if(!owns())return boardChoice(config);const available=[...(config.targets||[])].filter(fc=>fc.isConnected&&!fc.dataset.dead),chosen=available.slice(0,Math.min(config.maxCount??1,available.length));ai.journal.push({type:'board-choice',offered:available.map(targetSummary),chosen:chosen.map(targetSummary)});return Promise.resolve(chosen);};
 const zoneChoice=chooseZoneCards;chooseZoneCards=function(config){if(!owns()||config.decisionPlayer&&config.decisionPlayer!==own().key)return zoneChoice(config);const chosen=[...(config.candidates||[])].slice(0,config.maxCount??1);ai.journal.push({type:'legal-zone-choice',count:chosen.length});return Promise.resolve(chosen);};
 const murmures=chooseMurmuresDivinsReturnCard;chooseMurmuresDivinsReturnCard=function(player,revealed){if(!owns()||playerKey(player)!==own().key)return murmures(player,revealed);let index=0;for(let i=1;i<revealed.length;i++)if(Number(CARDS_DATA[revealed[i].cardId]?.cost||0)>Number(CARDS_DATA[revealed[index].cardId]?.cost||0))index=i;ai.journal.push({type:'revealed-card-choice',offered:revealed.map(r=>r.cardId),selected:index});return Promise.resolve(index);};
 const bazar=chooseBazarResource;chooseBazarResource=function(player,options={}){if(!owns()||playerKey(player)!==own().key)return bazar(player,options);const offered=resourceChoiceItems(options.exclude),chosen=(scope?.action?.resourceChoice&&offered.find(c=>c.key===scope.action.resourceChoice)?.key)||[...offered].sort((a,b)=>Number(own().resourceState.classical[a.key]||0)-Number(own().resourceState.classical[b.key]||0))[0]?.key||null;ai.journal.push({type:'resource-choice',offered:offered.map(c=>c.key),chosen});return Promise.resolve(chosen);};
 const supplies=chooseSupplyInstances;chooseSupplyInstances=function(player,count,options){if(!owns())return supplies(player,count,options);const offered=supplyDiscardEntries(player),chosen=offered.length>=count?offered.slice(0,count).map(e=>e.instance.instanceId):[];ai.journal.push({type:'public-supply-choice',owner:playerKey(player),offeredCount:offered.length,chosen});return Promise.resolve(chosen);};
 const commit=commitCardPlay;commitCardPlay=function(transaction,options){if(scope&&(scope.generation!==generation||scope.signal.aborted))return Promise.resolve({success:false,reason:'stale-ai-action'});const identity=scope?.identity;if(identity)timeline.push({phase:'engine-resolution-start',time:performance.now(),...identity,cardId:transaction.cardId});const result=commit(transaction,options);return identity?Promise.resolve(result).then(value=>{timeline.push({phase:'engine-resolution-end',time:performance.now(),...identity,cardId:transaction.cardId});return value;},error=>{timeline.push({phase:'engine-resolution-end',time:performance.now(),...identity,cardId:transaction.cardId,error:String(error)});throw error;}):result;};
 function observe(){const p=own(),enemy=opponentOf(p);return{turn:turnSequence,playerId:p.key,ownHand:p.hand.map((id,i)=>({id,occurrenceId:batch03HandOccurrenceAt(p,i)})),ownResources:{...p.resourceState.classical,souls:p.resourceState.souls},ownBoard:livingServantCardsForPlayer(p).map(targetSummary),enemyBoard:livingServantCardsForPlayer(enemy).map(targetSummary),enemyHandCount:enemy.hand.length,enemyDeckCount:enemy.drawPile.length,enemyAvatarHp:batch09AvatarHp(enemy),ownAvatarHp:batch09AvatarHp(p)};}
 function combatView(fc){
  const d=CARDS_DATA[fc.dataset.id]||{},p=playerState(fc.dataset.player),allies=livingServantCardsForPlayer(p),cold=isColdLocked(fc)||fc.dataset.batch15cPetrified==='1';
  return{...targetSummary(fc),fac:d.fac,canCounter:canServantCounterAttack(fc)&&!isBatch04Hypnotized(fc)&&!isBatch14ETiaraEntraved(fc),iceShield:Number(fc.dataset.batch09IceShieldCharges||0)>0,boarUsed:!!fc.dataset.batch08BoarFirstAttackUsed,
   reduction:((fc.dataset.id==='H000024'||fc.dataset.id==='H000040')?1:fc.dataset.id==='N000009'?2:0)+(d.fac==='gob'?allies.filter(n=>n.dataset.id==='GOB000013'&&!isColdLocked(n)&&!isBatch15CPetrified(n)).length:0),
   deathBenefit:fc.dataset.id==='EDB000016'&&!cold&&supplyDiscardEntries(opponentOf(p)).length?8:0};
 }
 function sacrificeAssessment(base,attacker,{avatar=false}={}){
  const p=own(),enemy=opponentOf(p),allies=livingServantCardsForPlayer(p),foes=livingServantCardsForPlayer(enemy),id=attacker.dataset.id;
  const data=CARDS_DATA[id]||{},vengeanceActive=(data.kws||[]).includes('Vengeance')&&canResolveServantAbility(attacker,{triggerType:'vengeance'}),toDeck=vengeanceActive&&id==='AVS000008',expectedHandGain=vengeanceActive?(id==='EN000012'?1:id==='MV000030'?3:0):0;
  const safeVengeance=!vengeanceActive||['H000030','H000031','ORC000020','EN000012','MV000030','N000009','TRL000013','TRL000014','GOB000006','GOB000012','EN000002','EN000005','EN000010','MV000008','EDB000011'].includes(id),handSpace=p.hand.length+expectedHandGain<MAX_HAND;
  const expectedSummons=vengeanceActive?({N000009:1,TRL000014:2,DIV000008:6}[id]||0):0,freeAfterDeath=Math.max(0,qs(playerZoneSelector(p,'servants')).querySelectorAll('.slot').length+1-expectedSummons);
  const rune=safeVengeance&&freeAfterDeath>0&&shouldBatch03RuneReturnToHand(attacker,data,toDeck?{destination:'deck-bottom'}:null),context={handOccurrenceId:attacker.dataset.instance},cost=rune?resolveCardCost({player:p,cardId:id,context})?.effectiveCost:null;
  const affordable=rune&&evaluateInvocationCondition(id,{player:p}).allowed&&getCardAffordabilityResult(id,p,context)?.playable===true,classical=cost?(cost.allowedForTotal||[]).filter(k=>k!=='soul').reduce((n,k)=>n+Number(p.resourceState.classical[k]||0),0):0;
  const linked=id==='H000030'?allies.filter(n=>n.dataset.batch03RuneSource===attacker.dataset.instance):[];
  const linkedValue=linked.reduce((n,fc)=>n+2+1.6*Number(fc.dataset.atk||0)+.6*Number(fc.dataset.pdvMax||0),0);
  const enemyReady=foes.filter(n=>!isColdLocked(n)&&!isBatch04Hypnotized(n)&&!isBatch15CPetrified(n));
  return usefulSacrifice(base,{avatar,vacancyAvailable:expectedSummons===0,ownCount:allies.length,development:handPlans().filter(c=>c.type==='Serviteur'&&c.affordable).length,enemyThreat:enemyReady.reduce((n,fc)=>n+Number(fc.dataset.atk||0),0),enemyCount:enemyReady.length,ownHp:batch09AvatarHp(p),linkedValue,vengeanceValue:p.characterId==='uram'&&foes.length?2:0,rune:{returns:rune,handSpace,affordable,consumesEchoes:!!cost&&classical<cost.total}});
 }
 function gestureStops(action){
  const byInstance=id=>()=>document.querySelector('.fc[data-instance="'+CSS.escape(id)+'"],.fc[data-supply-instance="'+CSS.escape(id)+'"]');
  if(action.type==='end-turn')return[()=>document.getElementById('btnEndTurn')];
  if(action.type==='avatar-ability')return[()=>qs(playerZoneSelector(own(),'avatar'))?.querySelector('.av-portrait')];
  if(action.type==='return-hand')return[()=>AlphaP6Presentation.physical(own(),action.occurrenceId,'hand'),()=>AlphaP6Presentation.zone(own(),'deckBack')];
  if(action.type==='replace-supply')return[byInstance(action.retire),()=>qs(playerZoneSelector(own(),'cemetery'))];
  if(action.type==='play'){
   const from=()=>{
    const p=own(),hand=qs(playerZoneSelector(p,'hand')),i=p.batch03HandOccurrences.indexOf(action.occurrenceId);
    if(i<0||p.hand[i]!==action.id)return null;
    // Read the current ordered hand view when its occurrence attribute awaits repaint.
    const exact=hand?.querySelector('[data-hand-occurrence="'+CSS.escape(action.occurrenceId)+'"]'),view=exact||hand?.querySelectorAll('.hc,.hc-back,.hc-mini')[i];
    return view&&(view.dataset.id===action.id||view.classList.contains('hc-back'))?view:null;
   };
   const targets=(action.selectedTargetIds||[]).map(byInstance);
   if(targets.length)return[from,...targets.slice(0,1)];
   const card=CARDS_DATA[action.id];return card.type==='Sort'?[from]:[from,()=>qs(playerZoneSelector(own(),card.type==='Serviteur'?'servants':'appro'))?.querySelector(card.type==='Serviteur'?'.slot':'.slot-appro')];
  }
  return[byInstance(action.attacker),action.type==='avatar'?()=>qs(playerZoneSelector(opponentOf(own()),'avatar'))?.querySelector('.av-portrait'):byInstance(action.target)];
 }

 function targetCombinations(ids,min,max){const result=[];for(let count=min;count<=Math.min(max,ids.length);count++){const walk=(at,items)=>{if(items.length===count){result.push([...items]);return;}for(let i=at;i<ids.length;i++)walk(i+1,[...items,ids[i]]);};walk(0,[]);}return result;}
 const sortChoice=showSortChoice;showSortChoice=function(id,player,options,onCancel){if(playerKey(player)!=='player2')return sortChoice(id,player,options,onCancel);const needsSupplies=(own().supplies||[]).length<3,chosen=id==='S000004'&&needsSupplies?options.find(o=>/Approvisionnement/.test(o.label))||options[0]:options[0];ai.journal.push({type:'spell-mode-choice',cardId:id,label:chosen?.label});return chosen?chosen.fn():onCancel?.();};
 const eyes=showEyesInDarkSelection;showEyesInDarkSelection=function(player,callbacks={}){if(playerKey(player)!=='player2')return eyes(player,callbacks);const victim=opponentOf(player),hand=playerHand(victim);if(!hand.length)return callbacks.onCancel?.();ensureBatch03HandOccurrences(victim);const revealed=hand.map((cardId,index)=>({cardId,index,occurrenceId:batch03HandOccurrenceAt(victim,index)})).sort(()=>gameRandom()-.5).slice(0,3);setBatch15ATemporaryHandReveals(player,victim,revealed);const selected=[...revealed].sort((a,b)=>Number(CARDS_DATA[b.cardId]?.cost||0)-Number(CARDS_DATA[a.cardId]?.cost||0))[0];ai.journal.push({type:'rule-authorized-hand-reveal-choice',count:revealed.length});return callbacks.onSelect?.({selected,revealed});};
 const door=chooseDoorSlot;chooseDoorSlot=function(player,slots){return playerKey(player)==='player2'?Promise.resolve(slots[0]||null):door(player,slots);};
 const assassination=chooseAssassinationDecision;chooseAssassinationDecision=function(player,target){if(playerKey(player)!=='player2')return assassination(player,target);const entries=batch15BHandSupplyEntries(player);return Promise.resolve(entries.length>=2?{action:'sacrifice',instanceIds:entries.slice(0,2).map(e=>e.occurrenceId)}:{action:'abandon',instanceIds:[]});};
 const graveSupply=chooseGraveyardSupply;chooseGraveyardSupply=function(player,entries){return playerKey(player)==='player2'?Promise.resolve(entries[0]||null):graveSupply(player,entries);};
 const vengeance=triggerVengeance;triggerVengeance=function(id,player,...args){return rt.asActor(player,()=>vengeance(id,player,...args));};
 // Own-hand/public-resource decisions only; no inspection of either draw pile.
 let lastReturnedTurn=-1;const recentReturns=new Map();
 function handPlans(){const p=own(),known=new Set([...p.hand,...livingServantCardsForPlayer(p).map(n=>n.dataset.id)]);return p.hand.slice(0,MAX_HAND).map((id,i)=>{const d=CARDS_DATA[id],occurrenceId=batch03HandOccurrenceAt(p,i),resolved=resolveCardCost({player:p,cardId:id,context:{handOccurrenceId:occurrenceId}}),cost=resolved?.effectiveCost;if(!d||!cost)return null;const hardGroups=(cost.requirements||[]).flatMap(r=>r.kind==='minimum'&&r.amount>0?[[r.resource]]:['compatiblePool','groupMinimum','oneOf'].includes(r.kind)?[r.resources||[]]:[]).filter(g=>g.length);if(cost.total>0&&cost.allowedForTotal?.length)hardGroups.push(cost.allowedForTotal);const total=(cost.allowedForTotal||[]).reduce((n,k)=>n+Number(k==='soul'?p.resourceState.souls:p.resourceState.classical[k]||0),0);return{id,occurrenceId,index:i,type:d.type,cost,hardGroups,costGap:Math.max(0,cost.total-total),affordable:getCardAffordabilityResult(id,p,{handOccurrenceId:occurrenceId})?.playable===true,synergy:(d.related||[]).filter(id=>known.has(id)).length,recentlyReturned:(recentReturns.get(occurrenceId)??-Infinity)>=turnSequence-4};}).filter(Boolean);}
 function resourceView(p=own()){return{...p.resourceState.classical,soul:p.resourceState.souls};}
 function resourceEvaluation(card,vector){const p=own(),copy={...p,resourceState:{...p.resourceState,classical:vector,souls:vector.soul||0}},result=evaluateCardAffordability({player:copy,cardId:card.id,costDefinition:card.cost,modifiers:[],context:{handOccurrenceId:card.occurrenceId}}),cost=card.cost,total=(cost.allowedForTotal||[]).reduce((sum,k)=>sum+Number(vector[k]||0),0),ratios=[cost.total?Math.min(1,total/cost.total):1,...result.requirementResults.filter(r=>r.required>0&&Number.isFinite(r.available)).map(r=>Math.min(1,r.available/r.required))];return{playable:result.playable,progress:ratios.reduce((a,b)=>a+b,0)/ratios.length};}
 function addVector(a,b,multiplier=1){const next={...a};for(const k of RESOURCE_KEYS)next[k]=Math.max(0,Number(a[k]||0)+Number(b[k]||0)*multiplier);return next;}
 function candidateProductions(card){const definition=supplyDefinition(card.id)?.production,bonus=AlphaP7.properties.get(card.occurrenceId),factor=hasActivePrstFavor(own(),'PRST000002')?2:1;if(!definition)return[];let variants=[];if(definition.kind==='choice')variants=RESOURCE_KEYS.map(resource=>({resource,vector:{[resource]:Number(definition.amount||3)+Number(bonus?.bazar||0)},rotating:true}));else if(['fixed','scaling'].includes(definition.kind)){if(definition.kind==='scaling'&&definition.update?.amount<0)return[];let vector=productionInitialVector(definition);for(const[k,v]of Object.entries(bonus?.production||{}))vector[k]=Number(vector[k]||0)+v;variants=[{vector,volatile:card.id==='R000028'}];}return variants.map(v=>({...v,vector:Object.fromEntries(Object.entries(v.vector).map(([k,n])=>[k,n*factor]))}));}
 function replacementPlans(cards){const p=own(),zone=qs(playerZoneSelector(p,'appro'));if(zone?.querySelector('.slot-appro')||cardsPlayedThisTurn>=MAX_PLAY)return[];const before=resourceView(p),plans=[];for(const old of p.supplies.slice(0,12)){const fc=findSupplyInstanceElement(p,old);if(old.botanicalStackId||['R000027','R000028'].includes(old.cardId)||!fc||!rt.inspectSupplyDiscard(p,old,fc).ok)continue;const removed=batch14CEffectiveSupplyProduction(p,old),base=addVector(before,removed,-1),definition=supplyDefinition(old.cardId)?.production;let futureBefore={...before};if(definition?.kind==='scaling'&&definition.update?.maximum){const k=definition.update.resource,factor=hasActivePrstFavor(p,'PRST000002')?2:1;futureBefore[k]+=Math.max(0,definition.update.maximum*factor-Number(removed[k]||0));}
  // Read-only native vacancy projection; never sent to commit.
  const vacancy={isConnected:fc.isConnected,dataset:{player:p.key},classList:{contains:name=>name==='slot-appro'},closest:selector=>fc.closest(selector)};
  for(const card of cards.filter(c=>c.type==='Approvisionnement')){if(!validateCardActionStart({player:p,cardId:card.id,slot:vacancy,handOccurrenceId:card.occurrenceId}).valid||!getCardAffordabilityResult(card.id,p,{handOccurrenceId:card.occurrenceId})?.playable)continue;
   for(const production of candidateProductions(card)){const after=addVector(base,production.vector),benefit=supplyReplacementGain({before,after,cards,evaluate:resourceEvaluation});if(!benefit.allowed)continue;if((production.rotating||production.volatile)&&cards.some(c=>c.hardGroups.some(group=>group.some(k=>before[k]>0)&&group.every(k=>!(base[k]>0)))))continue;const future=supplyReplacementGain({before:futureBefore,after,cards,evaluate:resourceEvaluation});if(future.reason==='loses-playable-card'||future.reason==='loses-essential-resource'||future.gain<-.05)continue;plans.push({key:'replace:'+old.instanceId+':'+card.occurrenceId+':'+(production.resource||''),type:'replace-supply',id:card.id,occurrenceId:card.occurrenceId,retire:old.instanceId,resourceChoice:production.resource||null,score:45+Math.min(9,benefit.gain),reason:'demonstrated-hand-benefit',benefit});}
  }
 }return plans.sort((a,b)=>b.score-a.score||a.key.localeCompare(b.key)).slice(0,1);}

 function enumerate(){
  const p=own();if(currentPlayer!==p?.key||gameOver||turnTransitionInProgress||pendingDecisionModal||window.AlphaP6Presentation?.busy)return[];
  const actions=[],servantSlot=qs(playerZoneSelector(p,'servants'))?.querySelector('.slot'),supplySlot=qs(playerZoneSelector(p,'appro'))?.querySelector('.slot-appro');
  for(let i=0;i<p.hand.length;i++){const id=p.hand[i],card=CARDS_DATA[id],occurrenceId=batch03HandOccurrenceAt(p,i);if(!card||isBatch15DGabarEvolutionSpell(id))continue;const slot=card.type==='Serviteur'?servantSlot:card.type==='Approvisionnement'?supplySlot:null;
   const requirement=cardTargetRequirement(id),possible=requirement?targetCombinations(legalTargetsForRequirement(id,p).map(fc=>fc.dataset.instance||fc.dataset.supplyInstance),requirement.min||1,requirement.max||1):[null];
   for(const selectedTargetIds of possible){const check=validateCardActionStart({player:p,cardId:id,slot,selectedTargetIds,handOccurrenceId:occurrenceId}),cost=getCardAffordabilityResult(id,p,{handOccurrenceId:occurrenceId});if(!check.valid||!(cost?cost.playable:checkResources(id,p)))continue;let score=card.type==='Approvisionnement'?50:card.type==='Serviteur'?30+Math.min(10,Number(card.atk||0)):20;if(id==='S000056'){const fc=livingServantCardsForPlayer(p).find(n=>selectedTargetIds?.includes(n.dataset.instance)),d=CARDS_DATA[fc?.dataset.id]||{},enemy=opponentOf(p),foes=livingServantCardsForPlayer(enemy);const assessment=protectionValue({...combatView(fc),legal:!!fc,protected:fc?.dataset.batch06DeplacementInstantane==='1',temporary:fc?.dataset.batch15aTemporary==='1',periodicDanger:Number(fc?.dataset.burning||0)>0,cost:d.cost,abilityValue:(d.kws||[]).filter(k=>!['Aria','Lenya','Sélène','Nourriture','Fer','Bois','Pierre','Écho','Approvisionnement','Sort'].includes(k)).length*3+(['H000041','H000042','H000043','H000044','H000045','GOB000013','ORC000010'].includes(fc?.dataset.id)?12:0)},{enemyAttack:foes.filter(n=>!isColdLocked(n)&&!isBatch15CPetrified(n)&&!isBatch04Hypnotized(n)).reduce((max,n)=>Math.max(max,Number(n.dataset.atk||0)),0),handSpace:p.hand.length-1<MAX_HAND});score=assessment.score;}if(['S000003','S000010','S000070'].includes(id)){
 const allies=livingServantCardsForPlayer(p),target=allies.find(n=>selectedTargetIds?.includes(n.dataset.instance)),foes=livingServantCardsForPlayer(opponentOf(p)),threat=publicHealingThreat(foes.map(n=>({atk:Number(n.dataset.atk),cold:isColdLocked(n),hypnotized:isBatch04Hypnotized(n),petrified:isBatch15CPetrified(n),entraved:isBatch14ETiaraEntraved(n)}))),boost=allies.some(n=>['EDB000005','EDB000006'].includes(n.dataset.id))?2:1;
 const healed=id==='S000003'?allies:id==='S000010'?target?[target,...batch03AdjacentServants(target)]:[]:target?[target]:[];
 const decision=healingValue({cost:resolveCardCost({player:p,cardId:id,context:{handOccurrenceId:occurrenceId}})?.effectiveCost?.total??CARDS_DATA[id].cost,targets:healed.map(n=>({hp:Number(n.dataset.pdv),max:Number(n.dataset.pdvMax),atk:Number(n.dataset.atk),threat,heal:id==='S000003'?Number(n.dataset.atk)*boost:id==='S000010'?n===target?6:2:Number(n.dataset.pdvMax),cleanse:id==='S000070',negative:!!(n.dataset.burning||n.dataset.frozen||n.dataset.frozen_cdg||n.dataset.batch06Disease||isBatch04Hypnotized(n))}))});score=decision.score;
 }actions.push({key:'play:'+occurrenceId+':'+(selectedTargetIds||[]).join(','),type:'play',id,occurrenceId,selectedTargetIds,score});}
  }
  for(const attacker of livingServantCardsForPlayer(p)){
   const model=attackTargetModel(attacker);
   const allies=livingServantCardsForPlayer(p),a=combatView(attacker),context={ownCount:allies.length,allyAttack:allies.filter(n=>n!==attacker&&!attackRefusal(n)).reduce((sum,n)=>sum+Number(n.dataset.atk||0),0)};
   for(const target of model.servants){const assessment=sacrificeAssessment(scoreNoviceAttack(a,combatView(target),context),attacker);actions.push({key:'attack:'+attacker.dataset.instance+':'+target.dataset.instance,type:'attack',attacker:attacker.dataset.instance,target:target.dataset.instance,...assessment});}
   if(model.avatar&&attacker.dataset.id!=='EDG000012'){const enemy=opponentOf(p),reduction=Number(batch09ProtectrollReduction(enemy,a.atk).amount);const assessment=sacrificeAssessment(scoreNoviceAttack(a,null,{...context,avatar:true,avatarHp:batch09AvatarHp(enemy),avatarReduction:a.atk-reduction}),attacker,{avatar:true});actions.push({key:'avatar:'+attacker.dataset.instance,type:'avatar',attacker:attacker.dataset.instance,...assessment});}
  }
  const enemy=opponentOf(p),publicBoard=[...livingServantCardsForPlayer(p),...livingServantCardsForPlayer(enemy)];
  // Any unresolved public trigger that could alter a later attack invalidates this narrow proof.
  // Plain attacks which kill the avatar immediately remain available through the normal scorer.
  const risky=publicBoard.some(fc=>{if(fc.dataset.id==='TRL000010'&&fc.dataset.player===enemy.key)return false;const d=CARDS_DATA[fc.dataset.id]||{},text=String(d.cap||'')+' '+String(d.detail||'');return /Vengeance|mort|cimetière|meurt|détruit|détrui|gagne|tant que|chaque fois|PDV de.*avatar|points de vie.*avatar/i.test(text)||(d.kws||[]).includes('Vengeance');})||p.characterId==='uram';
  const candidates=actions.filter(a=>a.type==='avatar').map(a=>{const fc=livingServantCardsForPlayer(p).find(n=>n.dataset.instance===a.attacker),view=combatView(fc),raw=Math.max(0,Number(fc.dataset.atk||0));return{key:a.key,legal:true,damage:Number(batch09ProtectrollReduction(enemy,raw).amount),continuationCertain:!risky,ownAvatarLoss:0};});
  const proof=certainAvatarWin({hp:batch09AvatarHp(enemy),ownHp:batch09AvatarHp(p),candidates,cancellations:window.AlphaP8CAvatars?.canMirror(enemy)?1:0});
  if(proof){const first=actions.find(a=>a.key===proof.keys[0]);first.score=10000;first.reason='certain-public-direct-win';first.proof=proof;}
  if(!proof&&!risky&&!window.AlphaP8CAvatars?.canMirror(enemy)){const view=fc=>({...combatView(fc),instance:fc.dataset.instance,atk:Number(fc.dataset.atk||0),pdv:Number(fc.dataset.pdv||fc.querySelector('.fc-pdv-val')?.textContent||0),simpleCombat:!String(CARDS_DATA[fc.dataset.id]?.cap||'').replace(/\[(Rempart|Vigilance|Rage|Camouflage)\]/g,'').trim(),bypass:['EN000006','N000006','TRL000011'].includes(fc.dataset.id)||fc.dataset.batch14dHirinBypassRempart==='1',rempart:fc.dataset.rempart==='1',disabled:isColdLocked(fc)||isBatch04Hypnotized(fc),visible:!(CARDS_DATA[fc.dataset.id]?.kws||[]).includes('Camouflage')||fc.dataset.camoBroken==='1',continuationCertain:true,avatarDamage:Number(batch09ProtectrollReduction(enemy,Number(fc.dataset.atk||0)).amount)});
   const plan=certainCombatWin({hp:batch09AvatarHp(enemy),ownHp:batch09AvatarHp(p),attackers:livingServantCardsForPlayer(p).filter(fc=>!attackRefusal(fc)).map(view),enemies:livingServantCardsForPlayer(enemy).map(view)});
   if(plan){const intent=plan.actions[0],first=actions.find(a=>a.type===intent.type&&a.attacker===intent.attacker&&(intent.type==='avatar'||a.target===intent.target));if(first){first.score=10000;first.reason='certain-public-combat-win';first.proof=plan;}}
  }
  if(window.AlphaP8CAvatars?.canIanna(p))actions.push({key:'avatar-ianna',type:'avatar-ability',score:40,reason:'source-avatar-ability'});
  const plans=handPlans();actions.push(...replacementPlans(plans));
  if(getHandCapacityStatus(p).full&&lastReturnedTurn!==turnSequence&&!actions.some(a=>['play','replace-supply'].includes(a.type)&&a.score>0)){
   const annotated=plans.map(c=>{const vectors=c.type==='Approvisionnement'?candidateProductions(c):[];const indispensable=vectors.some(v=>Object.keys(v.vector).some(resource=>v.vector[resource]>0&&plans.some(other=>other!==c&&other.hardGroups.some(group=>group.includes(resource)&&group.every(k=>!(p.resourceState.classical[k]>0)))&&plans.filter(s=>s!==c&&s.type==='Approvisionnement').every(s=>candidateProductions(s).every(v=>!(v.vector[resource]>0))))));return{...c,indispensable};});const chosen=rankHandReturns(annotated)[0];if(chosen&&canReturnFullHandCardToDeck(p,chosen.occurrenceId).ok)actions.push({key:'return:'+chosen.occurrenceId,type:'return-hand',id:chosen.id,occurrenceId:chosen.occurrenceId,score:1,reason:'full-hand-no-useful-card-play',explanation:chosen.explanation,ranking:rankHandReturns(annotated).map(c=>({id:c.id,occurrenceId:c.occurrenceId,score:c.returnScore,explanation:c.explanation}))});
  }
  actions.push({key:'end',type:'end-turn',score:0,reason:'abstention-available'});return actions;
 }
 const adapter={token:()=>({generation,epoch:AlphaP6Presentation.epoch,turn:turnSequence,player:own()}),sameToken:t=>t.generation===generation&&t.epoch===AlphaP6Presentation.epoch&&t.turn===turnSequence&&t.player===own()&&currentPlayer===own()?.key,finished:()=>gameOver||!rt.isLive(),observe,enumerate,execute:async(action,{signal,token})=>{
  if(signal.aborted||!adapter.sameToken(token))return{success:false,reason:'stale-ai-action'};if(!enumerate().some(a=>a.key===action.key))return{success:false,reason:'action-became-illegal'};
  const identity={generation,epoch:AlphaP6Presentation.epoch,turn:turnSequence,player:own().key,actionId:++actionSequence,key:action.key};
  pointerIdentity=identity;pointerOwner=identity;try{
   const stops=gestureStops(action),scale=AlphaP6Presentation.scale,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   await cadence.wait(signal,identity,scale,async({duration,signal:gestureSignal})=>{
    const gestureMs=(reduced?80*stops.length:450*stops.length)*scale;
    await AlphaP6PresentationCore.delay(Math.max(0,duration-gestureMs),gestureSignal);
    await pointer.gesture(stops,{signal:gestureSignal,isCurrent:()=>adapter.sameToken(token)&&!gameOver,scale,retain:true,origin:()=>qs(playerZoneSelector(own(),'avatar'))?.querySelector('.av-portrait')});
   });
  }catch(error){if(error?.name==='NotFoundError'||(error?.name==='AbortError'&&gameOver)){clearPointerFor(identity);return{success:false,reason:'action-became-illegal'};}throw error;}finally{if(pointerIdentity===identity)pointerIdentity=null;}
  if(signal.aborted||!adapter.sameToken(token)){clearPointerFor(identity);return{success:false,reason:'stale-ai-action'};}
  if(!enumerate().some(a=>a.key===action.key)){clearPointerFor(identity);return{success:false,reason:'action-became-illegal'};}
  timeline.push({phase:'action-start',time:performance.now(),...identity});scope={generation,signal,token,identity,action};try{
   if(action.type==='avatar-ability')return await rt.computerCommand(()=>rt.avatarAbility());
   if(action.type==='return-hand'){const result=await rt.computerCommand(()=>returnFullHandCardToDeck(own(),action.occurrenceId));if(result.success){lastReturnedTurn=turnSequence;for(const[id,turn]of recentReturns)if(turn<turnSequence-4)recentReturns.delete(id);recentReturns.set(action.occurrenceId,turnSequence);ai.journal.push({type:'full-hand-return',result,ranking:action.ranking});}return result;}
   if(action.type==='replace-supply'){
    const planned=replacementPlans(handPlans()).find(p=>p.key===action.key);if(!planned)return{success:false,reason:'replacement-plan-changed'};
    const removed=await rt.computerCommand(()=>discardSupplyInstanceToOwnCemetery(own(),action.retire,{reason:'ai-supply-improvement'}));if(!removed.success)return removed;await rt.waitNativeCommand();if(signal.aborted||!adapter.sameToken(token)||gameOver)return{success:false,reason:'replacement-interrupted-after-retirement',retired:removed};
    const slot=qs(playerZoneSelector(own(),'appro')).querySelector('.slot-appro'),check=validateCardActionStart({player:own(),cardId:action.id,slot,handOccurrenceId:action.occurrenceId});if(!check.valid||!getCardAffordabilityResult(action.id,own(),{handOccurrenceId:action.occurrenceId})?.playable){ai.journal.push({type:'replacement-became-illegal',retired:removed,check});return{success:false,reason:'replacement-became-illegal',retired:removed};}
    await pointer.gesture([()=>AlphaP6Presentation.physical(own(),action.occurrenceId,'hand'),()=>slot],{signal,isCurrent:()=>adapter.sameToken(token)&&!gameOver,scale:AlphaP6Presentation.scale,retain:true});
    const placed=await rt.computerCommand(()=>playCard(action.id,slot,{handOccurrenceId:action.occurrenceId,returnActionValidation:true}));ai.journal.push({type:'supply-replacement',retired:removed,placed,benefit:action.benefit});return{...placed,retired:removed};
   }
   if(action.type==='end-turn')return await rt.computerCommand(()=>endTurn());if(action.type==='play'){const p=own(),card=CARDS_DATA[action.id],slot=card.type==='Sort'?null:qs(playerZoneSelector(p,card.type==='Serviteur'?'servants':'appro')).querySelector(card.type==='Serviteur'?'.slot':'.slot-appro');return await rt.computerCommand(()=>playCard(action.id,slot,{handOccurrenceId:action.occurrenceId,selectedTargetIds:action.selectedTargetIds,returnActionValidation:true}));}
   return await rt.computerCommand(async()=>{const attacker=document.querySelector('.fc[data-instance="'+CSS.escape(action.attacker)+'"]');if(!attacker)return{success:false,reason:'attacker-disappeared'};tryAttack(attacker);if(attackingFC!==attacker)return{success:false,reason:'attack-no-longer-legal'};if(action.type==='avatar')await attackAvatar(attacker,opponentOf(own()));else await resolveCombat(attacker,document.querySelector('.fc[data-instance="'+CSS.escape(action.target)+'"]'));cancelAttack();return{success:true};});
  }finally{try{await batch15fDrainDraws();await window.AlphaP6Presentation?.drain();await AlphaP6Turns.notices();await settleVisible(signal);}finally{timeline.push({phase:'presentation-end',time:performance.now(),...identity,status:signal.aborted?'cancelled':'complete'});timeline.push({phase:'action-settled',time:performance.now(),...identity});scope=null;}}
 }};
 ai=createNoviceAI(adapter,{seed:session.seed,maxActions:Infinity,maxMilliseconds:Infinity,yieldControl:async signal=>{
  const identity={generation,epoch:AlphaP6Presentation.epoch,turn:turnSequence,player:own().key};
  await AlphaP6Turns.wait(own(),signal);await window.AlphaP6Presentation?.drain();await AlphaP6Turns.notices();
  timeline.push({phase:'presentation-settled',time:performance.now(),...identity});
  // Cadence and its purely visual gesture are awaited together after the legal choice.
 }});
 const cancelTurn=ai.cancel;ai.cancel=()=>{pointer.cancel();cancelTurn();};
 const runTurn=ai.runTurn;ai.runTurn=async(...args)=>{try{return await runTurn(...args);}finally{if(!ai.running)pointer.cancel();}};
 window.AlphaP6Novice={ai,adapter,timeline,cadence,pointer,noteVisible,combatView,deckId:session.computer.deckId,policy:'Politique Novice réutilisée sur le pool de difficulté choisi, sans bonus caché',cancel:()=>{pointer.cancel();ai.cancel();}};
 addEventListener('pagehide',()=>{generation++;pointer.cancel();ai.cancel();},{once:true});
 const previousApply=applySelectedScenario;applySelectedScenario=function(...args){generation++;pointer.cancel();ai.cancel();return previousApply(...args);};

 rt.ai=ai;attachP8EReview(rt);attachP8DReview(rt);attachP8CReview(rt);attachP7BReview(rt);attachP7CReview(rt);return window.AlphaP6Novice;
}
