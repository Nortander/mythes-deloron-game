// Small cancellable presentation queue; it never owns or repeats a game mutation.
((root)=>{
 'use strict';
 function cancelled(reason='Presentation cancelled'){return new DOMException(reason,'AbortError');}
 function delay(ms,signal){
  if(signal?.aborted)return Promise.reject(cancelled());
  return new Promise((resolve,reject)=>{
   const finish=()=>{signal?.removeEventListener('abort',abort);resolve();};
   const timer=setTimeout(finish,Math.max(0,ms));
   const abort=()=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);reject(cancelled());};
   signal?.addEventListener('abort',abort,{once:true});
  });
 }
 function createQueue({sleep=delay,now=()=>performance.now(),onEvent=()=>{}}={}){
  let epoch=0,controller=new AbortController(),tail=Promise.resolve(),pending=0,sequence=0,error=null;
  const trace=(phase,label,metadata={})=>onEvent({phase,label,epoch,time:now(),...metadata});
  const check=scope=>{if(scope.epoch!==epoch||scope.signal.aborted)throw cancelled();};
  function enqueue(label,fn,metadata={}){
   const scope={epoch,signal:controller.signal,id:++sequence};pending++;
   trace('scheduled',label,{id:scope.id,...metadata});
   const task=tail.catch(()=>{}).then(async()=>{
    check(scope);trace('start',label,{id:scope.id,...metadata});
    const context={...scope,check:()=>check(scope),wait:async ms=>{check(scope);await sleep(ms,scope.signal);check(scope);},commit:fn=>{check(scope);return fn();},trace:(phase,details)=>trace(phase,label,{id:scope.id,...metadata,...details})};
    const value=await fn(context);check(scope);trace('end',label,{id:scope.id,...metadata});return value;
   }).catch(reason=>{
    if(reason?.name==='AbortError')trace('cancel',label,{id:scope.id,scheduledEpoch:scope.epoch,...metadata});
    else if(scope.epoch===epoch){error=reason;trace('error',label,{id:scope.id,message:String(reason),...metadata});controller.abort();}
    throw reason;
   }).finally(()=>{if(scope.epoch===epoch)pending--;});
   // Keep rejection observable to callers while preventing a fire-and-drain event from becoming unhandled.
   task.catch(()=>{});tail=task;return task;
  }
  async function drain(){
   const generation=epoch;let observed;
   do{observed=tail;try{await observed;}catch(reason){if(error)throw error;throw reason;}if(generation!==epoch)throw cancelled();}
   while(observed!==tail);
   if(error)throw error;
  }
  function reset(reason='new-game'){
   controller.abort();epoch++;controller=new AbortController();tail=Promise.resolve();pending=0;error=null;trace('reset',reason);
  }
  return{enqueue,drain,reset,get epoch(){return epoch;},get busy(){return pending>0;},get pending(){return pending;},get error(){return error;}};
 }

 function createTurnGate(identity,onEvent=()=>{}){
  const stages={turnAnnounced:false,draw:false,automatic:false},waiters=new Set();let cancelled=false;
  const snapshot=()=>({...identity,...stages,ready:Object.values(stages).every(Boolean),cancelled});
  function mark(stage,detail={}){if(cancelled)return;const field=stage==='turn'?'turnAnnounced':stage;if(!(field in stages))throw Error('Unknown turn stage');stages[field]=true;onEvent({phase:'turn-stage-end',stage,...identity,...detail});if(snapshot().ready){for(const w of waiters){w.cleanup();w.resolve(snapshot());}waiters.clear();}}
  function wait(signal){if(cancelled||signal?.aborted)return Promise.reject(root.AlphaP6PresentationCore.cancelled());if(snapshot().ready)return Promise.resolve(snapshot());return new Promise((resolve,reject)=>{const entry={resolve,reject,cleanup:()=>signal?.removeEventListener('abort',abort)},abort=()=>{waiters.delete(entry);entry.cleanup();reject(root.AlphaP6PresentationCore.cancelled());};waiters.add(entry);signal?.addEventListener('abort',abort,{once:true});});}
  function cancel(){cancelled=true;for(const w of waiters){w.cleanup();w.reject(root.AlphaP6PresentationCore.cancelled());}waiters.clear();}
  return{mark,wait,cancel,snapshot};
 }
 function createCadence({random=Math.random,now=()=>performance.now(),sleep=delay,onEvent=()=>{}}={}){
  let randomSource=random,sleeper=sleep;
  async function wait(signal,metadata={},scale=1,during=null){
   const sample=randomSource();if(!Number.isFinite(sample)||sample<0||sample>1)throw Error('Invalid cadence random value');
   const milliseconds=1000+Math.floor(sample*1500),started=now();
   onEvent({phase:'cadence-start',time:started,milliseconds,sample,...metadata});
   const duration=milliseconds*scale,controller=new AbortController(),abort=()=>controller.abort();
   signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
   try{await Promise.all([sleeper(duration,controller.signal),during?.({milliseconds,duration,signal:controller.signal})]);}
   finally{signal?.removeEventListener('abort',abort);controller.abort();}
   onEvent({phase:'cadence-end',time:now(),milliseconds,elapsed:now()-started,...metadata});return milliseconds;
  }
  return{wait,setTestControls({random,sleep}={}){randomSource=random||randomSource;sleeper=sleep||sleeper;}};
 }

 root.AlphaP6PresentationCore={createQueue,delay,cancelled,createTurnGate,createCadence};
})(typeof window==='undefined'?globalThis:window);
