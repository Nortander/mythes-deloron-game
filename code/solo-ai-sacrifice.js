// Own-hand + public-board policy. No hidden hand/deck reads, RNG, resolver or state mutation.
export function usefulSacrifice(base,{ownCount=1,avatar=false,vacancyAvailable=true,development=0,enemyThreat=0,enemyCount=0,ownHp=50,rune=null,linkedValue=0,vengeanceValue=0}={}){
 if(!(base.loss>0)||!(base.damage>0)||base.reason==='immediate-win')return base;
 // A known incoming lethal is not traded for chip damage. Full boards retain a margin.
 const defended=ownCount-1>enemyCount;
 if(enemyThreat>=ownHp&&!defended)return{...base,score:Math.min(base.score,-1),reason:'preserve-defence-against-counter-lethal'};
 const renewable=!!(rune?.returns&&rune?.handSpace&&rune?.affordable);
 const recovery=renewable?(rune.consumesEchoes ? .45 : .65):0;
 // A returned rune is locked until the next own turn; its temporary loss still costs value.
 const effectiveLoss=base.loss*(1-recovery)+Math.max(0,linkedValue);
 const vacancy=ownCount>=6&&vacancyAvailable?Math.min(10,4+Math.max(0,development)*2):0;
 const damageValue=base.damage*(avatar ? .95 : .65),score=damageValue+vacancy+Math.max(0,base.deathBenefit||0)+Math.max(0,vengeanceValue)-effectiveLoss*.7;
 if(score<=base.score)return base;
 return{...base,score,reason:score>0?(renewable?'useful-rune-sacrifice':vacancy?'useful-vacancy-sacrifice':'compensated-sacrifice'):'prefer-abstention',sacrifice:{renewable,replayDelay:'next-own-turn',recovery,effectiveLoss,linkedValue,vacancy,development,enemyThreat,enemyCount,defended}};
}
