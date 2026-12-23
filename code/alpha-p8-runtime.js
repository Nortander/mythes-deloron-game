import './alpha-p7-runtime.js';
import './ui-sounds.js';
import {insertStoneKey,chooseDoor} from './door-key-rules.js';
const {rules,mixer}=window.EloronSounds;
window.AlphaP8GateRules=Object.freeze({insertStoneKey,chooseDoor});
let sequence=0,scope=null,setupDepth=0,session=0;const healingEffects=new WeakMap();const aliases=new Map(),plays=new Set(),invocationWaits=new Set();
const nativeBusy=Object.getOwnPropertyDescriptor(AlphaP6Presentation,'busy');Object.defineProperty(AlphaP6Presentation,'busy',{configurable:true,get(){return nativeBusy.get.call(this)||invocationWaits.size>0;}});
const identity=()=>({owner:scope?.owner||playerKey(currentPlayer),action:scope?.id||'native:'+ ++sequence,group:scope?.id||'native:'+sequence,turn:String(turnSequence)});
function syncTurn(){rules.turn(String(turnSequence));}
function flush(scope){for(const group of scope.effects.values()){const remaining=[...group.states].filter(s=>!group.emittedStates?.has(s));if(remaining.length)void rules.statuses({...group.fact,states:remaining,key:group.id+':states'+(group.statesEmitted?':remaining':'')});if(group.heal)void rules.emit('SOUNDS000017',{...group.fact,key:group.id+':heal'});if(group.insensible)void rules.emit('SOUNDS000010',{...group.fact,key:group.id+':insensible'});}}
function fact(kind,detail={}){if(setupDepth||gameOver)return;syncTurn();const root=scope||{id:'native:'+ ++sequence,cardId:detail.sourceCardId,owner:detail.owner||playerKey(currentPlayer),effects:new Map()},cause=[detail.owner||root.owner,detail.sourceCardId||root.cardId,detail.groupKey||''].join(':'),id=root.id+':'+cause;
 let group=root.effects.get(cause);if(!group){group={id,states:new Set(),heal:false,insensible:false,fact:{...identity(),...detail,action:root.id,group:id}};root.effects.set(cause,group);}
 if(kind==='heal')group.heal=true;else if(kind==='insensible')group.insensible=true;else group.states.add(kind);if(kind==='burn'&&root.cardId!=='H000034'&&!group.statesEmitted){group.statesEmitted=true;group.emittedStates=new Set(group.states);void rules.statuses({...group.fact,states:[...group.states],key:group.id+':states'});window.AlphaP8B?.record('burn-counter-presented',{target:detail.target,group:id,states:[...group.states]});}if(!scope)flush(root);
}
async function resolving(cardId,owner,fn){if(setupDepth)return fn();if(scope?.cardId===cardId&&scope.owner===playerKey(owner))return fn();syncTurn();const old=scope,id='resolution:'+ ++sequence;scope={id,cardId,owner:playerKey(owner),effects:new Map(),fact:{owner:playerKey(owner),action:id,group:id,turn:String(turnSequence)}};const current=scope;try{return await fn();}finally{scope=old;flush(current);}}
function played(context,fc){if(setupDepth)return;syncTurn();const owner=playerKey(context.player),occurrence=aliases.get(context.occurrenceId)||context.occurrenceId, key=[turnSequence,owner,occurrence,context.cardId].join(':');if(plays.has(key))return;plays.add(key);if(fc?.dataset.instance)aliases.set(fc.dataset.instance,occurrence);
 void rules.played({...identity(),key:'play:'+key,owner,cardId:context.cardId,type:context.card?.type||CARDS_DATA[context.cardId]?.type,occurrence,rune:!!(fc?.dataset.batch07RuneServant==='1'||isBatch03RuneServant(context.cardId)||context.rune),accepted:true});
}
function presentBurnCounters(){if(!scope)return;for(const fc of scope.burnCounters||[]){if(fc.isConnected&&burnState(fc)){projectBurnState(fc);window.AlphaP8B?.record('burn-counter-presented',{target:fc.dataset.instance,group:scope.id,phase:'native-multistate-presentation'});}}scope.burnCounters?.clear();for(const group of scope.effects.values()){if(group.states.size&&!group.statesEmitted){group.statesEmitted=true;group.emittedStates=new Set(group.states);void rules.statuses({...group.fact,states:[...group.states],key:group.id+':states'});}}}
window.AlphaP8Game={played,status:fact,displayBurnCounter(fc){if(scope?.cardId==='H000034'){scope.burnCounters||=new Set();scope.burnCounters.add(fc);}else projectBurnState(fc);},presentBurnCounters,pestilence(detail){if(setupDepth||gameOver)return;syncTurn();return rules.pestilence({...identity(),...detail});},localOwner:()=>bottomPlayer?.key||'player1',gate:e=>{if(!setupDepth){syncTurn();return rules.emit('SOUNDS000001',{...identity(),...e});}},
 async summoned(p,fc,context={}){if(setupDepth||gameOver)return;syncTurn();if(context.origin==='graveyard')return;const detail={...identity(),owner:playerKey(p),cardId:fc.dataset.id,occurrence:fc.dataset.instance,origin:'effect',key:'summon:'+fc.dataset.instance};
  // This await is inside the native invocation, before Initiative and before the caller's next summon.
  // It adds no standalone timer/AI authority. Inaudible/cancelled/failed audio settles immediately.
  const token={};let pulsed=false;detail.onStart=()=>{pulsed=true;window.AlphaP8B?.summonPulse(fc,{audioPhase:'playing'});};invocationWaits.add(token);try{const result=await rules.summon(detail);if(!pulsed)window.AlphaP8B?.summonPulse(fc,{audioPhase:'inaudible'});return result;}finally{invocationWaits.delete(token);}
 },
 avatarHit(p,detail){if(setupDepth||detail.hp<=0)return;syncTurn();const portrait=p?.portrait?.match(/^AVP(\d{6})\.png$/),avatarId=p?.avatarId||(portrait?'AV'+portrait[1]:null);const e={...identity(),...detail,owner:playerKey(p),avatarId};if(detail.attack)void rules.avatarAttack(e);else void rules.provocation(e);},
 combat(outcome){syncTurn();return rules.combat({...identity(),...outcome,key:'duel:'+outcome.attacker+':'+outcome.target+':'+(++sequence)});},
 finish(winner){return rules.finish({winner:winner?playerKey(winner):null,...identity()});}
};
const nativeBegin=beginTurnState;beginTurnState=function(...args){const result=nativeBegin(...args);syncTurn();return result;};
const setup=setupInitialHands;setupInitialHands=function(...args){setupDepth++;try{const result=setup(...args);plays.clear();aliases.clear();invocationWaits.clear();rules.start(window.AlphaP7Solo?.session?.sessionId||'scenario:'+selectedScenarioId()+':'+ ++session);syncTurn();mixer.visibility(window.EloronSounds.background());return result;}finally{setupDepth--;}};
const commit=commitCardPlay;commitCardPlay=async function(transaction,options){const occurrence=transaction.handOccurrenceId,rune=isBatch07RuneHandOccurrence(transaction.player,occurrence,transaction.cardId)||isBatch03RuneServant(transaction.cardId);return resolving(transaction.cardId,transaction.player,async()=>{const result=await commit(transaction,options);if(result?.success&&result.spellResolution?.success!==false)played({player:transaction.player,cardId:transaction.cardId,card:transaction.card,occurrenceId:transaction.removedHandOccurrenceId||occurrence,rune});return result;});};
const sort=triggerSort;triggerSort=function(id,player,...args){return resolving(id,player,()=>sort(id,player,...args));};
const initiative=triggerInitiative;triggerInitiative=function(id,player,...args){return resolving(id,player,()=>initiative(id,player,...args));};
const combat=resolveCombat;resolveCombat=function(attacker,target,...args){return resolving('combat:'+attacker?.dataset.instance,attacker?.dataset.player,()=>combat(attacker,target,...args));};
const start=applyStartTurnServantAbilities;applyStartTurnServantAbilities=function(p,...args){return resolving('start-turn:'+turnSequence,p,()=>start(p,...args));};
const end=applyBatch03EndTurnAbilities;applyBatch03EndTurnAbilities=function(p,...args){return resolving('end-turn:'+turnSequence,p,()=>end(p,...args));};
function healIdentity(options={}){if(options.p8Source)return {owner:options.p8Source.dataset.player,sourceCardId:options.p8Source.dataset.id,groupKey:options.p8Source.dataset.instance};if(options.p8Effect){if(!healingEffects.has(options.p8Effect))healingEffects.set(options.p8Effect,'periodic:'+ ++sequence);return {sourceCardId:options.p8SourceCardId,groupKey:healingEffects.get(options.p8Effect)};}return {};}
// These are native resolution boundaries, not render callbacks. Synchronous helpers keep their return type.
for(const name of ['applyEndOfTurnEffects','resolveBatch09EndTurnEffects','resolveBatch14ENorSingleSource']){const native=window[name];if(typeof native!=='function')throw Error('P8_NATIVE_BOUNDARY_MISSING:'+name);window[name]=function(player,...args){return resolving(name+':'+turnSequence,player,()=>native.call(this,player,...args));};}
for(const name of ['applyHealerEffect','healAll','healAllDouble','resolveBatch03HealingHand']){const native=window[name];if(typeof native!=='function')throw Error('P8_NATIVE_BOUNDARY_MISSING:'+name);window[name]=function(player,...args){if(scope)return native.call(this,player,...args);syncTurn();const id='sync:'+ ++sequence,root={id,cardId:name,owner:playerKey(player||currentPlayer),effects:new Map()};scope=root;try{return native.call(this,player,...args);}finally{scope=null;flush(root);}};}
const heal=applyHeal;applyHeal=function(fc,amount,...args){const result=heal(fc,amount,...args);if(result?.success||result?.reason==='already-at-maximum'||amount===0&&fc&&!fc.dataset.dead&&fc.querySelector('.fc-pdv-val'))fact('heal',healIdentity(args[0]));return result;};
const avatarHeal=batch09HealAvatar;batch09HealAvatar=function(p,amount,...args){const result=avatarHeal(p,amount,...args);if(amount>0&&Number.isFinite(result?.before))fact('heal',healIdentity(args[0]));return result;};
const resist=showResistVfx;showResistVfx=function(fc,label,...args){const result=resist(fc,label,...args);if(String(label).toLowerCase()==='insensible')fact('insensible');return result;};
const favor=activatePrstFavorCore;activatePrstFavorCore=function(id,p,context={}){const result=favor(id,p,context);if(!setupDepth&&context.source==='draw'&&result?.success&&!result.duplicateIgnored){syncTurn();void rules.draw({...identity(),cardId:id,owner:playerKey(p),automaticPublic:true,key:'favor:'+id+':'+playerKey(p)+':'+(context.selectedEntry?.occurrenceId||++sequence)});}return result;};
const err=showErr;showErr=function(...args){if(!setupDepth&&!gameOver)void window.EloronSounds.ui('refusal');return err(...args);};
const cardPlay=playCard;playCard=function(...args){if(invocationWaits.size)return Promise.resolve({success:false,reason:'presentation-busy'});return cardPlay(...args);};
const oldRefusal=attackRefusal;attackRefusal=function(fc){return invocationWaits.size?{reason:'presentation-busy'}:oldRefusal(fc);};
const nativeEndTurn=endTurn;endTurn=function(...args){if(invocationWaits.size)return Promise.resolve({success:false,reason:'presentation-busy'});return nativeEndTurn(...args);};
const oldMusic=ensureMatchMusic;ensureMatchMusic=function(...args){const result=oldMusic(...args);window.EloronMatchMusic?.visibility(window.EloronSounds.background());return result;};
if(new URLSearchParams(location.search).get('scenario')?.startsWith('alpha-p8-')&&new URLSearchParams(location.search).get('mode')!=='solo')window.AlphaP8Game.review=Object.freeze({
 finishForReview(kind){if(gameOver)return;setAvatarHitPoints(player1,kind==='defeat'||kind==='draw'?0:40);setAvatarHitPoints(player2,kind==='victory'||kind==='draw'?0:40);checkGameOver();},
 async states(kind){const targets=livingServantCardsForPlayer(player2),source={sourcePlayer:player1,sourceCardId:'H000007'};const cold=()=>targets.forEach(targetFC=>tryApplyGel({...source,targetFC,turns:2,type:'gel'})),burn=async()=>{for(const t of targets)await applyEmbrasement(t,source);};
 if(kind==='combined')return resolving('P8-controlled-combined',player1,async()=>{cold();await burn();});
 if(kind==='separate'){await resolving('P8-controlled-cold',player1,async()=>cold());return resolving('P8-controlled-burn',player1,burn);}
 if(kind==='cold')return resolving('P8-controlled-cold',player1,async()=>cold());
 if(kind==='hypnosis')return resolving('P8-controlled-hypnosis',player1,async()=>targets.forEach(t=>applyBatch04Hypnosis(t,{turns:2,sourceCardId:'H000007'})));
 }
});
await import('./alpha-p8-scenarios.js');
await import('./alpha-p8a-scenarios.js');
await import('./alpha-p8b-runtime.js');
await import('./alpha-p8d-scenarios.js');
await import('./alpha-p8e-runtime.js');
await import('./alpha-p8e-scenarios.js');
window.AlphaP8Resolve?.(true);
