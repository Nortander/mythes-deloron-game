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
 root.AlphaP6PresentationCore={createQueue,delay,cancelled};
})(typeof window==='undefined'?globalThis:window);
