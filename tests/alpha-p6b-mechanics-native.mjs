import assert from 'node:assert/strict';
export async function verifyP6BCosts(page){
 await page.reload({waitUntil:'load'});await page.waitForFunction(()=>document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress,null,{polling:100});
 const result=await page.evaluate(()=>{
  const checks=[];
  const probe=(name,{avatar='rohen',id='H000001',vector={},souls=0,cost=createCompatiblePoolCostDefinition(4,['aria','nourriture','soul']),disabled=false,modifiers=null}={})=>{
   const p=makeRuntimeCostTestPlayer(vector,souls);p.characterId=avatar;p.batch08AvatarPassivesDisabled=disabled;
   const mods=modifiers??getActiveCostModifiers({player:p,cardId:id,card:CARDS_DATA[id]}),before=JSON.stringify(p);
   const evaluated=evaluateCardAffordability({player:p,cardId:id,costDefinition:cost,modifiers:mods});
   checks.push({name,before,after:JSON.stringify(p),...evaluated});
  };
  for(const [avatar,id]of [['rohen','H000001'],['raith','EN000001']]){
   for(const resource of ['aria','nourriture','soul']){probe(avatar+'-'+resource+'-enough',{avatar,id,vector:resource==='soul'?{}:{[resource]:3},souls:resource==='soul'?3:0});probe(avatar+'-'+resource+'-short',{avatar,id,vector:resource==='soul'?{}:{[resource]:2},souls:resource==='soul'?2:0});}
   probe(avatar+'-mixed',{avatar,id,vector:{aria:1,nourriture:1},souls:1});
   probe(avatar+'-no-passive',{avatar,id,vector:{aria:3},disabled:true});
   probe(avatar+'-ineligible',{avatar,id:'R000001',vector:{aria:3}});
   probe(avatar+'-typed-min-short',{avatar,id,vector:{aria:3,fer:20},cost:createCostDefinition(6,COST_RESOURCE_ORDER,[{kind:'minimum',resource:'aria',amount:4}])});
   probe(avatar+'-typed-min-enough',{avatar,id,vector:{aria:4,fer:1},cost:createCostDefinition(6,COST_RESOURCE_ORDER,[{kind:'minimum',resource:'aria',amount:4}])});
   probe(avatar+'-and-or-short',{avatar,id,vector:{aria:3,fer:1},cost:createCostDefinition(6,['aria','nourriture','fer'],[{kind:'compatiblePool',resources:['aria','nourriture'],amount:4,requiredAmount:4}])});
   probe(avatar+'-and-or-enough',{avatar,id,vector:{aria:3,nourriture:1,fer:1},cost:createCostDefinition(6,['aria','nourriture','fer'],[{kind:'compatiblePool',resources:['aria','nourriture'],amount:4,requiredAmount:4}])});
   probe(avatar+'-zero',{avatar,id,vector:{},cost:createCompatiblePoolCostDefinition(1,['aria','soul'])});
   probe(avatar+'-floor',{avatar,id,vector:{},cost:createCompatiblePoolCostDefinition(0,['aria','soul'])});
  }
  probe('one-of',{vector:{aria:3},cost:createCostDefinition(4,['aria','nourriture'],[{kind:'oneOf',options:[{resource:'aria',amount:4},{resource:'nourriture',amount:4}]}])});
  probe('explicit-adjust-no-double',{vector:{aria:2},modifiers:[{id:'lower',operations:[{type:'adjustRequirement',amount:-2},{type:'adjustTotal',amount:-2}]}]});
  const real=Object.keys(CARDS_DATA).filter(id=>['hum','edn'].includes(CARDS_DATA[id].fac)&&CARDS_DATA[id].type==='Serviteur'&&getCanonicalCostDefinition(id)?.requirements.some(r=>r.kind==='compatiblePool')&&getCanonicalCostDefinition(id).total>=2).map(id=>{
    const cost=getCanonicalCostDefinition(id),p=makeRuntimeCostTestPlayer(Object.fromEntries(cost.allowedForTotal.filter(k=>k!=='soul').map(k=>[k,cost.total-1])),cost.allowedForTotal.includes('soul')?cost.total-1:0);p.characterId=CARDS_DATA[id].fac==='hum'?'rohen':'raith';const check=getCardAffordabilityResult(id,p);return{id,total:cost.total,effective:check.effectiveCost?.total,playable:check.playable};
  });
  return{checks,real};
 });
 for(const row of result.checks){assert.equal(row.before,row.after,row.name+' is pure');const blocked=/short|no-passive|ineligible/.test(row.name);assert.equal(row.playable,!blocked,row.name);if(row.playable&&row.name.endsWith('soul-enough'))assert.equal(row.soulsToConsume,3,row.name);}
 assert(result.real.length>=5);for(const row of result.real){assert.equal(row.effective,row.total-1,row.id);assert.equal(row.playable,true,row.id);}
 return result;
}
export async function verifyP6BCombatEnumeration(page){
 await page.goto('http://127.0.0.1:4173/code/partie-test-1.html?scenario=alpha-p6-ai-rohen',{waitUntil:'load'});await page.waitForFunction(()=>window.AlphaP6Novice&&document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress,null,{polling:100});
 const result=await page.evaluate(async()=>{
  const p=player1;await summonBatch03Servant(p,'H000018',{triggerInitiativeEffect:false});const fc=livingServantCardsForPlayer(p).at(-1);
  const snapshot=()=>JSON.stringify({html:document.querySelector('#gameBoard')?.outerHTML||document.body.innerHTML,p1:[p.hand,p.drawPile,p.resourceState],events:AlphaP6Runtime.events});
  let errors=0,randomCalls=0;const err=showErr,random=window.__mythesRandom;showErr=()=>errors++;window.__mythesRandom=()=>{randomCalls++;return random();};
  const cases=[];for(const [state,configure]of [['new',()=>{fc.dataset.new='1';}],['ready',()=>{delete fc.dataset.new;}],['exhausted',()=>{fc.dataset.exhausted='1';}],['frozen',()=>{delete fc.dataset.exhausted;fc.dataset.frozen='1';}],['cold',()=>{delete fc.dataset.frozen;fc.dataset.frozen_cdg='2';}],['ended',()=>{delete fc.dataset.frozen_cdg;gameOver=true;}]]){configure();const before=snapshot(),actions=AlphaP6Novice.adapter.enumerate().filter(a=>a.attacker===fc.dataset.instance);cases.push({state,before,after:snapshot(),actions});}
  gameOver=false;showErr=err;window.__mythesRandom=random;return{cases,errors,randomCalls};
 });
 for(const row of result.cases){assert.equal(row.before,row.after,row.state+' enumeration is pure');assert.equal(row.actions.length>0,row.state==='ready',row.state);}
 assert.equal(result.errors,0);assert.equal(result.randomCalls,0);return result;
}
export async function verifyP6BCraig(page){
 await page.goto('http://127.0.0.1:4173/code/partie-test-1.html?scenario=alpha-p6-dynamic',{waitUntil:'load'});await page.waitForFunction(()=>document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress,null,{polling:100});
 const result=await page.evaluate(async()=>{
  const p=player1;await summonBatch03Servant(p,'EN000015',{triggerInitiativeEffect:false});const fc=findBoardCard(p,'EN000015');const states=[];
  for(const atk of [3,4,5,6]){batch03UpdateStats(fc,{atk});states.push({atk:Number(fc.dataset.atk),acquired:fc.dataset.p6CraigPestilence==='1'});}
  batch03UpdateStats(fc,{atk:3});p.startingDeckCardIds=['H000001','EN000001','EDB000001'];await triggerInitiative('EN000015',p,{sourceInstanceId:fc.dataset.instance});states.push({atk:Number(fc.dataset.atk),acquired:fc.dataset.p6CraigPestilence==='1'});
  for(const atk of [5,2]){batch03UpdateStats(fc,{atk});states.push({atk:Number(fc.dataset.atk),acquired:fc.dataset.p6CraigPestilence==='1'});}
  return states;
 });
 assert.deepEqual(result.map(r=>r.acquired),[false,false,false,false,true,true,true]);assert.equal(result[4].atk,6);return result;
}

export async function verifyP6BShadowTarget(page){
 await page.goto('http://127.0.0.1:4173/code/partie-test-1.html?scenario=alpha-p6-shadow',{waitUntil:'load'});await page.waitForFunction(()=>document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress,null,{polling:100});
 const result=await page.evaluate(async()=>{await summonBatch03Servant(player1,'DIV000021',{triggerInitiativeEffect:false});const shadow=findBoardCard(player1,'DIV000021'),before=JSON.stringify([player1.hand,player1.resourceState,shadow.dataset.p6ShadowRing]),offered=legalTargetsForRequirement('S000069',player1).map(targetSummary),validation=evaluateTargetRequirement('S000069',{player:player1,selectedTargetIds:[shadow.dataset.instance]}),played=await playCard('S000069',null,{selectedTargetIds:[shadow.dataset.instance],returnActionValidation:true});return{before,after:JSON.stringify([player1.hand,player1.resourceState,shadow.dataset.p6ShadowRing]),offered,validation,played};});
 assert(!result.offered.some(t=>t.id==='DIV000021'));assert.equal(result.validation.allowed,false);assert.equal(result.played.success,false);assert.equal(result.before,result.after);return result;
}
