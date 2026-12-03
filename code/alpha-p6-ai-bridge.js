import {createNoviceAI,seededRandom} from './novice-ai.js';
// Confined to the isolated review scenario; Solo remains unavailable.
if(new URLSearchParams(location.search).get('scenario')==='alpha-p6-ai-rohen'){
 try{
 const data=await fetch('./ai-decks.v1.json').then(r=>{if(!r.ok)throw Error('AI deck data unavailable');return r.json();});
 const deck=data.decks.find(d=>d.deckId==='DECK_ROHEN_NOV1'),invalid=deck?.issues.filter(i=>!['UNIMPLEMENTED_CARD','UNIMPLEMENTED_AVATAR'].includes(i.code));
 if(!deck||deck.total!==60||invalid.length)throw Error('AI composition is not eligible for this review');
 const ids=deck.composition.flatMap(c=>Array(c.quantity).fill(c.id));if(ids.some(id=>!CARDS_DATA[id]||!getCanonicalCostDefinition(id)))throw Error('Missing card/payment dependency in AI review deck');
 CHARACTER_DEFS.p6Novice={...CHARACTER_DEFS.rohen,characterId:'rohen',name:'IA Novice — Rohen Tahir',deck:ids,startOui:[],startMaybe:[]};
 SCENARIOS['alpha-p6-ai-rohen']={label:'P6 — IA Novice : composition Rohen NOV1',participants:['p6Novice','raith'],fixedFirstParticipant:0,showTestResourcePanel:true};
 const reviewSelect=document.getElementById('scenarioSelect');
 if(reviewSelect&&!reviewSelect.querySelector('option[value="alpha-p6-ai-rohen"]'))reviewSelect.add(new Option(SCENARIOS['alpha-p6-ai-rohen'].label,'alpha-p6-ai-rohen'));
 window.__mythesRandom=seededRandom(61009);
 const initialHands=setupInitialHands;setupInitialHands=function(...args){const result=initialHands(...args);if(selectedScenarioId()==='alpha-p6-ai-rohen'){for(let i=0;i<5;i++)drawCardFromRuntimeDeck(player1,{refresh:false});}return result;};
 const timeline=[];let ai=null,scope=null,generation=0;
 const own=()=>player1,owns=()=>scope&&scope.generation===generation&&!scope.signal.aborted&&currentPlayer===own()?.key&&!gameOver;
 const boardChoice=chooseBoardTargets;chooseBoardTargets=function(config){if(!owns())return boardChoice(config);const available=[...(config.targets||[])].filter(fc=>fc.isConnected&&!fc.dataset.dead),chosen=available.slice(0,Math.min(config.maxCount??1,available.length));ai.journal.push({type:'board-choice',offered:available.map(targetSummary),chosen:chosen.map(targetSummary)});return Promise.resolve(chosen);};
 const zoneChoice=chooseZoneCards;chooseZoneCards=function(config){if(!owns())return zoneChoice(config);const chosen=[...(config.candidates||[])].slice(0,config.maxCount??1);ai.journal.push({type:'legal-zone-choice',count:chosen.length});return Promise.resolve(chosen);};
 const murmures=chooseMurmuresDivinsReturnCard;chooseMurmuresDivinsReturnCard=function(player,revealed){if(!owns()||playerKey(player)!==own().key)return murmures(player,revealed);let index=0;for(let i=1;i<revealed.length;i++)if(Number(CARDS_DATA[revealed[i].cardId]?.cost||0)>Number(CARDS_DATA[revealed[index].cardId]?.cost||0))index=i;ai.journal.push({type:'revealed-card-choice',offered:revealed.map(r=>r.cardId),selected:index});return Promise.resolve(index);};
 const bazar=chooseBazarResource;chooseBazarResource=function(player,options={}){if(!owns()||playerKey(player)!==own().key)return bazar(player,options);const offered=resourceChoiceItems(options.exclude),chosen=[...offered].sort((a,b)=>Number(own().resourceState.classical[a.key]||0)-Number(own().resourceState.classical[b.key]||0))[0]?.key||null;ai.journal.push({type:'resource-choice',offered:offered.map(c=>c.key),chosen});return Promise.resolve(chosen);};
 const supplies=chooseSupplyInstances;chooseSupplyInstances=function(player,count,options){if(!owns())return supplies(player,count,options);const offered=supplyDiscardEntries(player),chosen=offered.length>=count?offered.slice(0,count).map(e=>e.instance.instanceId):[];ai.journal.push({type:'public-supply-choice',owner:playerKey(player),offeredCount:offered.length,chosen});return Promise.resolve(chosen);};
 const commit=commitCardPlay;commitCardPlay=function(transaction,options){if(scope&&(scope.generation!==generation||scope.signal.aborted))return Promise.resolve({success:false,reason:'stale-ai-action'});return commit(transaction,options);};
 function observe(){const p=own(),enemy=opponentOf(p);return{turn:turnSequence,playerId:p.key,ownHand:p.hand.map((id,i)=>({id,occurrenceId:batch03HandOccurrenceAt(p,i)})),ownResources:{...p.resourceState.classical,souls:p.resourceState.souls},ownBoard:livingServantCardsForPlayer(p).map(targetSummary),enemyBoard:livingServantCardsForPlayer(enemy).map(targetSummary),enemyHandCount:enemy.hand.length,enemyDeckCount:enemy.drawPile.length,enemyAvatarHp:batch09AvatarHp(enemy),ownAvatarHp:batch09AvatarHp(p)};}
 function enumerate(){
  const p=own();if(currentPlayer!==p?.key||gameOver||turnTransitionInProgress||pendingDecisionModal||window.AlphaP6Presentation?.busy)return[];
  const actions=[],servantSlot=qs(playerZoneSelector(p,'servants'))?.querySelector('.slot'),supplySlot=qs(playerZoneSelector(p,'appro'))?.querySelector('.slot-appro');
  for(let i=0;i<p.hand.length;i++){const id=p.hand[i],card=CARDS_DATA[id],occurrenceId=batch03HandOccurrenceAt(p,i);if(!card)continue;const slot=card.type==='Serviteur'?servantSlot:card.type==='Approvisionnement'?supplySlot:null;
   const requirement=cardTargetRequirement(id),possible=requirement?legalTargetsForRequirement(id,p).map(fc=>[fc.dataset.instance||fc.dataset.supplyInstance]):[null];
   for(const selectedTargetIds of possible){const check=validateCardActionStart({player:p,cardId:id,slot,selectedTargetIds,handOccurrenceId:occurrenceId}),cost=getCardAffordabilityResult(id,p,{handOccurrenceId:occurrenceId});if(!check.valid||!cost?.playable)continue;const score=card.type==='Approvisionnement'?50:card.type==='Serviteur'?30+Math.min(10,Number(card.atk||0)):20;actions.push({key:'play:'+occurrenceId+':'+(selectedTargetIds||[]).join(','),type:'play',id,occurrenceId,selectedTargetIds,score});}
  }
  for(const attacker of livingServantCardsForPlayer(p)){
   const model=attackTargetModel(attacker);
   for(const target of model.servants)actions.push({key:'attack:'+attacker.dataset.instance+':'+target.dataset.instance,type:'attack',attacker:attacker.dataset.instance,target:target.dataset.instance,score:10+(Number(attacker.dataset.atk)>=Number(target.dataset.pdv)?8:0)});
   if(model.avatar)actions.push({key:'avatar:'+attacker.dataset.instance,type:'avatar',attacker:attacker.dataset.instance,score:15});
  }
  actions.push({key:'end',type:'end-turn',score:-100});return actions;
 }
 const adapter={token:()=>({generation,turn:turnSequence,player:own()}),sameToken:t=>t.generation===generation&&t.turn===turnSequence&&t.player===own()&&currentPlayer===own()?.key,finished:()=>gameOver,observe,enumerate,execute:async(action,{signal,token})=>{
  if(signal.aborted||!adapter.sameToken(token))return{success:false,reason:'stale-ai-action'};if(!enumerate().some(a=>a.key===action.key))return{success:false,reason:'action-became-illegal'};
  timeline.push({phase:'action-start',time:performance.now(),generation,turn:turnSequence,key:action.key});scope={generation,signal};try{if(action.type==='end-turn'){await endTurn();return{success:true};}if(action.type==='play'){const p=own(),card=CARDS_DATA[action.id],slot=card.type==='Sort'?null:qs(playerZoneSelector(p,card.type==='Serviteur'?'servants':'appro')).querySelector(card.type==='Serviteur'?'.slot':'.slot-appro');return await playCard(action.id,slot,{handOccurrenceId:action.occurrenceId,selectedTargetIds:action.selectedTargetIds,returnActionValidation:true});}
   const attacker=document.querySelector('.fc[data-instance="'+CSS.escape(action.attacker)+'"]');if(!attacker)return{success:false,reason:'attacker-disappeared'};tryAttack(attacker);if(attackingFC!==attacker)return{success:false,reason:'attack-no-longer-legal'};if(action.type==='avatar')await attackAvatar(attacker,opponentOf(own()));else await resolveCombat(attacker,document.querySelector('.fc[data-instance="'+CSS.escape(action.target)+'"]'));cancelAttack();return{success:true};
  }finally{try{await batch15fDrainDraws();await window.AlphaP6Presentation?.drain();}finally{timeline.push({phase:'action-settled',time:performance.now(),generation,turn:turnSequence,key:action.key});scope=null;}}
 }};
 ai=createNoviceAI(adapter,{seed:61009,maxActions:24,maxMilliseconds:180000,yieldControl:async signal=>{
  await window.AlphaP6Presentation?.drain();
  await AlphaP6PresentationCore.delay(AlphaP6Presentation.durations.think*AlphaP6Presentation.scale,signal);
 }});
 window.AlphaP6Novice={ai,adapter,timeline,deckId:deck.deckId,resourceReserve:'Randall: minimum 4 Aria, reachable with the refreshed NOV1 composition; bounded native witness retained in the P6B audit',cancel:()=>ai.cancel()};
 addEventListener('pagehide',()=>{generation++;ai.cancel();},{once:true});
 const previousApply=applySelectedScenario;applySelectedScenario=function(...args){generation++;ai.cancel();return previousApply(...args);};
 const panel=document.createElement('div');panel.style.cssText='position:fixed;right:15px;bottom:15px;z-index:20000;background:#170e20;color:#ecd78e;border:1px solid #c8a84b;padding:8px;max-width:330px;font:14px Georgia';panel.textContent='Recette IA Novice — Rohen NOV1. Composition actualisée : le minimum de 4 Aria de Randall est atteignable. ';
 const button=document.createElement('button');button.textContent='Jouer le tour de l’IA';button.onclick=async()=>{button.disabled=true;try{const result=await ai.runTurn();panel.dataset.lastResult=result.reason;console.info('P6 AI turn',result);}finally{button.disabled=false;}};panel.append(button);document.body.append(panel);
 window.AlphaP6AISetupResolve();
 }catch(error){window.AlphaP6AISetupReject(error);throw error;}
}
