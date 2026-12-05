import {createNoviceAI,seededRandom} from './novice-ai.js';
import {scoreNoviceAttack} from './novice-tactics.js';
import {createNovicePointer} from './novice-pointer.js';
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
 const spellCadenceCase=new URLSearchParams(location.search).get('case')==='spells';
 if(spellCadenceCase){
  // Isolated presentation witness: native costs and actors, generous test supplies.
  // This fixture does not establish NOV1 draw probability or deck viability.
  SCENARIOS['alpha-p6-ai-rohen'].testSetup={player1:{hand:['H000001','H000018','S000063','S000063','S000061'],drawPile:['H000018','S000063'],resources:{classical:{aria:20,lenya:20,selene:20,nourriture:20,fer:20,bois:20,pierre:20},souls:0},initialSupplyCardId:'R000020',initialSupplyMultiplier:20,avatarHp:30},player2:{hand:[],drawPile:['H000001','H000001'],servants:[{id:'H000005',pdv:30,pdvMax:30,prepared:true},{id:'H000006',pdv:30,pdvMax:30,prepared:true}],resources:{},avatarHp:30}};
 }
 const reviewCase=new URLSearchParams(location.search).get('case')||'';
 const smallCases={
  gabar:{player1:{hand:['H000032'],drawPile:[],servants:[],resources:{},avatarHp:30},player2:{hand:[],drawPile:['H000001'],servants:[{id:'H000005',atk:0,pdv:20,pdvMax:20,prepared:true}],resources:{},avatarHp:30}},
  abstention:{player1:{hand:[],drawPile:[],servants:[{id:'H000001',atk:1,pdv:1,pdvMax:1,prepared:true}],resources:{},avatarHp:30},player2:{hand:[],drawPile:['H000001'],servants:[{id:'H000005',atk:8,pdv:20,pdvMax:20,prepared:true}],resources:{},avatarHp:30}},
  sacrifice:{player1:{hand:[],drawPile:[],servants:[{id:'EDB000016',atk:1,pdv:1,pdvMax:1,prepared:true}],resources:{},avatarHp:30},player2:{hand:[],drawPile:['H000001'],servants:[{id:'H000005',atk:4,pdv:20,pdvMax:20,prepared:true}],resources:{},avatarHp:30,initialSupplyCardId:'R000010',initialSupplyMultiplier:1}},
  favorable:{player1:{hand:[],drawPile:[],servants:[{id:'H000001',atk:6,pdv:8,pdvMax:8,prepared:true}],resources:{},avatarHp:30},player2:{hand:[],drawPile:['H000001'],servants:[{id:'H000005',atk:2,pdv:4,pdvMax:4,prepared:true}],resources:{},avatarHp:30}},
  lethal:{player1:{hand:[],drawPile:[],servants:[{id:'H000001',atk:6,pdv:1,pdvMax:1,prepared:true}],resources:{},avatarHp:30},player2:{hand:[],drawPile:['H000001'],servants:[],resources:{},avatarHp:6}}
 };
 const smallCase=Object.hasOwn(smallCases,reviewCase)?smallCases[reviewCase]:null;
 if(smallCase)SCENARIOS['alpha-p6-ai-rohen'].testSetup=smallCase;
 const isolatedCase=spellCadenceCase||!!smallCase;
 const initialHands=setupInitialHands;setupInitialHands=function(...args){const result=initialHands(...args);if(selectedScenarioId()==='alpha-p6-ai-rohen'&&!isolatedCase){for(let i=0;i<5;i++)drawCardFromRuntimeDeck(player1,{refresh:false});}return result;};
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
 const own=()=>player1,owns=()=>scope&&scope.generation===generation&&!scope.signal.aborted&&currentPlayer===own()?.key&&!gameOver;
 const boardChoice=chooseBoardTargets;chooseBoardTargets=function(config){if(!owns())return boardChoice(config);const available=[...(config.targets||[])].filter(fc=>fc.isConnected&&!fc.dataset.dead),chosen=available.slice(0,Math.min(config.maxCount??1,available.length));ai.journal.push({type:'board-choice',offered:available.map(targetSummary),chosen:chosen.map(targetSummary)});return Promise.resolve(chosen);};
 const zoneChoice=chooseZoneCards;chooseZoneCards=function(config){if(!owns())return zoneChoice(config);const chosen=[...(config.candidates||[])].slice(0,config.maxCount??1);ai.journal.push({type:'legal-zone-choice',count:chosen.length});return Promise.resolve(chosen);};
 const murmures=chooseMurmuresDivinsReturnCard;chooseMurmuresDivinsReturnCard=function(player,revealed){if(!owns()||playerKey(player)!==own().key)return murmures(player,revealed);let index=0;for(let i=1;i<revealed.length;i++)if(Number(CARDS_DATA[revealed[i].cardId]?.cost||0)>Number(CARDS_DATA[revealed[index].cardId]?.cost||0))index=i;ai.journal.push({type:'revealed-card-choice',offered:revealed.map(r=>r.cardId),selected:index});return Promise.resolve(index);};
 const bazar=chooseBazarResource;chooseBazarResource=function(player,options={}){if(!owns()||playerKey(player)!==own().key)return bazar(player,options);const offered=resourceChoiceItems(options.exclude),chosen=[...offered].sort((a,b)=>Number(own().resourceState.classical[a.key]||0)-Number(own().resourceState.classical[b.key]||0))[0]?.key||null;ai.journal.push({type:'resource-choice',offered:offered.map(c=>c.key),chosen});return Promise.resolve(chosen);};
 const supplies=chooseSupplyInstances;chooseSupplyInstances=function(player,count,options){if(!owns())return supplies(player,count,options);const offered=supplyDiscardEntries(player),chosen=offered.length>=count?offered.slice(0,count).map(e=>e.instance.instanceId):[];ai.journal.push({type:'public-supply-choice',owner:playerKey(player),offeredCount:offered.length,chosen});return Promise.resolve(chosen);};
 const commit=commitCardPlay;commitCardPlay=function(transaction,options){if(scope&&(scope.generation!==generation||scope.signal.aborted))return Promise.resolve({success:false,reason:'stale-ai-action'});const identity=scope?.identity;if(identity)timeline.push({phase:'engine-resolution-start',time:performance.now(),...identity,cardId:transaction.cardId});const result=commit(transaction,options);return identity?Promise.resolve(result).then(value=>{timeline.push({phase:'engine-resolution-end',time:performance.now(),...identity,cardId:transaction.cardId});return value;},error=>{timeline.push({phase:'engine-resolution-end',time:performance.now(),...identity,cardId:transaction.cardId,error:String(error)});throw error;}):result;};
 function observe(){const p=own(),enemy=opponentOf(p);return{turn:turnSequence,playerId:p.key,ownHand:p.hand.map((id,i)=>({id,occurrenceId:batch03HandOccurrenceAt(p,i)})),ownResources:{...p.resourceState.classical,souls:p.resourceState.souls},ownBoard:livingServantCardsForPlayer(p).map(targetSummary),enemyBoard:livingServantCardsForPlayer(enemy).map(targetSummary),enemyHandCount:enemy.hand.length,enemyDeckCount:enemy.drawPile.length,enemyAvatarHp:batch09AvatarHp(enemy),ownAvatarHp:batch09AvatarHp(p)};}
 function combatView(fc){
  const d=CARDS_DATA[fc.dataset.id]||{},p=playerState(fc.dataset.player),allies=livingServantCardsForPlayer(p),cold=isColdLocked(fc)||fc.dataset.batch15cPetrified==='1';
  return{...targetSummary(fc),fac:d.fac,canCounter:canServantCounterAttack(fc)&&!isBatch04Hypnotized(fc)&&!isBatch14ETiaraEntraved(fc),iceShield:Number(fc.dataset.batch09IceShieldCharges||0)>0,boarUsed:!!fc.dataset.batch08BoarFirstAttackUsed,
   reduction:(fc.dataset.id==='H000024'?1:fc.dataset.id==='N000009'?2:0)+(d.fac==='gob'?allies.filter(n=>n.dataset.id==='GOB000013'&&!isColdLocked(n)&&!isBatch15CPetrified(n)).length:0),
   deathBenefit:fc.dataset.id==='EDB000016'&&!cold&&supplyDiscardEntries(opponentOf(p)).length?8:0};
 }
 function gestureStops(action){
  const byInstance=id=>()=>document.querySelector('.fc[data-instance="'+CSS.escape(id)+'"],.fc[data-supply-instance="'+CSS.escape(id)+'"]');
  if(action.type==='end-turn')return[()=>document.getElementById('btnEndTurn')];
  if(action.type==='play'){
   const from=()=>{
    const p=own(),hand=qs(playerZoneSelector(p,'hand')),i=p.batch03HandOccurrences.indexOf(action.occurrenceId);
    if(i<0||p.hand[i]!==action.id)return null;
    // Read the current ordered hand view when its occurrence attribute awaits repaint.
    const exact=hand?.querySelector('[data-hand-occurrence="'+CSS.escape(action.occurrenceId)+'"]'),view=exact||hand?.querySelectorAll('.hc')[i];
    return view?.dataset.id===action.id?view:null;
   };
   const targets=(action.selectedTargetIds||[]).map(byInstance);
   if(targets.length)return[from,...targets.slice(0,1)];
   const card=CARDS_DATA[action.id];return card.type==='Sort'?[from]:[from,()=>qs(playerZoneSelector(own(),card.type==='Serviteur'?'servants':'appro'))?.querySelector(card.type==='Serviteur'?'.slot':'.slot-appro')];
  }
  return[byInstance(action.attacker),action.type==='avatar'?()=>qs(playerZoneSelector(opponentOf(own()),'avatar'))?.querySelector('.av-portrait'):byInstance(action.target)];
 }
 function enumerate(){
  const p=own();if(currentPlayer!==p?.key||gameOver||turnTransitionInProgress||pendingDecisionModal||window.AlphaP6Presentation?.busy)return[];
  const actions=[],servantSlot=qs(playerZoneSelector(p,'servants'))?.querySelector('.slot'),supplySlot=qs(playerZoneSelector(p,'appro'))?.querySelector('.slot-appro');
  for(let i=0;i<p.hand.length;i++){const id=p.hand[i],card=CARDS_DATA[id],occurrenceId=batch03HandOccurrenceAt(p,i);if(!card||isBatch15DGabarEvolutionSpell(id))continue;const slot=card.type==='Serviteur'?servantSlot:card.type==='Approvisionnement'?supplySlot:null;
   const requirement=cardTargetRequirement(id),possible=requirement?legalTargetsForRequirement(id,p).map(fc=>[fc.dataset.instance||fc.dataset.supplyInstance]):[null];
   for(const selectedTargetIds of possible){const check=validateCardActionStart({player:p,cardId:id,slot,selectedTargetIds,handOccurrenceId:occurrenceId}),cost=getCardAffordabilityResult(id,p,{handOccurrenceId:occurrenceId});if(!check.valid||!(cost?cost.playable:checkResources(id,p)))continue;const score=card.type==='Approvisionnement'?50:card.type==='Serviteur'?30+Math.min(10,Number(card.atk||0)):20;actions.push({key:'play:'+occurrenceId+':'+(selectedTargetIds||[]).join(','),type:'play',id,occurrenceId,selectedTargetIds,score});}
  }
  for(const attacker of livingServantCardsForPlayer(p)){
   const model=attackTargetModel(attacker);
   const allies=livingServantCardsForPlayer(p),a=combatView(attacker),context={ownCount:allies.length,allyAttack:allies.filter(n=>n!==attacker&&!attackRefusal(n)).reduce((sum,n)=>sum+Number(n.dataset.atk||0),0)};
   for(const target of model.servants){const assessment=scoreNoviceAttack(a,combatView(target),context);actions.push({key:'attack:'+attacker.dataset.instance+':'+target.dataset.instance,type:'attack',attacker:attacker.dataset.instance,target:target.dataset.instance,...assessment});}
   if(model.avatar&&attacker.dataset.id!=='EDG000012'){const enemy=opponentOf(p),reduction=Number(batch09ProtectrollReduction(enemy,a.atk).amount);const assessment=scoreNoviceAttack(a,null,{...context,avatar:true,avatarHp:batch09AvatarHp(enemy),avatarReduction:a.atk-reduction});actions.push({key:'avatar:'+attacker.dataset.instance,type:'avatar',attacker:attacker.dataset.instance,...assessment});}
  }
  actions.push({key:'end',type:'end-turn',score:0,reason:'abstention-available'});return actions;
 }
 const adapter={token:()=>({generation,epoch:AlphaP6Presentation.epoch,turn:turnSequence,player:own()}),sameToken:t=>t.generation===generation&&t.epoch===AlphaP6Presentation.epoch&&t.turn===turnSequence&&t.player===own()&&currentPlayer===own()?.key,finished:()=>gameOver,observe,enumerate,execute:async(action,{signal,token})=>{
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
  timeline.push({phase:'action-start',time:performance.now(),...identity});scope={generation,signal,token,identity,action};try{if(action.type==='end-turn'){await endTurn();return{success:true};}if(action.type==='play'){const p=own(),card=CARDS_DATA[action.id],slot=card.type==='Sort'?null:qs(playerZoneSelector(p,card.type==='Serviteur'?'servants':'appro')).querySelector(card.type==='Serviteur'?'.slot':'.slot-appro');return await playCard(action.id,slot,{handOccurrenceId:action.occurrenceId,selectedTargetIds:action.selectedTargetIds,returnActionValidation:true});}
   const attacker=document.querySelector('.fc[data-instance="'+CSS.escape(action.attacker)+'"]');if(!attacker)return{success:false,reason:'attacker-disappeared'};tryAttack(attacker);if(attackingFC!==attacker)return{success:false,reason:'attack-no-longer-legal'};if(action.type==='avatar')await attackAvatar(attacker,opponentOf(own()));else await resolveCombat(attacker,document.querySelector('.fc[data-instance="'+CSS.escape(action.target)+'"]'));cancelAttack();return{success:true};
  }finally{try{await batch15fDrainDraws();await window.AlphaP6Presentation?.drain();await AlphaP6Turns.notices();await settleVisible(signal);}finally{timeline.push({phase:'presentation-end',time:performance.now(),...identity,status:signal.aborted?'cancelled':'complete'});timeline.push({phase:'action-settled',time:performance.now(),...identity});scope=null;}}
 }};
 ai=createNoviceAI(adapter,{seed:61009,maxActions:24,maxMilliseconds:900000,yieldControl:async signal=>{
  const identity={generation,epoch:AlphaP6Presentation.epoch,turn:turnSequence,player:own().key};
  await AlphaP6Turns.wait(own(),signal);await window.AlphaP6Presentation?.drain();await AlphaP6Turns.notices();
  timeline.push({phase:'presentation-settled',time:performance.now(),...identity});
  // Cadence and its purely visual gesture are awaited together after the legal choice.
 }});
 const runTurn=ai.runTurn;ai.runTurn=async(...args)=>{try{return await runTurn(...args);}finally{if(!ai.running)pointer.cancel();}};
 window.AlphaP6Novice={ai,adapter,timeline,cadence,pointer,noteVisible,combatView,deckId:deck.deckId,resourceReserve:'Randall: minimum 4 Aria, reachable with the refreshed NOV1 composition; bounded native witness retained in the P6B audit',cancel:()=>{pointer.cancel();ai.cancel();}};
 addEventListener('pagehide',()=>{generation++;pointer.cancel();ai.cancel();},{once:true});
 const previousApply=applySelectedScenario;applySelectedScenario=function(...args){generation++;pointer.cancel();ai.cancel();return previousApply(...args);};
 const panel=document.createElement('div');panel.dataset.aiReviewPanel='true';panel.style.cssText='position:fixed;right:15px;bottom:15px;z-index:20000;background:#170e20;color:#ecd78e;border:1px solid #c8a84b;padding:8px;max-width:330px;font:14px Georgia';panel.textContent=spellCadenceCase?'Recette de cadence : serviteurs et sorts, réserves de test. Aucune conclusion sur la viabilité du deck. ':'Recette IA Novice — Rohen NOV1. Composition actualisée : le minimum de 4 Aria de Randall est atteignable. ';
 const button=document.createElement('button');button.textContent='Jouer le tour de l’IA';button.onclick=async()=>{button.disabled=true;try{const result=await ai.runTurn();panel.dataset.lastResult=result.reason;console.info('P6 AI turn',result);}finally{button.disabled=false;}};const stop=document.createElement('button');stop.textContent='Arrêter l’IA';stop.onclick=()=>window.AlphaP6Novice.cancel();panel.append(button,stop);if(smallCase)panel.firstChild.textContent='Recette P6D — '+reviewCase+' : situation contrôlée, pas une pioche normale. ';document.body.append(panel);
 window.AlphaP6AISetupResolve();
 }catch(error){window.AlphaP6AISetupReject(error);throw error;}
}
