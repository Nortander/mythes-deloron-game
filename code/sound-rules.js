// Sound policy consumes resolved facts only. It never mutates a card, a deck or gameplay RNG.
export const soundId=n=>'SOUNDS'+String(n).padStart(6,'0');
export const combatSound=(attackerDead,targetDead)=>soundId(attackerDead?(targetDead?200:9):(targetDead?8:7));
export const avatarAttackSound=damage=>soundId(damage<=5?201:damage<=10?202:203);
export function createSoundRules({sounds,mixer,localOwner=()=>null}){
 const circle=new Set(sounds.find(s=>s.id===soundId(16))?.cards||[]),byCard=new Map(),avatars=new Map();for(const s of sounds){if(s.event==='hand-play'||s.event==='automatic-favor')for(const c of s.cards)byCard.set(c,s);if(s.avatar)avatars.set(s.avatar,s);}
 const quotas=new Set(),runes=new Set(),sequences=new Map(),simultaneous=new Map();let session='',turn='';
 const context=(e={})=>({session,turn,...e});
 const emit=(id,e={})=>mixer.request({...context(e),id});
 const quotaKey=(s,e)=>[turn,e.owner,s.id,e.sequence??''].join(':');
 function play(s,e={}){if(!s)return Promise.resolve({status:'filtered',reason:'unassociated'});const key=quotaKey(s,e),valid=()=>e.turn===undefined||e.turn===turn;return emit(s.id,{...e,valid:()=>valid()&&(!s.quota||!quotas.has(key)),onStart:()=>{if(s.quota)quotas.add(key);e.onStart?.();}});}
 function played(e){if(!e.accepted)return;let s=byCard.get(e.cardId),seq=sequences.get(e.owner)||{group:null,index:0};const group=s?.sharedGroup||null;if(seq.group!==group){seq={group,index:seq.index+1};sequences.set(e.owner,seq);}e={...e,turn,sequence:group?seq.index:undefined};
  if(e.type==='Approvisionnement')return emit(soundId(23),e);
  if(circle.has(e.cardId))return emit(soundId(16),e);
  if(e.rune){const old=runes.has(e.occurrence);runes.add(e.occurrence);if(old||!s)return emit(soundId(20),e);}
  return play(s,e);
 }
 function statuses(e){const states=new Set(e.states||[]),ids=states.has('burn')&&(states.has('freeze')||states.has('ice-blow'))?[2,...(states.has('hypnosis')?[6]:[])]:[['burn',3],['ice-blow',4],['freeze',5],['hypnosis',6]].filter(([s])=>states.has(s)).map(([,id])=>id);return Promise.all(ids.map(n=>emit(soundId(n),{...e,key:e.key?e.key+':'+n:undefined})));}
 function provocation(e){const s=avatars.get(e.avatarId);if(!s||e.damage<1||e.damage>3||e.hp<=30)return Promise.resolve();return play(s,{...e,turn:e.turn??turn});}
 return Object.freeze({start(id){if(session===id)return;session=id;turn='';quotas.clear();runes.clear();sequences.clear();simultaneous.clear();mixer.start(id);},turn(id){if(turn===id)return;turn=id;mixer.context(id);quotas.clear();sequences.clear();simultaneous.clear();},played,statuses,emit,provocation,
  async avatarAttack(e){e={...e,turn:e.turn??turn};await emit(avatarAttackSound(e.damage),e);return provocation(e);},
  combat:e=>emit(combatSound(e.attackerDead,e.targetDead),e),
  draw(e){const s=byCard.get(e.cardId);if(!s||s.event!=='automatic-favor')return;return e.automaticPublic||e.owner===localOwner()?play(s,e):undefined;},
  summon(e){if(e.origin==='graveyard')return Promise.resolve();if(e.origin==='hand')return played({...e,accepted:true,type:'Serviteur'});if(e.simultaneousGroup){const key=session+':'+turn+':'+e.simultaneousGroup;if(!simultaneous.has(key))simultaneous.set(key,emit(soundId(15),{...e,key:'simultaneous:'+key}));return simultaneous.get(key);}return emit(soundId(15),e);},
  finish:e=>mixer.finish(soundId(e.winner===null?13:e.winner===localOwner()?12:11),e),
  get state(){return{session,turn,quotas:[...quotas],runes:[...runes],sequences:[...sequences]};}});
}
// All UI categories share this one boundary; throttled sounds are discarded, never queued.
export function createUIThrottle({now=Date.now,read=()=>-Infinity,write=()=>{}}={}){let last=Number(read());return()=>{const t=now();last=Math.max(last,Number(read()));if(t-last<1000)return false;last=t;write(t);return true;};}
