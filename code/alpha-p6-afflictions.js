(() => {
 'use strict';
 const runtime=AlphaP6Runtime,own=p=>livingServantCardsForPlayer(p),enemy=p=>own(opponentOf(p));
 const emit=(type,detail)=>runtime.events.push({type,...detail,turn:turnSequence});
 function disease(target,p,id,increase=false){if(!target?.isConnected||target.dataset.dead||!canAffectTarget({sourcePlayer:p,sourceCardId:id,targetFC:target,effectKind:'disease',isAbility:true}))return false;const before=Number(target.dataset.batch06Disease||0);target.dataset.batch06Disease=String(before?before+(increase?1:0):1);target.dataset.batch06DiseaseSourcePlayer=playerKey(p);syncBatch06DiseaseCounter(target);emit('pestilence-applied',{id,target:targetSummary(target),before});return true;}
 async function corrupt(target,p,source){if(!target)return{success:false,reason:'no-target'};const burn=await applyEmbrasement(target,{sourcePlayer:p,sourceCardId:'DIV000020',sourceInstanceId:source?.dataset.instance});const infected=disease(target,p,'DIV000020');return{success:burn.success||infected,burn,infected,target:targetSummary(target)};}
 const requirement=cardTargetRequirement;cardTargetRequirement=function(id){return id==='S000068'?{side:'enemy',zone:'servants',cardType:'Serviteur',required:true,min:1,max:1,effectKind:'damage'}:requirement(id);};
 const play=playCard;playCard=async function(id,slot,options={}){
  if(id==='S000068'&&!options.selectedTargetIds&&!options.targetInstanceIds){const p=playerState(currentPlayer),cost=getCardAffordabilityResult(id,p,{handOccurrenceId:options.handOccurrenceId});if(!cost?.playable)return{success:false,reason:'not-affordable'};const targets=legalTargetsForRequirement(id,p);if(!targets.length)return{success:false,reason:'no-valid-target'};const chosen=await chooseBoardTargets({title:'Boule de feu',prompt:'Quel serviteur viser avec la boule de feu ?',panelClass:'p6-spell-choice-panel',targets,minCount:1,maxCount:1,canCancel:true});if(!chosen.length)return{success:false,reason:'cancelled'};options={...options,selectedTargetIds:chosen.map(fc=>fc.dataset.instance)};}
  return play(id,slot,options);
 };
 const sort=triggerSort;triggerSort=async function(id,player,context={}){
  if(id!=='S000068')return sort(id,player,context);const p=playerState(player),targetResult=evaluateTargetRequirement(id,{player:p,selectedTargetIds:context.selectedTargetIds});if(!targetResult.allowed)return{success:false,reason:targetResult.code};const target=resolveBoardTargetReferences(context.selectedTargetIds)[0];if(!target)return{success:false,reason:'target-disappeared'};
  window.AlphaP6Presentation?.close();recordCommittedSpell(id,p);const adjacent=batch03AdjacentServants(target),amount=4+Math.floor(gameRandom()*3);const died=await tryApplyAbilityDamage({sourcePlayer:p,sourceCardId:id,targetFC:target,amount,directSpellDamage:true});const burns=[];for(const victim of died?adjacent:[target])if(victim.isConnected&&!victim.dataset.dead)burns.push(await applyEmbrasement(victim,{sourcePlayer:p,sourceCardId:id}));const result={success:true,amount,initialTargetDied:died,burns};emit('fireball',result);if(window.AlphaP6Presentation)await AlphaP6Presentation.spellMessage(id,p,"UNE BOULE DE FEU S'EST ÉCRASÉE À L'AUTRE BOUT DU CHAMP DE BATAILLE !");return result;
 };
 const initiative=triggerInitiative;triggerInitiative=async function(id,player,context={}){
  if(!['DIV000020','EDB000016','EN000013'].includes(id))return initiative(id,player,context);const p=playerState(player),source=context.sourceInstanceId?document.querySelector('.fc[data-instance="'+CSS.escape(context.sourceInstanceId)+'"]'):findBoardCard(p,id);if(!canResolveServantAbility(source,{triggerType:'initiative'}))return{success:false,reason:'ability-locked'};if(!window.AlphaP6Presentation||id==='DIV000020')pulseBatch03Ability(source,'initiative');
  if(id==='EN000013'){const q=window.AlphaP6Presentation,generated=[];if(q)await q.pulse(source,'edn',{event:'sun-priest-source'});for(let i=0;i<2;i++)generated.push(q?await q.create(p,'S000068','edn'):addCardToHand(p,'S000068'));emit('sun-priest-generated',{generated});if(q&&generated.some(Boolean))await q.message("LE PRÊTRE IMPÉRIAL EN APPELLE À LA FUREUR DE ZARRACH ET PRÉPARE DE TERRIBLES SORTILÈGES !");return{success:true,generated};}
  if(id==='EDB000016'){
   const adversary=opponentOf(p),moved=[],q=window.AlphaP6Presentation;
   if(q)await q.pulse(source,'edb',{event:'winds-source'});
   for(let i=adversary.hand.length-1;i>=0;i--){
    const occurrenceId=batch03HandOccurrenceAt(adversary,i),cardId=adversary.hand[i],transfer=()=>moved.push(moveRuntimeZoneEntry({sourcePlayer:adversary,sourceZone:'hand',sourceIndex:i,targetPlayer:adversary,targetZone:'deck',reason:'priestess-of-winds'}));
    if(q){const from=q.hand(adversary,occurrenceId);await q.pulse(from,'edb',{event:'winds-return',occurrenceId});await q.flight({player:adversary,cardId,occurrenceId,from,to:q.zone(adversary,'deckBack'),hidden:adversary.key!==currentPlayer,onArrival:transfer});}else transfer();
   }
   shuffleRuntimeDeck(adversary,{sourceCardId:id});const draws=[];
   for(let i=0;i<3;i++)draws.push(q?await q.draw(adversary,id,'edb'):drawCardFromRuntimeDeck(adversary,{sourceCardId:id}));
   emit('winds-initiative',{moved,draws});if(q)await q.message("LES VENTS TEMPÉTUEUX ANIMÉS PAR LES ELFES SÈMENT LA PANIQUE !");return{success:true,moved,draws};
  }
  const targets=getAffectableTargets({sourcePlayer:p,sourceCardId:id,targets:enemy(p),effectKind:'disease',isAbility:true});const chosen=context.selectedTargetIds?resolveBoardTargetReferences(context.selectedTargetIds).filter(fc=>targets.includes(fc)):await chooseBoardTargets({title:'Maléfice surpuissant',panelClass:'p6-spell-choice-panel',canCancel:true,prompt:"Sur quel laquais de l'adversaire le Mage corrompu doit-il exercer son pouvoir ?",targets,minCount:1,maxCount:1});const target=chosen[0];if(target)source.dataset.p6CorruptFirstTarget=target.dataset.instance;const result=await corrupt(target,p,source);emit('corrupt-initiative',result);return result;
 };
 const vengeance=triggerVengeance;triggerVengeance=async function(id,player,source,killer,context={}){
  if(!['DIV000020','EDB000016'].includes(id))return vengeance(id,player,source,killer,context);if(isColdLocked(source)||source.dataset.batch15cPetrified==='1')return{success:false,reason:'ability-locked',destination:'graveyard'};const p=playerState(player);if(!window.AlphaP6Presentation||id==='DIV000020')pulseBatch03Ability(source,'vengeance');
  if(id==='DIV000020'){const targets=getAffectableTargets({sourcePlayer:p,sourceCardId:id,targets:enemy(p).filter(fc=>fc.dataset.instance!==source.dataset.p6CorruptFirstTarget),effectKind:'disease',isAbility:true});const target=targets.length?targets[Math.floor(gameRandom()*targets.length)]:null;const result=await corrupt(target,p,source);emit('corrupt-vengeance',result);return{...result,destination:'graveyard'};}
  const adversary=opponentOf(p),entries=supplyDiscardEntries(adversary);if(!entries.length){emit('winds-vengeance-choice',{eligible:[],roll:null,chosen:null});return{success:false,reason:'no-enemy-supply',destination:'graveyard'};}const roll=entries.length>1?gameRandom():null,selected=entries[roll===null?0:Math.floor(roll*entries.length)],chosen=[selected.instance.instanceId];emit('winds-vengeance-choice',{eligible:entries.map(e=>e.instance.instanceId),roll,chosen:chosen[0]});let result={success:false,reason:'no-selection'};const q=window.AlphaP6Presentation;
  if(chosen.length){
   const instance=supplyInstanceById(adversary,chosen[0]),from=findSupplyInstanceElement(adversary,instance);
   if(q){await q.pulse(source,'edb',{event:'winds-vengeance-source'});await q.pulse(from,'edb',{event:'winds-supply'});await q.flight({player:adversary,cardId:instance.cardId,occurrenceId:instance.instanceId,from,to:q.zone(adversary,'cemetery'),onArrival:()=>{result=sendSupplyInstanceToCemetery(adversary,chosen[0],{reason:'priestess-vengeance'});}});}
   else result=sendSupplyInstanceToCemetery(adversary,chosen[0],{reason:'priestess-vengeance'});
  }
  emit('winds-vengeance',result);if(q&&result.success)await q.message("Dans un dernier souffle, la Prêtresse des vents libère une puissante tornade, emportant une installation stratégique avec elle dans la mort.");return{...result,destination:'graveyard'};
 };
 // Combat planning is reached only after the native attack legality gates.
 const combat=batch05CombatPlan;batch05CombatPlan=function(attacker,target,amount){if(target?.dataset.id==='MV000031'&&canResolveServantAbility(target,{triggerType:'attacked'}))disease(attacker,playerState(target.dataset.player),'MV000031',true);return combat(attacker,target,amount);};
 const event=recordCollectionBatch06Event;recordCollectionBatch06Event=function(type,detail={}){const result=event(type,detail);if(type==='pestilence-tick'&&Number(detail.actualDamage)>0){for(const p of [player1,player2])for(const priest of own(p).filter(fc=>fc.dataset.id==='MV000031'&&canResolveServantAbility(fc,{triggerType:'pestilence-damage'}))){const heal=applyHeal(priest,detail.actualDamage);emit('putrefaction-heal',{priest:targetSummary(priest),actualDamage:detail.actualDamage,heal});}}return result;};
 for(const id of ['DIV000020','MV000031','S000068','EN000013','EDB000016'])runtime.ready.add(id);
 runtime.disease=disease;
 const resources={classical:{aria:30,lenya:30,selene:30,bois:30,fer:30,pierre:30,nourriture:30},souls:20};
 const setup=(hand,servants=[],drawPile=[])=>({hand,servants,drawPile,resources,avatarHp:25,initialSupplyCardId:'R000020',initialSupplyMultiplier:15});
 SCENARIOS['alpha-p6-afflictions']={label:'P6 C — Mage, putréfaction et Boule de feu',participants:['p6Player','p6Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:setup(['DIV000020','MV000031','S000068']),player2:setup([],[{id:'H000001',atk:1,pdv:4,pdvMax:4,prepared:true},{id:'H000005',atk:1,pdv:12,pdvMax:12,prepared:true},{id:'H000006',atk:1,pdv:12,pdvMax:12,prepared:true}])}};
 SCENARIOS['alpha-p6-sun']={label:'P6 H — Prêtre du soleil et Boules de feu',participants:['p6Player','p6Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:setup(['EN000013']),player2:setup([],[{id:'H000005',pdv:20,pdvMax:20,prepared:true}])}};
 SCENARIOS['alpha-p6-winds']={label:'P6 F — Prêtresse des vents',participants:['p6Player','p6Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:setup(['EDB000016']),player2:setup(['H000001','H000018'],[],['H000005','H000006','H000010'])}};

 if(new URLSearchParams(location.search).get('case')==='assassinat'){
  SCENARIOS['alpha-p6-afflictions']={label:'P6D — Assassinat : contours du sélecteur',participants:['p6Player','p6Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:setup(['S000005']),player2:setup([],['H000005','H000006','H000018','N000007','EDG000015','H000034'].map(id=>({id,prepared:true})))}};
 }
})();
