// P6 uses the match's damage, immunity, destruction and healing resolvers.
(() => {
  'use strict';
  const runtime=window.AlphaP6Runtime,ready=runtime.ready;
  const emit=(type,detail)=>runtime.events.push({type,...detail,turn:turnSequence});
  const own=p=>livingServantCardsForPlayer(playerState(p)),enemy=p=>own(opponentOf(p));
  const can=(p,id,target,kind='damage')=>target?.isConnected&&canAffectTarget({sourcePlayer:p,sourceCardId:id,targetFC:target,effectKind:kind,isAbility:true});
  const originalEnd=applyBatch03EndTurnAbilities;
  applyBatch03EndTurnAbilities=async function(player){
    const result=await originalEnd(player),p=playerState(player);
    for(const source of own(p).filter(fc=>['DIV000018','EDB000015'].includes(fc.dataset.id))){
      if(!canResolveServantAbility(source,{triggerType:'end-turn'})||source.dataset.p6EndTurn===String(turnSequence))continue;
      source.dataset.p6EndTurn=String(turnSequence);const id=source.dataset.id;pulseBatch03Ability(source,'end-turn',{move:true});
      if(id==='DIV000018'){
        let damage=0;for(const target of enemy(p).filter(isBatch03UndeadServant)){if(!can(p,id,target))continue;await tryApplyAbilityDamage({sourcePlayer:p,sourceCardId:id,sourceFC:source,targetFC:target,amount:1,onDamageRendered:(_fc,actual)=>{damage+=actual.amount;}});}
        const healing=source.isConnected&&!source.dataset.dead?applyHeal(source,damage):null;emit('shal-end-turn',{source:targetSummary(source),actualDamage:damage,healing});
      }else{
        const outcomes=[];for(const target of [...enemy(p)]){if(!can(p,id,target,'destroy'))continue;
          if(Number(target.dataset.pdv)<=5){const rescued=await tryBatch05RescueDestruction(target,{sourceCardId:id,sourceFC:source});if(!rescued){target.dataset.dead='1';target._killer=source;await sendToCemetery(target);}outcomes.push({id:target.dataset.id,destroyed:!rescued});}
          else outcomes.push({id:target.dataset.id,died:await tryApplyAbilityDamage({sourcePlayer:p,sourceCardId:id,sourceFC:source,targetFC:target,amount:1})});
        }emit('dryad-end-turn',{source:targetSummary(source),outcomes});
      }
    }return result;
  };
  // Current graveyard, including decreases; no historical maximum is retained.
  function updateBloodAltar(p,instance){if(instance?.cardId!=='R000031')return;const count=(p.graveyard||[]).filter(entry=>CARDS_DATA[getRuntimeCardId(entry)]?.type==='Serviteur').length;instance.currentProduction={nourriture:1,lenya:Math.min(5,1+Math.floor(count/5))};instance.productionState.currentVector={...instance.currentProduction};}
  const originalProduction=batch14CEffectiveSupplyProduction;
  batch14CEffectiveSupplyProduction=function(player,instance){const p=playerState(player);if(p)updateBloodAltar(p,instance);return originalProduction(player,instance);};
  const originalCemetery=refreshCemeteryVisual;
  refreshCemeteryVisual=function(player,...args){const result=originalCemetery(player,...args),p=playerState(player);if(p?.supplies?.some(i=>i.cardId==='R000031')){recomputeClassicalResources(p);for(const i of p.supplies.filter(i=>i.cardId==='R000031'))projectSupplyInstanceToDom(p,i);updateTestResourcePanel();}return result;};
  const send=sendToCemetery;sendToCemetery=async function(...args){const result=await send(...args);for(const p of [player1,player2].filter(Boolean))if(p.supplies?.some(i=>i.cardId==='R000031'))refreshCemeteryVisual(p);return result;};
  for(const id of ['DIV000018','EDB000015','R000031'])ready.add(id);
  const fixture={classical:{aria:30,bois:30,fer:30,lenya:30,nourriture:30,pierre:30,selene:30},souls:0};
  function scenario(key,label,hand,starting,servants,enemyServants){SCENARIOS[key]={label,participants:['p6Player','p6Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:{hand,drawPile:[],startingDeckCardIds:starting,resources:fixture,servants,avatarHp:25,initialSupplyCardId:'R000020',initialSupplyMultiplier:15},player2:{hand:[],drawPile:[],resources:{},servants:enemyServants,avatarHp:25}}};}
  scenario('alpha-p6-shal','P6 D — Shal : dégâts réellement infligés puis soin',['DIV000018'],['DIV000018','H000001'],[],[{id:'MV000001',pdv:1,pdvMax:3,prepared:true},{id:'MV000002',pdv:4,pdvMax:4,prepared:true},{id:'H000001',pdv:4,pdvMax:4,prepared:true}]);
  scenario('alpha-p6-dryad','P6 D — Dryade : seuil 5 et Insensible',['EDB000015'],Array(15).fill('EDB000001'),[],[{id:'H000001',pdv:5,pdvMax:5,prepared:true},{id:'H000005',pdv:6,pdvMax:6,prepared:true},{id:'DIV000006',pdv:5,pdvMax:5,prepared:true}]);
  scenario('alpha-p6-altar','P6 B — Autel : cimetière courant et plafond',['R000031'],Array(10).fill('ORC000001'),[],[]);
  const setup=applyScenarioTestSetup;applyScenarioTestSetup=function(...args){const result=setup(...args);if(selectedScenarioId()==='alpha-p6-altar'){player1.graveyard.push(...Array(10).fill('ORC000001'));refreshCemeteryVisual(player1);}return result;};
})();
