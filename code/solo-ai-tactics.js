// Certain direct-attack proof, deliberately conservative: at most 12 candidates, 4096 subsets.
// Inputs are a public native projection. Never calls a resolver or consumes game RNG.
export function certainAvatarWin({hp,ownHp,candidates,uncertainPublicEffects=false,cancellations=0}){
 if(!(hp>0)||!(ownHp>0)||uncertainPublicEffects)return null;
 const list=candidates.filter(c=>c.legal&&Number.isFinite(c.damage)&&c.damage>0).slice(0,12);
 let visited=0,best=null;
 function walk(at,damage,ownLoss,plan,largest=0){if(++visited>8191)return;if(damage-(cancellations?largest:0)>=hp){if(ownLoss<ownHp&&(!best||plan.length<best.length))best=[...plan];return;}if(at===list.length||best&&plan.length>=best.length)return;
  const c=list[at];
  // The native avatar resolver checks terminal victory BEFORE retaliation/death hooks.
  const nextLargest=Math.max(largest,c.damage),terminal=damage+c.damage-(cancellations?nextLargest:0)>=hp;
  if(terminal||c.continuationCertain){const loss=terminal?0:Math.max(0,c.ownAvatarLoss||0);if(ownLoss+loss<ownHp)walk(at+1,damage+c.damage,ownLoss+loss,[...plan,c.key],nextLargest);}
  walk(at+1,damage,ownLoss,plan,largest);
 }
 walk(0,0,0,[]);return best?{keys:best,visited,limit:8191}:null;
}
export function protectionValue(target,{enemyAttack=0,handSpace=true}={}){
 if(!target.legal||target.protected||!handSpace||target.temporary)return{score:-1,reason:'no-protection-benefit'};
 const hp=Math.max(0,target.pdv||0),max=Math.max(hp,target.pdvMax||hp),atk=Math.max(0,target.atk||0);
 const ability=Math.max(0,target.abilityValue||0),wounded=max>hp,threat=enemyAttack>=hp||target.periodicDanger;
 if(!threat&&!wounded)return{score:-1,reason:'no-public-threat'};
 const value=1.6*atk+.7*max+ability+Math.min(4,Math.max(0,target.cost||0))+(wounded?3:0);
 return{score:Math.min(95,25+value+(threat?8:0)),reason:'preserve-public-strategic-value',value,threat};
}

// Also proves clearing a small public board before attacking the avatar. Unknown effects
// disable transitions, never get approximated as certain. Native legality rechecked per action.
export function certainCombatWin({hp,ownHp,attackers,enemies,uncertainPublicEffects=false,limit=8192}){
 if(!(hp>0)||!(ownHp>0)||uncertainPublicEffects||attackers.length>12||enemies.length>12)return null;
 let visited=0,answer=null;const seen=new Set();
 function walk(available,targets,life,plan){if(answer||++visited>limit)return;const stamp=JSON.stringify([available.map(a=>a.instance),targets.map(t=>[t.instance,t.pdv]),life]);if(seen.has(stamp))return;seen.add(stamp);
  for(let i=0;i<available.length&&!answer;i++){const a=available[i],rest=available.filter((_,j)=>i!==j);if(!targets.length||a.bypass){const damage=Math.max(0,a.avatarDamage);if(damage>=life){answer=[...plan,{type:'avatar',attacker:a.instance}];return;}if(a.continuationCertain)walk(rest,targets,life-damage,[...plan,{type:'avatar',attacker:a.instance}]);}
   if(!a.simpleCombat)continue;const rempart=targets.some(t=>t.rempart&&!t.disabled);for(const t of targets){if(!t.visible||!t.simpleCombat||rempart&&!a.bypass&&!t.rempart)continue;const damage=Math.max(0,a.atk-(t.reduction||0)-(t.iceShield?2:0));if(!damage)continue;const next=targets.map(n=>n===t?{...n,pdv:n.pdv-damage}:n).filter(n=>n.pdv>0);walk(rest,next,life,[...plan,{type:'attack',attacker:a.instance,target:t.instance}]);}
  }
 }
 walk(attackers,enemies,hp,[]);return answer?{actions:answer,visited,limit}:null;
}
