import {recordSoloLaunchFailure} from './solo-launch-errors.js';

import {createSoloTurnClock} from './solo-turn-clock.js';
import {installSoloTurnView} from './solo-turn-view.js';
import {seededRandom} from './novice-ai.js';
import {createSoloMatchLimit} from './solo-match-limit.js';
// Native match adapter. Call only after profile/session validation in solo-match.js.
export function installSoloNative(session,{onStarted=async()=>{},onFinished=async()=>{},humanBack=BACKS.player1,computerBack=BACKS.player2}={}){
 if(window.AlphaP7Solo)throw Error('SOLO_ALREADY_INITIALIZED');
 const events=[],actors=[],matchLimit=createSoloMatchLimit(session.rules.turnLimit);let stopped=false,started=false,origin='human',lease=null,leaseKind=null,resolving=false,commits=0,generation=0,frame=null,phaseReady=false,turnTask=null;
 const rt=window.AlphaP7Solo={session,events,localPlayerKey:'player1',controllerFor:key=>key==='player1'?'human':'computer',ai:null};
 const record=(type,detail={})=>events.push({type,time:performance.now(),turn:turnSequence,...detail});
 const identity=()=>({matchId:session.sessionId,turnId:turnSequence,actor:currentPlayer});
 const live=()=>!stopped&&!gameOver;
 rt.reserveAllowed=p=>live()&&p?.key==='player2'&&session.rules.difficulty==='circle'&&session.computer.deckId==='DECK_ROHEN_MGC1';
 rt.actor=()=>actors.at(-1)||playerState(currentPlayer);
 async function asActor(player,fn){const p=playerState(player);actors.push(p);try{return await fn();}finally{if(actors.pop()!==p)throw Error('SOLO_ACTOR_CONTEXT_MISMATCH');}}
 rt.asActor=asActor;
 rt.computerCommand=async fn=>{if(origin!=='human'||lease||!live()||currentPlayer!=='player2')return {success:false,reason:'computer-command-unavailable'};origin='computer';try{return await fn();}finally{origin='human';}};
 const clock=createSoloTurnClock({onExpire:id=>{if(!live()||!clock.isCurrent(id))return;record('clock-expired',id);rt.ai?.cancel();void finish({expired:true,source:'timeout'}).catch(error=>rt.fail(error));},onChange:snapshot=>record('clock-state',{phase:snapshot.phase,remainingMs:snapshot.remainingMs,blockers:snapshot.blockers})});rt.clock=clock;
 const view=installSoloTurnView(document.getElementById('btnEndTurn'),{requestEndTurn:()=>void finish({source:'human'}).catch(error=>rt.fail(error)),onRefusal:()=>void window.EloronSounds?.ui('refusal')});
 rt.fail=error=>{record('runtime-error',{error:String(error),code:error?.code||null,stack:error?.stack||null});stop('runtime-error');showErr(recordSoloLaunchFailure(error,started?'match':'introduction').message);if(!document.getElementById('solo-return-preparation')){const link=document.createElement('a');link.id='solo-return-preparation';link.href='./preparation-solo.html';link.textContent='Retour à la préparation';link.style.cssText='position:fixed;left:40%;right:40%;top:60%;z-index:30000;padding:16px;border:1px solid #c8a84b;border-radius:8px;background:#160e20;color:#ead9ab;text-align:center;font:18px Georgia';document.body.append(link);}};
 function stop(reason){if(stopped)return;stopped=true;generation++;clock.stop(reason);rt.ai?.cancel();cancelAnimationFrame(frame);view.update(clock.snapshot(),{human:currentPlayer==='player1',canEnd:false});record('match-stopped',{reason});}rt.stop=stop;
 function access(){return live()&&started&&currentPlayer===(origin==='computer'?'player2':'player1')&&!turnTransitionInProgress;}
 function canCommand(){return access()&&!lease&&clock.canAct(identity());}
 rt.canCommand=canCommand;rt.isLive=live;
 let nativeSettlement=Promise.resolve();rt.waitNativeCommand=()=>nativeSettlement;
 const blocked=()=>pendingDecisionModal||pendingBazarChoice||pendingAssassinationDecision||collectionBatch15EState.active;
 async function settle(){await batch15fDrainDraws();await AlphaP6Presentation.drain();await AlphaP6Turns.notices();while(live()&&(blocked()||commits||AlphaP6Presentation.busy)){await new Promise(r=>setTimeout(r,25));await batch15fDrainDraws();await AlphaP6Presentation.drain();await AlphaP6Turns.notices();}}
 rt.settle=settle;
 function acquire(kind){if(!canCommand())return false;lease=clock.acquireAction(identity());if(!lease)return false;leaseKind=kind;record('command-accepted',{kind,actor:currentPlayer});return true;}
 function release(){const old=lease;lease=null;leaseKind=null;old?.release();updateVoluntarySupplyDiscardAvailability();}
 async function action(kind,player,fn){if(!acquire(kind))return {success:false,reason:'solo-command-unavailable'};resolving=true;try{return await asActor(player,async()=>{try{return await fn();}finally{await settle();}});}finally{resolving=false;release();if(gameOver)stop('game-ended');}}
 rt.avatarAbility=(options={})=>action('avatar-ability',currentPlayer,()=>window.AlphaP8CAvatars.useIanna(playerState(currentPlayer),options));
 const commit=commitCardPlay;commitCardPlay=async function(transaction,options){if(!lease||!live()||playerKey(transaction.player)!==currentPlayer||!clock.isCurrent(identity()))return {success:false,reason:'stale-solo-commit'};commits++;try{return await commit(transaction,options);}finally{commits--;}};
 const play=playCard;playCard=function(id,slot,options){return action('play',currentPlayer,()=>play(id,slot,options));};
 const attack=tryAttack;tryAttack=function(fc){if(lease&&leaseKind==='attack-selection'&&attackingFC===fc)return attack(fc);if(!fc||fc.dataset.player!==currentPlayer||!acquire('attack-selection'))return false;const result=attack(fc);if(attackingFC!==fc)release();return result;};
 const cancel=cancelAttack;cancelAttack=function(...args){const result=cancel(...args);if(leaseKind==='attack-selection'&&!resolving)release();return result;};
 const combat=resolveCombat,avatar=attackAvatar;
 const resolveAttack=async(fn,attacker,args)=>{if(!lease||leaseKind!=='attack-selection'||attackingFC!==attacker||!access())return {success:false,reason:'solo-attack-unavailable'};resolving=true;try{return await asActor(currentPlayer,()=>fn(attacker,...args));}finally{try{await settle();}finally{cancel();resolving=false;release();if(gameOver)stop('game-ended');}}};
 resolveCombat=(attacker,...args)=>resolveAttack(combat,attacker,args);attackAvatar=(attacker,...args)=>resolveAttack(avatar,attacker,args);
 // Secondary voluntary commands use the same controller and accepted-action lease.
 const canDiscard=canStartVoluntarySupplyDiscard;canStartVoluntarySupplyDiscard=function(player,...args){if(playerKey(player)!==currentPlayer||!access()||lease&&leaseKind!=='voluntary-supply'||!lease&&!clock.canAct(identity()))return {ok:false,reason:'solo-command-unavailable'};return canDiscard(player,...args);};
 rt.inspectSupplyDiscard=(player,...args)=>playerKey(player)===currentPlayer&&live()&&started&&!lease&&clock.canAct(identity())?canDiscard(player,...args):{ok:false,reason:'solo-command-unavailable'};
 const returnHand=returnFullHandCardToDeck;returnFullHandCardToDeck=(player,...args)=>playerKey(player)!==currentPlayer?Promise.resolve({success:false,reason:'wrong-controller'}):action('hand-return',player,()=>returnHand(player,...args));
 const discard=discardSupplyInstanceToOwnCemetery;discardSupplyInstanceToOwnCemetery=function(player,...args){if(playerKey(player)!==currentPlayer||!acquire('voluntary-supply'))return {success:false,reason:'solo-command-unavailable'};resolving=true;let result;try{result=discard(player,...args);}catch(error){resolving=false;release();throw error;}nativeSettlement=settle().then(()=>{resolving=false;release();},error=>{resolving=false;release();rt.fail(error);});return result;};
 const tyran=resolveBatch10TyranDePoche;resolveBatch10TyranDePoche=(player,...args)=>playerKey(player)!==currentPlayer?Promise.resolve({success:false,reason:'wrong-controller'}):action('tyran-ability',player,()=>tyran(player,...args));
 document.addEventListener('dragstart',event=>{const source=event.target.closest('.hc,.fc');if(source&&(source.dataset.player!=='player1'||!canCommand())){event.preventDefault();event.stopImmediatePropagation();}},{capture:true});
 const nativeEnd=endTurn;
 async function finish({expired=false,source='human'}={}){
  if(turnTask||!live()||!started||turnTransitionInProgress||blocked()||lease)return {success:false,reason:'solo-turn-end-unavailable'};
  if(source==='human'&&currentPlayer!=='player1'||source==='computer'&&currentPlayer!=='player2')return {success:false,reason:'wrong-controller'};
  if(!clock.finishTurn(identity(),{expired}))return {success:false,reason:'turn-already-ended-or-blocked'};
  rt.ai?.cancel();phaseReady=false;const p=playerState(currentPlayer);record('turn-end-accepted',{source,expired,actor:p.key});if(source==='human'&&!expired)void window.EloronSounds?.ui('click');
  turnTask=asActor(p,()=>nativeEnd());try{await turnTask;if(gameOver){stop('game-ended');return {success:true};}await openActions();return {success:true};}finally{turnTask=null;queueMicrotask(()=>rt.startComputer());}
 }
 endTurn=()=>finish({source:origin});rt.finish=finish;
 const begin=beginTurnState;beginTurnState=function(player){const result=begin(player);if(started&&live()){const id=identity();if(!clock.isCurrent(id)){phaseReady=false;clock.begin({...id,seconds:session.rules.turnSeconds});record('turn-budget-initialized',id);}}return result;};
 const complete=AlphaP6Turns.complete;AlphaP6Turns.complete=async function(player,...args){const result=await complete.call(this,player,...args);if(playerKey(player)===currentPlayer)phaseReady=true;return result;};
 const start=startTurn;startTurn=player=>asActor(player,()=>start(player));
 async function openActions(){if(!live()||!phaseReady||turnTransitionInProgress)return false;clock.ready(identity());record('action-phase-open',{actor:currentPlayer});return true;}
 const createPlayer=createRuntimePlayer;createRuntimePlayer=function(definition,key,...args){const p=createPlayer(definition,key,...args);if(key==='player1'||key==='player2')p.isAI=key==='player2';return p;};
 const apply=applySelectedScenario;applySelectedScenario=function(...args){const result=apply(...args);if(activeScenario===SCENARIOS.solo){player2.isAI=true;player1.isAI=false;player1.back=humanBack;player2.back=computerBack;}return result;};
 const setup=setupInitialHands;setupInitialHands=function(...args){const result=setup(...args);if(activeScenario!==SCENARIOS.solo)return result;for(const[p,opening]of [[player1,session.human],[player2,session.computer]]){
  p.hand=opening.hand.map(c=>c.id);p.batch03HandOccurrences=opening.hand.map(c=>c.occurrenceId);p.drawPile=opening.drawPile.slice().reverse().map(c=>({id:c.id,cardId:c.id,occurrenceId:c.occurrenceId,originalOwnerId:p.key}));batch15ETrackZone(p,'deck');opening.hand.forEach((card,index)=>batch15ERegisterHandOrigin(p,index,{cardId:card.id,occurrenceId:card.occurrenceId,originalOwnerId:p.key}));p.firstTurnStarted=p.key===(session.firstActor==='human'?'player1':'player2');updateDeckCount(p);
  }activePlayer=session.firstActor==='human'?player1:player2;currentPlayer=activePlayer.key;cardsPlayedThisTurn=0;beginTurnState(activePlayer);clock.begin({...identity(),seconds:session.rules.turnSeconds});const random=seededRandom(session.seed);for(let n=0;n<session.audit.rngDraws;n++)random();window.__mythesRandom=random;renderAllHands();return result;};
 const intro=window.AlphaP7SoloIntroRuntime||playIntro;let introTask=null;rt.startIntro=function(...args){if(introTask)return introTask;introTask=(async()=>{try{const result=await intro(...args);if(stopped)return result;await onStarted();if(stopped)return result;started=true;await openActions();record('match-started',{firstActor:session.firstActor,deckId:session.computer.deckId});rt.startComputer();return result;}catch(error){rt.fail(error);throw error;}})();return introTask;};playIntro=rt.startIntro;
 let resultTask=null;const ended=showEndScreen;showEndScreen=function(winner){stop('game-ended');const value=ended(winner);if(gameOver&&started&&!resultTask)resultTask=Promise.resolve().then(()=>onFinished(!winner?'draw':playerKey(winner)==='player1'?'win':'loss')).catch(error=>record('progress-result-error',{error:String(error)}));return value;};Object.defineProperty(rt,'resultSettled',{get:()=>resultTask||Promise.resolve()});
 rt.onOwnerTurnComplete=(player,{skipped=false}={})=>{if(!live())return {ended:gameOver};const result=matchLimit.complete({actor:playerKey(player),turnId:turnSequence,hitPoints:{player1:batch09AvatarHp(player1),player2:batch09AvatarHp(player2)}});record('individual-turn-completed',{actor:playerKey(player),skipped,...result});if(result.ended&&!result.duplicate){gameOver=true;showEndScreen(result.winner?playerState(result.winner):null);}return result;};
 rt.startComputer=()=>{if(!live()||!started||turnTask||currentPlayer!=='player2'||clock.snapshot().phase!=='action')return;rt.ai?.runTurn().catch(error=>rt.fail(error));};
 rt.snapshot=()=>({sessionId:session.sessionId,generation,started,stopped,currentPlayer,origin,actor:playerKey(rt.actor()),leaseKind,matchLimit:matchLimit.snapshot(),clock:clock.snapshot(),events:[...events]});
 function render(){if(!live())return;const snapshot=clock.tick();view.update(snapshot,{human:currentPlayer==='player1',canEnd:started&&!turnTransitionInProgress&&!blocked()&&!lease&&clock.canAct(identity())});frame=requestAnimationFrame(render);}frame=requestAnimationFrame(render);
 document.body.dataset.mode='solo';const css=document.createElement('style');css.textContent='[data-mode="solo"] .scenario-picker,[data-mode="solo"] #testResourcePanel,[data-mode="solo"] [data-ai-review-panel]{display:none!important}';document.head.append(css);
 addEventListener('pagehide',()=>stop('page-hidden-navigation'),{once:true});return rt;
}
