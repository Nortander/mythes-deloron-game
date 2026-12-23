// Inputs are own cards and public board facts; this policy never sees hidden hands.
export function healingValue({targets,cost=0}){
 let benefit=0,urgent=false,cleanse=false;
 for(const t of targets){const missing=Math.max(0,t.max-t.hp),gain=Math.min(missing,Math.max(0,t.heal)),survives=t.threat>=t.hp&&t.threat<t.hp+gain;
  const cured=!!t.cleanse&&!!t.negative,substantial=gain>=Math.max(2,t.max*.2);
  if(!survives&&!cured&&!substantial)continue;
  urgent ||= survives;cleanse ||= cured;
  benefit+=gain*(1+Math.min(10,t.atk||0)*.05)+(survives?18:0)+(cured?12:0);
 }
 if(!urgent&&!cleanse&&benefit<Math.max(2,cost*1.25))benefit=0;
 return benefit>0?{score:Math.max(.5,18+benefit-cost*2),benefit,urgent,cleanse}:{score:-1,benefit:0,urgent:false,cleanse:false};
}
export function mirrorDefense({damage,hp,readyDamage,discardCost=0}){
 if(!(damage>0)||!(hp>0))return false;
 if(damage>=hp)return true;
 const largest=Math.max(damage,...readyDamage);
 // Save the single cancellation for the largest presently visible attack.
 return damage>=largest&&damage>=Math.max(3,discardCost*.7);
}
export function publicHealingThreat(foes){return foes.filter(f=>!f.cold&&!f.hypnotized&&!f.petrified&&!f.entraved).reduce((max,f)=>Math.max(max,Number(f.atk)||0),0);}
