// Decisions receive an explicit player-visible observation and legal action descriptors only.
export function seededRandom(seed){let state=Number(seed)>>>0;return()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};}
export function createNoviceAI(adapter,{seed=61009,maxActions=24,maxMilliseconds=12000,yieldControl=()=>new Promise(r=>setTimeout(r,0))}={}){
 const random=seededRandom(seed),journal=[];let controller=null,running=false;
 const cancel=()=>controller?.abort();
 async function runTurn(){
  if(running)return{reason:'already-running'};running=true;controller=new AbortController();const signal=controller.signal,token=adapter.token(),started=Date.now();let steps=0;const rejected=new Set();
  const valid=()=>!signal.aborted&&adapter.sameToken(token)&&!adapter.finished();
  try{
   while(valid()&&steps<maxActions&&Date.now()-started<maxMilliseconds){
    await yieldControl(signal);if(!valid())break;
    const observation=adapter.observe(),actions=adapter.enumerate(observation).filter(a=>!rejected.has(a.key));
    if(!actions.length)break;
    const scored=actions.map(action=>({action,score:Number(action.score||0),tie:random()})).sort((a,b)=>b.score-a.score||a.tie-b.tie);
    const selected=scored[0].action;if(!valid())break;
    const entry={step:steps++,seed,turn:observation.turn,observation,action:selected,alternatives:scored.map(({action})=>({key:action.key,type:action.type,score:action.score,reason:action.reason||null}))};journal.push(entry);
    const result=await adapter.execute(selected,{signal,token});entry.result=result??null;
    if(result?.success===false)rejected.add(selected.key);else rejected.clear();
    if(selected.type==='end-turn')return{reason:'turn-ended',steps,journal};
   }
   const reason=signal.aborted?'cancelled':!adapter.sameToken(token)?'stale-turn':adapter.finished()?'game-finished':steps>=maxActions?'action-budget':Date.now()-started>=maxMilliseconds?'time-budget':'no-useful-action';
   // Budget exhaustion ends a still-current turn through the same normal action adapter.
   if(valid()){const end=adapter.enumerate(adapter.observe()).find(a=>a.type==='end-turn');if(end)await adapter.execute(end,{signal,token});}
   journal.push({type:'stop',reason,steps});return{reason,steps,journal};
  }catch(error){if(error?.name==='AbortError'&&(signal.aborted||!adapter.sameToken(token))){const reason=signal.aborted?'cancelled':'stale-turn';journal.push({type:'stop',reason,steps});return{reason,steps,journal};}throw error;
  }finally{running=false;}
 }
 return{runTurn,cancel,journal,get running(){return running;},random};
}
