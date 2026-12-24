// Canonical eligibility includes full-health allies. Randomness is not a healing priority.
export function druidRecipients(allies,{owner,instance}){return allies.filter(a=>a.owner===owner&&a.instance!==instance&&a.faction!=='mvs'&&a.alive);}
export function installDruidDamageTrigger(){
 let sequence=0;const record=(type,detail)=>window.AlphaP8B?.record(type,detail);
 window.AlphaP8FDruid={
  capture(source,amount){if(!(amount>0)||source?.dataset.id!=='EDB000001'||source.dataset.dead||!source.isConnected||!canResolveServantAbility(source,{triggerType:'passive'}))return null;const t={id:++sequence,source,instance:source.dataset.instance,owner:source.dataset.player,amount};record('druid-damage-trigger',{trigger:t.id,owner:t.owner,source:t.instance,damage:amount});return t;},
  async resolve(t){if(!t||gameOver)return;const allies=livingServantCardsForPlayer(playerState(t.owner)),eligible=druidRecipients(allies.map(n=>({node:n,owner:n.dataset.player,instance:n.dataset.instance,faction:CARDS_DATA[n.dataset.id]?.fac,alive:!n.dataset.dead})),t),chosen=eligible.length?eligible[Math.floor(gameRandom()*eligible.length)].node:null;if(!chosen){record('druid-heal-no-recipient',{trigger:t.id,owner:t.owner});return;}
   if(t.source.isConnected)await waitBatch05BeforeEffect(t.source,'druid-heal',{target:targetSummary(chosen)},260);
   if(!chosen.isConnected||chosen.dataset.dead||gameOver){record('druid-heal-recipient-left',{trigger:t.id});return;}
   const before=Number(chosen.dataset.pdv),result=applyHeal(chosen,1,{p8Source:t.source});
   record('druid-heal-resolved',{trigger:t.id,owner:t.owner,source:t.instance,sourceStillPresent:t.source.isConnected&&!t.source.dataset.dead,target:chosen.dataset.instance,before,after:Number(chosen.dataset.pdv),max:Number(chosen.dataset.pdvMax),result});
  }
 };
}