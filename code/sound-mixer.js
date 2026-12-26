import {INVOCATION_TIMING} from './alpha-p8f-invocations.js';
// One session owns all effect players. No dependency on gameplay randomness or animation speed.
export function createSoundMixer({sounds,createAudio=()=>new Audio(),now=()=>performance.now(),setTimer=setTimeout,clearTimer=clearTimeout,onEvent=()=>{},onDuck=()=>{},stopMusic=()=>{},maxVoicesWait=1500,startTimeout=2500,endGrace=1200}={}){
 const entries=new Map(sounds.map(s=>[s.id,s])),active=new Set(),pending=[],seen=new Set(),seriesHeads=new Map();let session=null,epoch=0,terminal=false,closed=true,hidden=false,prefs={masterVolume:100,effectsVolume:50,effectsEnabled:true},voice=null;
 const volume=s=>Math.min(1,Math.max(0,prefs.masterVolume/100*prefs.effectsVolume/100*s.gain));
 const emit=(request,status,reason)=>onEvent({session,time:now(),action:request.action??null,group:request.group??null,owner:request.owner??null,turn:request.turn??null,occurrence:request.occurrence??null,id:request.id,status,position:request.position??request.audio?.currentTime??null,mixGain:request.mixGain??1,series:request.series??null,superseded:!!request.superseded,reason:reason??null});
 const audible=s=>!closed&&!hidden&&prefs.effectsEnabled&&volume(s)>0;
 function duck(){onDuck(!!voice?.started);}
 function flush(reason){for(const job of [...pending])job.finish('cancelled',reason);for(const job of [...active])job.finish('cancelled',reason);duck();}
 function pump(){if(voice)return;while(pending.length){const job=pending.shift();if(job.epoch!==epoch||now()-job.created>maxVoicesWait||!audible(job.sound)||terminal){job.finish('filtered','obsolete');continue;}launch(job);break;}}
 const jobVolume=job=>volume(job.sound)*(job.mixGain??1)*(job.fade??1);
 function fadeInvocation(job){if(job.done)return;let step=0;const next=()=>{if(job.done)return;job.fade=Math.max(0,1-(++step/4));if(job.audio)job.audio.volume=jobVolume(job);if(step>=4){job.finish('cancelled','invocation-tail-faded');return;}job.fadeStepTimer=setTimer(next,INVOCATION_TIMING.fade/4);};job.fadeStepTimer=setTimer(next,INVOCATION_TIMING.fade/4);}
 function shortenIntermediate(job){if(!job||job.done||job.superseded)return;job.superseded=true;if(job.started)scheduleTail(job);}
 function scheduleTail(job){const remaining=Math.max(0,job.startedAt+INVOCATION_TIMING.tail-INVOCATION_TIMING.fade-now());job.fadeTimer=setTimer(()=>fadeInvocation(job),remaining);}
 function launch(job){
  if(job.done)return;if(job.valid&&!job.valid()){job.finish('filtered','quota-or-context');return;}clearTimer(job.queueTimer);active.add(job);if(job.sound.family==='voice'){voice=job;duck();}
  let audio;try{audio=createAudio();job.audio=audio;audio.volume=jobVolume(job);audio.playbackRate=1;audio.src='../'+job.sound.file+(job.sound.sha256?'?v='+job.sound.sha256.slice(0,16):'');}catch(e){job.finish('refused',String(e));return;}
  const bind=(type,fn)=>{audio.addEventListener(type,fn);job.cleanups.push(()=>audio.removeEventListener(type,fn));};
  bind('playing',()=>{if(job.done||job.epoch!==epoch)return;if(job.started)return;if(!audible(job.sound)||terminal&&!job.result){job.finish('cancelled','inaudible');return;}if(job.valid&&!job.valid()){job.finish('filtered','quota-or-context');return;}job.started=true;job.startedAt=now();if(job.invocation&&job.superseded)scheduleTail(job);job.onStart?.();clearTimer(job.startTimer);emit(job,'started');duck();job.endTimer=setTimer(()=>job.finish('cancelled','end-timeout'),Math.min(60000,(Number(job.sound.duration)||20)*1000+endGrace));});
  bind('ended',()=>job.finish('ended'));bind('error',()=>job.finish('refused',audio.error?.message||'media-error'));bind('abort',()=>job.finish('cancelled','media-abort'));
  job.startTimer=setTimer(()=>job.finish('refused','start-timeout'),startTimeout);
  try{Promise.resolve(audio.play()).then(()=>{if(!job.done)emit(job,'play-accepted');},e=>job.finish('refused',String(e)));}catch(e){job.finish('refused',String(e));}
 }
 function request(r){const sound=entries.get(r.id);if(!sound)return Promise.resolve({status:'filtered',reason:'unknown-id'});emit(r,'requested');const key=r.key?String(r.key):null;
  const reject=reason=>{emit(r,'filtered',reason);return Promise.resolve({status:'filtered',reason});};
  if(key&&seen.has(key))return reject('duplicate');if(key)seen.add(key);
  if(terminal&&!r.result)return reject('terminal');if(!audible(sound))return reject('inaudible');if(r.valid&&!r.valid())return reject('quota-or-context');const series=r.invocation?String(r.invocationSeries||r.group||r.action||'default'):null;if(r.invocation){if([...active].filter(j=>j.invocation).length>=8)return reject('invocation-series-capacity');shortenIntermediate(seriesHeads.get(series));const playing=[...active].filter(j=>j.invocation&&j.series===series);while(playing.length>=INVOCATION_TIMING.maxVoices)playing.shift().finish('cancelled','invocation-voice-replaced');}else if([...active].filter(j=>!j.invocation).length>=8)return reject('channels-full');
  let resolve;const promise=new Promise(r=>resolve=r),job={...r,sound,series,mixGain:r.invocation?INVOCATION_TIMING.gain:1,fade:1,created:now(),epoch,cleanups:[],started:false,done:false};
  job.finish=(status,reason)=>{if(job.done)return;job.done=true;job.position=job.audio?.currentTime??null;for(const t of ['queueTimer','startTimer','endTimer','fadeTimer','fadeStepTimer'])clearTimer(job[t]);for(const f of job.cleanups)f();if(job.audio){job.audio.pause();job.audio.removeAttribute?.('src');job.audio.load?.();}active.delete(job);if(seriesHeads.get(job.series)===job)seriesHeads.delete(job.series);const i=pending.indexOf(job);if(i>=0)pending.splice(i,1);if(voice===job)voice=null;emit(job,status,reason);resolve({status,reason,started:job.started});duck();pump();};
  if(job.invocation)seriesHeads.set(job.series,job);
  if(sound.family==='voice'&&voice){pending.push(job);emit(job,'waiting');job.queueTimer=setTimer(()=>job.finish('filtered','voice-obsolete'),maxVoicesWait);}else launch(job);return promise;
 }
 function start(id){if(session===id&&!closed)return;epoch++;flush('session-changed');session=id;closed=false;terminal=false;seen.clear();seriesHeads.clear();}
 function preferences(next){prefs={...prefs,...next};if(!prefs.effectsEnabled||prefs.masterVolume===0||prefs.effectsVolume===0)flush('preferences-muted');else for(const j of active)j.audio.volume=jobVolume(j);}
 function visibility(value){hidden=!!value;if(hidden)flush('background');}
 function finish(id,detail={}){if(terminal||closed)return Promise.resolve({status:'filtered',reason:'already-terminal'});terminal=true;epoch++;flush('terminal');stopMusic();return request({...detail,id,result:true,key:'terminal:'+session});}
 function context(turn){for(const job of [...pending,...active])if(job.sound.family==='voice'&&!job.started&&job.turn!==undefined&&job.turn!==turn)job.finish('cancelled','context-ended');}
 function dispose(){closed=true;epoch++;flush('disposed');seen.clear();}
 return Object.freeze({start,request,preferences,visibility,finish,context,dispose,get state(){return {session,epoch,terminal,hidden,active:active.size,waiting:pending.length,preferences:{...prefs}};}});
}
