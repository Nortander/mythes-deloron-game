import assert from 'node:assert/strict';
async function open(page,s){await page.goto('http://127.0.0.1:4173/code/partie-test-1.html?scenario='+s,{waitUntil:'load'});await page.waitForFunction(()=>window.AlphaP6Presentation&&document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress,null,{polling:100});await page.evaluate(()=>AlphaP6Presentation.setTestScale(.01));}
export async function verifyP6BFinalBoundaries(page){
 const rows={};await open(page,'alpha-p6-ai-rohen');await page.waitForFunction(()=>window.AlphaP6Novice);
 rows.payments=await page.evaluate(()=>{
  const result=[];
  for(const [fac,avatar]of [['hum','rohen'],['edn','raith']]){
   const ids=Object.keys(CARDS_DATA).filter(id=>CARDS_DATA[id].fac===fac&&CARDS_DATA[id].type==='Serviteur'&&getCanonicalCostDefinition(id)?.total>1);
   const id=ids.find(id=>getCanonicalCostDefinition(id).allowedForTotal.includes('soul')&&getCanonicalCostDefinition(id).requirements.some(r=>r.kind==='compatiblePool'));
   if(!id)throw Error('Missing real alternative/Echo cost for '+avatar);
   const cost=getCanonicalCostDefinition(id),total=cost.total-1;
   const player=makeRuntimeCostTestPlayer({},total);player.characterId=avatar;
   const available=getCardAffordabilityResult(id,player),before=structuredClone(player.resourceState);
   const committed=applyPaymentPlan(player,available.paymentPlan,{cardId:id}),after=structuredClone(player.resourceState);
   const vector=Object.fromEntries(cost.allowedForTotal.filter(k=>k!=='soul').map(k=>[k,total]));
   const ordinary=makeRuntimeCostTestPlayer(vector,0);ordinary.characterId=avatar;
   const check=getCardAffordabilityResult(id,ordinary),ordinaryBefore=structuredClone(ordinary.resourceState.classical),paid=applyPaymentPlan(ordinary,check.paymentPlan,{cardId:id});
   result.push({avatar,id,total,available,committed,before,after,ordinary:{check,paid,before:ordinaryBefore,after:structuredClone(ordinary.resourceState.classical)}});
  }return result;
 });
 for(const r of rows.payments){assert(r.available.playable,r.avatar);assert(r.committed.success,r.avatar);assert.equal(r.committed.soulsConsumed,r.total);assert.equal(r.after.souls,0);assert(r.ordinary.paid.success);assert.deepEqual(r.ordinary.before,r.ordinary.after);}
 rows.combat=await page.evaluate(async()=>{
  const keys=Object.keys(CARDS_DATA),ownId=keys.find(id=>CARDS_DATA[id].fac==='hum'&&CARDS_DATA[id].type==='Serviteur'&&!(CARDS_DATA[id].kws||[]).includes('Vigilance'));
  const rempartId=keys.find(id=>CARDS_DATA[id].type==='Serviteur'&&(CARDS_DATA[id].kws||[]).includes('Rempart'));
  const camouflageId=keys.find(id=>CARDS_DATA[id].type==='Serviteur'&&(CARDS_DATA[id].kws||[]).includes('Camouflage'));
  await summonBatch03Servant(player1,ownId,{triggerInitiativeEffect:false,ready:true});
  await summonBatch03Servant(player2,rempartId,{triggerInitiativeEffect:false,ready:true});
  await summonBatch03Servant(player2,camouflageId,{triggerInitiativeEffect:false,ready:true});
  const plainId=keys.find(id=>CARDS_DATA[id].type==='Serviteur'&&!(CARDS_DATA[id].kws||[]).some(k=>['Rempart','Camouflage'].includes(k)));await summonBatch03Servant(player2,plainId,{triggerInitiativeEffect:false,ready:true});
  const attacker=livingServantCardsForPlayer(player1)[0],wall=livingServantCardsForPlayer(player2)[0],camo=livingServantCardsForPlayer(player2)[1];
  delete attacker.dataset.new;delete attacker.dataset.exhausted;
  const scan=()=>{const before=JSON.stringify([player1.resourceState,player1.hand,player2.hand,AlphaP6Runtime.events,document.querySelector('#errMsg')?.innerHTML]);const model=attackTargetModel(attacker),actions=AlphaP6Novice.adapter.enumerate().filter(a=>a.attacker===attacker.dataset.instance);return{before,after:JSON.stringify([player1.resourceState,player1.hand,player2.hand,AlphaP6Runtime.events,document.querySelector('#errMsg')?.innerHTML]),targets:model.servants.map(n=>n.dataset.instance),avatar:model.avatar,actions};};
  const guarded=scan();wall.dataset.frozen='1';const frozenWall=scan();delete wall.dataset.frozen;wall.dataset.batch04Hypnotized='1';
  const hypnosis=applyBatch04Hypnosis(attacker,{sourcePlayer:player2,sourceCardId:'DIV000019',untilDamage:true}),hypnotized=scan();
  return{ownId,rempartId,camouflageId,wall:wall.dataset.instance,camo:camo.dataset.instance,guarded,frozenWall,hypnosis,hypnotized};
 });
 assert(rows.combat.guarded.targets.length>0);assert(rows.combat.guarded.targets.every(id=>id===rows.combat.wall));assert(!rows.combat.guarded.avatar);assert(!rows.combat.frozenWall.targets.includes(rows.combat.camo));assert(rows.combat.frozenWall.targets.length>=2);assert(rows.combat.hypnosis.success);assert.equal(rows.combat.hypnotized.actions.length,0);
 for(const key of ['guarded','frozenWall','hypnotized'])assert.equal(rows.combat[key].before,rows.combat[key].after);
 await open(page,'alpha-p6-treachery');
 rows.edge=await page.evaluate(async()=>{const target=livingServantCardsForPlayer(player2)[0],neighbors=batch03AdjacentServants(target),before=neighbors.map(n=>Number(n.dataset.pdv)),amount=Number(target.dataset.atk)+3,result=await playCard('S000071',null,{selectedTargetIds:[target.dataset.instance],returnActionValidation:true});return{result,amount,before,after:neighbors.map(n=>Number(n.dataset.pdv)),trace:AlphaP6Presentation.trace};});
 assert(rows.edge.result.success);assert.equal(rows.edge.before.length,1);assert.equal(rows.edge.before[0]-rows.edge.after[0],rows.edge.amount);assert.equal(rows.edge.trace.filter(e=>e.phase==='start'&&e.label==='flight').length,1);
 await open(page,'alpha-p6-dynamic&case=burn-first');
 rows.burn=await page.evaluate(async()=>{await endTurn();await AlphaP6Presentation.drain();await endTurn();await AlphaP6Presentation.drain();return{events:AlphaP6Runtime.events.filter(e=>e.type==='stranger-start'),states:livingServantCardsForPlayer(player2).map(n=>({id:n.dataset.id,burn:!!burnState(n)}))};});
 assert.equal(rows.burn.events[0]?.kind,'burn');assert(rows.burn.events[0].applied);assert(rows.burn.states.some(s=>s.burn));return rows;
}
