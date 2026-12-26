import {createCollectionProgressService} from './collection-progress.js';
export function createMatchProgressTracker({storage,session,mode='solo',recipe=false}){
 const service=createCollectionProgressService(storage),fact={profileId:session.profileId,sessionId:session.sessionId,mode,startingAvatarId:session.human.deck.avatarId,recipe:recipe||!!session.recipe},seen=new WeakSet();let active=false,sequence=0,queue=Promise.resolve(),failure=null;
 const report=error=>{failure=String(error);console.error('Suivi de progression non enregistré',error);if(!document.getElementById('collection-progress-error')){const n=document.createElement('p');n.id='collection-progress-error';n.className='interface-alpha-note';n.setAttribute('role','alert');n.textContent='Le suivi de progression de cette partie n’a pas pu être enregistré. Les possessions existantes sont conservées.';n.style.cssText='position:fixed;left:28%;right:28%;bottom:180px;z-index:30000';document.body.append(n);}};
 const enqueue=operation=>{queue=queue.then(operation).catch(report);return queue;};
 const tracker={get pending(){return queue;},get error(){return failure;},get eligible(){return !fact.recipe;},
 async start(){if(fact.recipe)return;await service.start(fact);active=true;
  const hand=AlphaP6Runtime.onPlayedFromHand;AlphaP6Runtime.onPlayedFromHand=function(context,fc){tracker.arrival(context.player,fc);return hand?.(context,fc);};
  const special=AlphaP8Game.summoned;AlphaP8Game.summoned=function(p,fc,context={}){tracker.arrival(p,fc);return special.call(this,p,fc,context);};
 },
 arrival(player,fc){if(!active||!fc||seen.has(fc)||playerKey(player)!=='player1')return;const card=CARDS_DATA[fc.dataset.id];if(card?.type!=='Serviteur'||card.fac!=='hum')return;seen.add(fc);const arrival={sessionId:fact.sessionId,eventId:'arrival-'+(++sequence),ownerProfileId:fact.profileId,faction:card.fac,type:card.type,recipe:fact.recipe};void enqueue(()=>service.arrival(fact.profileId,arrival));},
 async finish(outcome){if(!active)return;active=false;await enqueue(()=>service.result(fact.profileId,{sessionId:fact.sessionId,outcome,recipe:fact.recipe}));},};return tracker;
}
export function isArtificialMatch(session,search){if(session.recipe)return true;return[...new URLSearchParams(search).keys()].some(k=>/^(p7b|p7c|p8c|p8dDeck|p8dAI|p8e)$/i.test(k)||/review|fixture|scenario|(?:p[678][a-z].*(?:case|test))/i.test(k));}