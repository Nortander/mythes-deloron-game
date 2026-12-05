// Bounded, read-only Novice estimates. No combat resolver, random draw, DOM or mutation.
const value=c=>2+1.6*Math.max(0,c.atk||0)+.6*Math.max(1,c.pdvMax||c.pdv||1);
const incoming=(damage,c)=>Math.max(0,damage-(c.reduction||0)-(c.iceShield?2:0));
export function scoreNoviceAttack(attacker,target,{ownCount=1,allyAttack=0,avatar=false,avatarHp=30,avatarReduction=0}={}){
 let damage=Math.max(0,attacker.atk||0);
 if(!avatar){
  if(attacker.id==='EDB000001'&&target.fac==='mvs')damage*=2;
  if(attacker.id==='GOB000003'&&target.fac==='mvs')damage*=3;
  if(attacker.id==='TRL000011'&&target.rempart)damage+=2;
  if(attacker.id==='ORC000015'&&!attacker.boarUsed)damage+=2;
  if(attacker.id==='TRL000012')damage=Math.floor(damage/2);
  damage=incoming(damage,target);
 }else damage=Math.max(0,damage-avatarReduction);
 const useful=Math.min(damage,avatar?avatarHp:target.pdv),kill=damage>=(avatar?avatarHp:target.pdv);
 if(avatar&&kill)return{score:1000,reason:'immediate-win',damage:useful,loss:0};
 const noCounter=['EDG000013','GOB000020'].includes(attacker.id)||(!avatar&&!target.canCounter);
 const counter=noCounter?0:incoming(avatar?5:Math.max(0,target.atk||0),attacker);
 const dies=counter>=attacker.pdv;
 const deathBenefit=dies?Math.max(0,attacker.deathBenefit||0):0;
 let score=useful*.65+(kill&&!avatar?value(target):0)-(dies?value(attacker)*1.1:Math.min(counter,attacker.pdv)*.45)+deathBenefit;
 if(!avatar&&kill&&target.rempart&&allyAttack>0)score+=Math.min(5,allyAttack*.5);
 if(!avatar&&kill&&target.deathBenefit)score-=target.deathBenefit;
 if(dies&&ownCount===1&&!kill)score-=2;
 return{score,reason:score>0?(deathBenefit?'compensated-sacrifice':kill?'useful-exchange':'useful-damage'):'prefer-abstention',damage:useful,counter,loss:dies?value(attacker):0,deathBenefit};
}
