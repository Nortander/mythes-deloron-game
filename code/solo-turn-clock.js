// Solo turn budget. The match owns phases/decisions; rendering never owns time.
export const SOLO_TURN_SECONDS=Object.freeze([0,30,45,60,90,120]);
export function createSoloTurnClock({now=()=>performance.now(),onExpire=()=>{},onChange=()=>{},setTimer=setTimeout,clearTimer=clearTimeout}={}){
  let generation=0,identity=null,phase='stopped',budget=0,remaining=0,anchor=null,timer=null,sequence=0,action=null;
  const blockers=new Map();
  const current=id=>!!identity&&!!id&&id.matchId===identity.matchId&&id.turnId===identity.turnId&&id.actor===identity.actor;
  const time=()=>{const t=now();if(!Number.isFinite(t))throw Error('INVALID_MONOTONIC_TIME');return t;};
  const finite=()=>budget>0;
  const running=()=>phase==='action'&&blockers.size===0&&anchor!==null;
  const view=()=>({identity:identity?{...identity}:null,phase,timed:finite(),budgetMs:budget,remainingMs:finite()?remaining:null,seconds:finite()?Math.ceil(remaining/1000):null,fraction:finite()?remaining/budget:null,running:finite()&&running(),blockers:[...blockers.values()],actionInProgress:action!==null,generation});
  const notify=()=>onChange(view());
  function cancelTimer(){if(timer!==null){clearTimer?.(timer);timer=null;}}
  function settle(){
    if(!finite()||!running())return false;
    const t=time();remaining=Math.max(0,remaining-Math.max(0,t-anchor));anchor=t;
    if(remaining>0)return false;
    phase='expired';anchor=null;cancelTimer();
    const expired={...identity};notify();onExpire(expired);return true;
  }
  function schedule(){
    cancelTimer();if(!finite()||!running()||!setTimer)return;
    const captured=generation;
    timer=setTimer(()=>{timer=null;if(captured!==generation)return;if(!settle())schedule();notify();},Math.max(0,remaining));
    timer?.unref?.();
  }
  function restart(){anchor=phase==='action'&&blockers.size===0?time():null;schedule();notify();}
  function begin({matchId,turnId,actor,seconds}){
    if(typeof matchId!=='string'||!matchId||!(typeof turnId==='string'||Number.isSafeInteger(turnId))||typeof actor!=='string'||!actor||!SOLO_TURN_SECONDS.includes(seconds))throw Error('INVALID_TURN_CLOCK_INPUT');
    cancelTimer();generation++;identity=Object.freeze({matchId,turnId,actor});phase='initializing';budget=seconds*1000;remaining=budget;anchor=null;blockers.clear();action=null;notify();return view();
  }
  function ready(id){if(!current(id)||phase!=='initializing')return false;phase='action';restart();return true;}
  function suspend(reason,id=identity){
    if(typeof reason!=='string'||!reason)throw Error('MISSING_CLOCK_BLOCK_REASON');
    settle();if(!current(id)||!['initializing','action'].includes(phase))return()=>false;
    const captured=generation,key=++sequence;blockers.set(key,reason);anchor=null;schedule();notify();let released=false;
    return()=>{if(released||captured!==generation||!current(id))return false;released=true;blockers.delete(key);restart();return true;};
  }
  function available(id){settle();return current(id)&&phase==='action'&&blockers.size===0&&action===null;}
  function acquireAction(id){
    if(!available(id))return null;
    const releaseBlock=suspend('accepted-action',id),captured=generation,key=++sequence;action=key;notify();let released=false;
    return Object.freeze({identity:{...id},release(){if(released||captured!==generation||action!==key)return false;released=true;action=null;return releaseBlock();}});
  }
  function finishTurn(id,{expired=false}={}){
    settle();if(!current(id)||action!==null||blockers.size||!(phase==='action'||(expired&&phase==='expired')))return false;
    phase='ending';anchor=null;cancelTimer();notify();return true;
  }
  function stop(reason='match-ended'){
    // Victory/abandon closes the budget without emitting a concurrent expiry.
    if(finite()&&running())remaining=Math.max(0,remaining-Math.max(0,time()-anchor));
    generation++;cancelTimer();phase='stopped';anchor=null;action=null;blockers.clear();notify();return{...view(),reason};
  }
  return Object.freeze({begin,ready,suspend,acquireAction,finishTurn,stop,canAct:available,isCurrent:current,
    tick(){settle();return view();},snapshot(){settle();return view();}});
}
