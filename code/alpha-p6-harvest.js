(() => {
 'use strict';
 const rules=AlphaP6HarvestRules,rt=AlphaP6Runtime;
 const harvests=p=>(p?.supplies||[]).filter(i=>i.cardId==='R000028');
 const protectedByDruid=p=>livingServantCardsForPlayer(p).some(fc=>fc.dataset.id==='EDG000008'&&canResolveServantAbility(fc,{triggerType:'passive'}));
 function project(p){recomputeClassicalResources(p);for(const i of harvests(p))projectSupplyInstanceToDom(p,i);updateTestResourcePanel();}
 function sync(p){const list=harvests(p);if(!list.length)return false;const present=protectedByDruid(p),changed=rules.protect(list,present,!!p.p6HarvestDruidPresent,turnSequence);p.p6HarvestDruidPresent=present;return changed;}
 const create=createSupplyRuntimeInstance;createSupplyRuntimeInstance=function(player,id,fc){const instance=create(player,id,fc);if(id==='R000028'&&instance)rules.state(instance);return instance;};
 const passives=syncBatch05Passives;syncBatch05Passives=function(...args){const result=passives(...args);for(const p of [player1,player2].filter(Boolean))if(sync(p))project(p);return result;};
 const played=rt.onPlayedFromHand;
 rt.onPlayedFromHand=function(context,fc){played?.(context,fc);const p=playerState(context.player);if(context.card.type!=='Serviteur'||Number(context.classicalContribution?.nourriture||0)<1)return;sync(p);const selected=rules.consume(harvests(p),protectedByDruid(p),turnSequence,gameRandom);if(selected){project(p);rt.events.push({type:'harvest-consumed',turn:turnSequence,playedCardId:context.cardId,instanceId:selected.instanceId,production:selected.currentProduction.nourriture,regeneration:{...rules.state(selected)}});}};
 const scaling=updateScalingSupplies;updateScalingSupplies=async function(player,timing,marker){const result=await scaling(player,timing,marker);const p=playerState(player);if(p&&timing==='ownerTurnStart'){const floorChanged=sync(p),recovered=rules.recover(harvests(p),turnSequence);if(floorChanged||recovered.length){project(p);rt.events.push({type:'harvest-recovered',turn:turnSequence,instances:recovered.map(i=>({id:i.instanceId,production:i.currentProduction.nourriture,regeneration:{...rules.state(i)}}))});}}return result;};
 rt.ready.add('R000028');rt.harvest={rules,harvests,sync};
 const resources={classical:{aria:30,bois:30,fer:30,lenya:30,nourriture:30,pierre:30,selene:30},souls:0};
 SCENARIOS['alpha-p6-harvest']={label:'P6 B — Récoltes : consommation, Druide et cycles',participants:['p6Player','p6Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:{hand:['R000028','R000028','DIV000014','DIV000015','EDG000008'],drawPile:['DIV000014','DIV000014','DIV000014','H000018'],startingDeckCardIds:[...Array(15).fill('EDG000001'),'R000028','R000028','DIV000014','DIV000015','EDG000008'],resources,initialSupplyCardId:'R000020',initialSupplyMultiplier:10,servants:[],avatarHp:30},player2:{hand:[],drawPile:[],resources:{},servants:[],avatarHp:30}}};
 const setup=applyScenarioTestSetup;applyScenarioTestSetup=function(...args){const result=setup(...args);if(selectedScenarioId()==='alpha-p6-harvest'&&new URLSearchParams(location.search).get('case')==='druid-arrival'){for(const id of ['R000028','R000028']){const slot=qs(playerZoneSelector(player1,'appro')).querySelector('.slot-appro');slot.outerHTML=buildFC(id,player1.key);registerSupplyInstance(player1,qs(playerZoneSelector(player1,'appro')).querySelectorAll('.fc[data-id="R000028"]')[harvests(player1).length]);}const list=harvests(player1);list.forEach((i,n)=>{i.currentProduction.nourriture=n;Object.assign(rules.state(i),{active:n===0,activatedAt:0,lastRecoveryTurn:null});});project(player1);}return result;};
})();

// Isolated payment review: exactly three new IDs, ordinary runtime plays.
(() => {
 const setup=applyScenarioTestSetup;
 applyScenarioTestSetup=function(...args){
  const mode=new URLSearchParams(location.search).get('case');
  if(selectedScenarioId()!=='alpha-p6-harvest'||!['payment-choice','payment-food'].includes(mode))return setup(...args);
  const original=activeScenario.testSetup.player1;
  activeScenario.testSetup.player1={...original,hand:['H000038','DIV000019','H000018'],resources:{classical:{},souls:0},initialSupplyCardId:null,testSupplies:mode==='payment-choice'?['R000025','R000006','R000020']:['R000001']};
  let result;try{result=setup(...args);}finally{activeScenario.testSetup.player1=original;}
  if(mode==='payment-choice'){const bazar=player1.supplies.find(i=>i.cardId==='R000025');setBazarProduction(player1,bazar,'aria');}
  for(let i=0;i<2;i++){const slot=qs(playerZoneSelector(player1,'appro')).querySelector('.slot-appro'),row=slot.parentElement,index=[...row.children].indexOf(slot);slot.outerHTML=buildFC('R000028',player1.key);registerSupplyInstance(player1,row.children[index]);}
  recomputeClassicalResources(player1);for(const instance of AlphaP6Runtime.harvest.harvests(player1))projectSupplyInstanceToDom(player1,instance);updateTestResourcePanel();
  return result;
 };
})();
