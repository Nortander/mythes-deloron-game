import {plainChoicePrompt,resolvedAutomaticFavor} from './alpha-p8e-ui-rules.js';
import {installP8EHistory} from './alpha-p8e-history.js';
// P8E source definitions; existing native effects/presentation remain authoritative.
import './alpha-p7-runtime.js';
const source=await fetch('./alpha-p8e-cards.v1.json').then(r=>{if(!r.ok)throw Error('P8E_SOURCE_UNAVAILABLE');return r.json();});
for(const[id,card]of Object.entries(source.cards)){if(CARDS_DATA[id])throw Error('P8E_DUPLICATE_CARD:'+id);CARDS_DATA[id]=card;COLLECTION_BATCH_02_LOCAL_ASSET_IDS.add(id);const c=source.costs[id];EXTRA_CARD_COST_DEFINITIONS[id]=createCostDefinition(c.total,c.allowedForTotal,c.requirements,c.conditions);}
for(const[id,text]of Object.entries(source.texts))Object.assign(CARDS_DATA[id],text);
if(CHARACTER_DEFS.mainArgent)CHARACTER_DEFS.mainArgent.tip=source.mainArgent;
const art=cardArtworkSrc;cardArtworkSrc=function(id,...args){return source.cards[id]?.img||art(id,...args);};
const living=p=>livingServantCardsForPlayer(playerState(p));
const rt=window.AlphaP8E={source,events:[],record(type,detail={}){const e={type,turn:turnSequence,...detail};this.events.push(e);return e;}};
// The Adept uses the same canonical destruction event as Jeteur d'ombres. No
// resources are credited on damage, return, render, or a prevented destruction.
const physicalAdept=fc=>{const key=fc.dataset.p7PhysicalOccurrence||fc.dataset.instance,prop=AlphaP7.properties.ensure(key,'MV000026');fc.dataset.p7PhysicalOccurrence=key;return prop;};
const played=AlphaP6Runtime.onPlayedFromHand;AlphaP6Runtime.onPlayedFromHand=function(context,fc){if(context.cardId==='MV000026'&&context.occurrenceId)AlphaP7.properties.ensure(context.occurrenceId,'MV000026');const result=played?.(context,fc);if(fc?.dataset.id==='MV000026')physicalAdept(fc);return result;};
const watcherQuota=batch11cWatcherGainThisTurn;batch11cWatcherGainThisTurn=function(fc){if(fc?.dataset.id!=='MV000026')return watcherQuota(fc);const p=physicalAdept(fc);if(p.p8eEchoTurn!==turnSequence){p.p8eEchoTurn=turnSequence;p.p8eEchoGain=0;}return p.p8eEchoGain||0;};
const addWatcherQuota=batch11cAddWatcherGain;batch11cAddWatcherGain=function(fc,n){if(fc?.dataset.id!=='MV000026')return addWatcherQuota(fc,n);const before=batch11cWatcherGainThisTurn(fc),p=physicalAdept(fc);p.p8eEchoGain=before+n;fc.dataset.batch11cEchoTurn=String(turnSequence);fc.dataset.batch11cEchoGain=String(p.p8eEchoGain);};
const handled=new WeakSet();
const watchers=resolveBatch11cServantDestroyedWatchers;
resolveBatch11cServantDestroyedWatchers=async function(owner,dead,options={}){
 const result=await watchers(owner,dead,options);if(!dead||CARDS_DATA[dead.dataset.id]?.type!=='Serviteur'||handled.has(dead))return result;
 handled.add(dead);const amount=batch11bEchoAmountFromPrintedCost(dead.dataset.id);
 for(const p of[player1,player2].filter(Boolean))for(const fc of living(p).filter(n=>n!==dead&&n.dataset.id==='MV000026'&&canResolveServantAbility(n,{triggerType:'passive'}))){
  const used=batch11cWatcherGainThisTurn(fc),gain=Math.max(0,Math.min(amount,5-used));if(!gain)continue;
  // Reserve the physical occurrence quota before awaiting presentation. Belial
  // and Forgeron modifiers remain in changeSouls, AFTER this printed base cap.
  batch11cAddWatcherGain(fc,gain);
  const change=await resolveBatch11mEchoGainSequence({player:p,sourceFC:fc,sourceCardId:'MV000026',reason:'p8e-belial-destruction',amount:gain});
  const entry=rt.record('adept-echo',{owner:p.key,instance:fc.dataset.instance,destroyed:targetSummary(dead),printedAmount:amount,baseGain:gain,capAfter:batch11cWatcherGainThisTurn(fc),change});result.push(entry);
 }return result;
};
// Ashawe grants ATK to OTHER servants, including other physical Ashawe copies.
const statLayer=AlphaP7.usesStatLayer;AlphaP7.usesStatLayer=fc=>statLayer(fc)||fc?.dataset.p8eAshaweMember==='1'||!!fc&&living(fc.dataset.player).some(n=>n.dataset.id==='EDB000017');
const passive=batch05PassiveBuffFor;batch05PassiveBuffFor=function(fc){const result=passive(fc),sources=living(fc.dataset.player).filter(n=>n!==fc&&n.dataset.id==='EDB000017'&&canResolveServantAbility(n,{triggerType:'passive'}));if(sources.length){fc.dataset.p8eAshaweMember='1';result.atk+=sources.length;result.sources.push(...sources.map(()=> 'EDB000017'));}return result;};
const plan=batch05CombatPlan;batch05CombatPlan=function(attacker,target,base){if(attacker?.dataset.id==='EDB000017'&&CARDS_DATA[target?.dataset.id]?.fac==='bet'&&canResolveServantAbility(attacker,{triggerType:'attack'})){base*=2;pulseBatch03Ability(attacker,'p8e-ashawe-beasts');}return plan(attacker,target,base);};
// The next enemy turn must finish BEFORE this special Gel expires. Ordinary
// Gel and Coup de glace keep their existing clocks. Zahaar extends finite turns.
const applyCold=applyGel;applyGel=function(fc,turns,type='gel',options={}){if(type==='gel'&&options.sourceCardId!=='EDB000002')delete fc.dataset.p8eFrostEnd;return applyCold(fc,turns,type,options);};
const gel=tryApplyGel;tryApplyGel=function(context={}){const result=gel(context);if(result&&context.sourceCardId==='EDB000002'&&(!context.type||context.type==='gel')){const fc=context.targetFC,duration=batch05ColdDuration(context.sourcePlayer,context.turns);fc.dataset.p8eFrostEnd=String(turnSequence+1+2*Math.max(0,duration-1));rt.record('frost-deadline',{target:fc.dataset.instance,endTurn:Number(fc.dataset.p8eFrostEnd),duration});}return result;};
const end=applyEndOfTurnEffects;applyEndOfTurnEffects=async function(player){const result=await end(player);for(const fc of living(player).filter(n=>n.dataset.p8eFrostEnd)){if(!fc.dataset.frozen){delete fc.dataset.p8eFrostEnd;continue;}if(turnSequence<Number(fc.dataset.p8eFrostEnd))continue;delete fc.dataset.p8eFrostEnd;delete fc.dataset.frozen;delete fc.dataset.frozenLastTurn;fc.querySelector('.fc-ice-badge')?.remove();removeVFXOverlays(fc,'gel');if(!fc.dataset.frozen_cdg){delete fc.dataset.exhausted;fc.classList.remove('fc-frozen','fc-exhausted');}rt.record('frost-expired',{target:fc.dataset.instance});}return result;};
const clear=clearBatch05NegativeStatuses; // Same cleanse as Remède de Shan.
clearBatch05NegativeStatuses=function(fc,...args){const result=clear(fc,...args);if(!fc.dataset.frozen)delete fc.dataset.p8eFrostEnd;return result;};
const endAbilities=applyBatch03EndTurnAbilities;applyBatch03EndTurnAbilities=async function(player){const result=await endAbilities(player),p=playerState(player);for(const fc of living(p).filter(n=>n.dataset.id==='EN000016'&&canResolveServantAbility(n,{triggerType:'end-turn'}))){const marker=p.key+':'+turnSequence;if(fc.dataset.p8eFireEnd===marker)continue;fc.dataset.p8eFireEnd=marker;if(!qs(playerZoneSelector(p,'servants')).querySelector('.slot')){rt.record('fire-no-capacity',{instance:fc.dataset.instance});continue;}await AlphaP6Presentation.pulse(fc,'edn',{event:'p8e-fire-summon'});const summoned=await summonBatch03Servant(p,'DIV000006',{sourceCardId:'EN000016',sourceInstanceId:fc.dataset.instance,triggerInitiativeEffect:false});rt.record('fire-summon',{instance:fc.dataset.instance,summoned});}return result;};

window.AlphaP8EUI={plainChoicePrompt,resolvedAutomaticFavor};installP8EHistory();
