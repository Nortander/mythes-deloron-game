// P8F invocation visuals own a short cadence, independent of sound completion.
export const INVOCATION_TIMING=Object.freeze({prelude:260,arrival:500,pulse:480,maxVoices:2,tail:900,fade:80,gain:.7});
export function createInvocationPresentation({identity,setup,busySet}){
 let sourcePulses=new WeakMap(),arrivals=new WeakSet();const knownSources=new Map();const tasks=new Set(),animations=new Set();
 const now=()=>performance.now(),record=(type,detail={})=>window.AlphaP8B?.record(type,detail);
 const valid=epoch=>!setup()&&!gameOver&&epoch===AlphaP6Presentation.epoch;
 const alive=n=>!n.dataset.dead&&(n.dataset.pdv===undefined||Number(n.dataset.pdv)>0);
 const sourceFor=c=>c.sourceInstanceId?document.querySelector('[data-instance="'+CSS.escape(c.sourceInstanceId)+'"],[data-supply-instance="'+CSS.escape(c.sourceInstanceId)+'"]'):null;
 const delay=(ms,epoch)=>new Promise(resolve=>{const task={resolve,timer:null};task.timer=setTimeout(()=>{tasks.delete(task);resolve(valid(epoch));},Math.max(0,ms));tasks.add(task);});
 const nativePulse=pulseBatch03Ability;pulseBatch03Ability=function(fc,reason='ability',options={}){
  if(arrivals.has(fc)&&/(?:summon|invok)/i.test(reason)){record('invocation-duplicate-pulse-suppressed',{instance:fc.dataset.instance,reason});return true;}
  const result=nativePulse(fc,reason,options);if(result&&options.passive!==true)sourcePulses.set(fc,{action:identity().action,time:now(),prepared:false});return result;
 };
 async function before(p,context={}){
  if(setup()||context.origin==='graveyard')return true;const epoch=AlphaP6Presentation.epoch;if(!valid(epoch))return false;
  const action=identity().action,previous=knownSources.get(context.sourceInstanceId),source=sourceFor(context);
  if(!source?.isConnected)return !(previous?.action===action&&previous.alive);
  if(previous?.action===action&&previous.alive&&!alive(source))return false;
  const sourceAlive=previous?.action===action?previous.alive:alive(source);knownSources.set(context.sourceInstanceId,{action,alive:sourceAlive});let pulse=sourcePulses.get(source);
  if(pulse?.action===action&&pulse.prepared)return true;
  if(!pulse||pulse.action!==action||now()-pulse.time>1200){nativePulse(source,'p8f-invoker-prelude',{move:true});pulse={action,time:now(),prepared:false};sourcePulses.set(source,pulse);}
  pulse.prepared=true;record('invocation-source-start',{instance:source.dataset.instance||source.dataset.supplyInstance,cardId:source.dataset.id,color:batch04PulseColorForCard(source),started:pulse.time,action});
  const active=await delay(INVOCATION_TIMING.prelude-(now()-pulse.time),epoch);
  if(sourcePulses.get(source)===pulse)source.classList.remove('batch03-ability-pulse','batch03-ability-pulse-move');
  record('invocation-source-end',{instance:source.dataset.instance||source.dataset.supplyInstance,cardId:source.dataset.id,action});
  return active&&source.isConnected&&(!sourceAlive||alive(source));
 }
 async function summoned(p,fc,context={}){
  if(setup()||context.origin==='graveyard')return;const epoch=AlphaP6Presentation.epoch;if(!valid(epoch)||!fc?.isConnected)return;
  const token={};busySet.add(token);arrivals.add(fc);fc.dataset.p8fArrivalPulse='1';
  const detail={...identity(),owner:playerKey(p),cardId:fc.dataset.id,occurrence:fc.dataset.instance,origin:'effect',key:'summon:'+fc.dataset.instance};
  detail.invocationSeries=[detail.action,playerKey(p),context.sourceInstanceId||context.sourceCardId||'effect'].join(':');
  try{
   record('invocation-arrival',{instance:fc.dataset.instance,cardId:fc.dataset.id,sourceCardId:context.sourceCardId,sourceInstanceId:context.sourceInstanceId,owner:playerKey(p)});
   // Request playback, reveal and pulse in one native task. Never await playing/ended.
   void window.EloronSounds.rules.summon({...detail,onStart:()=>record('invocation-audio-start',{instance:fc.dataset.instance,cardId:fc.dataset.id})}).catch(error=>record('invocation-audio-refused',{instance:fc.dataset.instance,error:String(error)}));
   window.AlphaP8B?.summonPulse(fc,{audioPhase:'arrival-requested'});
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const a=fc.animate([{opacity:0},{opacity:1,offset:.24},{opacity:1}],{duration:INVOCATION_TIMING.pulse});animations.add(a);a.finished.catch(()=>{}).finally(()=>{a.cancel();animations.delete(a);});}
   await delay(INVOCATION_TIMING.arrival,epoch);
  }finally{busySet.delete(token);}
 }
 function reset(){sourcePulses=new WeakMap();arrivals=new WeakSet();knownSources.clear();for(const t of tasks){clearTimeout(t.timer);t.resolve(false);}tasks.clear();for(const a of animations)a.cancel();animations.clear();}
 addEventListener('pagehide',reset,{once:true});return{before,summoned,reset};
}