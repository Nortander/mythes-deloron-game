import assert from 'node:assert/strict';
export async function verifyAfflictions(page){
 const open=async name=>{await page.bringToFront();await page.goto('http://127.0.0.1:4173/code/partie-test-1.html?scenario='+name,{waitUntil:'load'});await page.waitForFunction(()=>document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress,null,{polling:100});};
 await open('alpha-p6-afflictions');
 const mage=await page.evaluate(async()=>{const target=findBoardCard(player2,'H000005'),slot=qs(playerZoneSelector(player1,'servants')).querySelector('.slot');const paid=await playCard('DIV000020',slot,{selectedTargetIds:[target.dataset.instance],returnActionValidation:true});const initial={target:targetSummary(target),burn:!!burnState(target),disease:Number(target.dataset.batch06Disease)};await applyDamage(findBoardCard(player1,'DIV000020'),100);return{paid,initial,event:AlphaP6Runtime.events.find(e=>e.type==='corrupt-vengeance'),after:livingServantCardsForPlayer(player2).map(fc=>({id:fc.dataset.id,instance:fc.dataset.instance,burn:!!burnState(fc),disease:Number(fc.dataset.batch06Disease||0)}))};});
 assert.equal(mage.paid.success,true);assert.equal(mage.initial.burn,true);assert.equal(mage.initial.disease,1);assert.notEqual(mage.event.target.instance,mage.initial.target.instance);assert.equal(mage.event.success,true);
 await open('alpha-p6-afflictions');
 const ball=await page.evaluate(async()=>{const target=findBoardCard(player2,'H000001'),neighbor=findBoardCard(player2,'H000005'),far=findBoardCard(player2,'H000006');const paid=await playCard('S000068',null,{selectedTargetIds:[target.dataset.instance],returnActionValidation:true});return{paid,targetConnected:target.isConnected,neighborBurn:!!burnState(neighbor),farBurn:!!burnState(far),event:AlphaP6Runtime.events.find(e=>e.type==='fireball')};});
 assert.equal(ball.paid.success,true);assert.equal(ball.event.initialTargetDied,true);assert.equal(ball.targetConnected,false);assert.equal(ball.neighborBurn,true);assert.equal(ball.farBurn,false);assert(ball.event.amount>=4&&ball.event.amount<=6);
 await open('alpha-p6-afflictions');
 const refusal=await page.evaluate(async()=>{for(const fc of livingServantCardsForPlayer(player2))fc.dataset.insensible='1';const before={hand:[...player1.hand],actions:cardsPlayedThisTurn,souls:player1.resourceState.souls};const target=findBoardCard(player2,'H000005'),result=await playCard('S000068',null,{selectedTargetIds:[target.dataset.instance],returnActionValidation:true});return{before,result,after:{hand:[...player1.hand],actions:cardsPlayedThisTurn,souls:player1.resourceState.souls}};});
 assert.equal(refusal.result.success,false);assert.deepEqual(refusal.before,refusal.after);
 await open('alpha-p6-sun');
 const sun=await page.evaluate(async()=>{const result=await playCard('EN000013',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});const priest=findBoardCard(player1,'EN000013');return{result,generated:player1.hand.filter(id=>id==='S000068').length,sang:hasSangArdent(priest),burn:await applyEmbrasement(priest,{sourcePlayer:player2,sourceCardId:'S000062'})};});
 assert.equal(sun.result.success,true);assert.equal(sun.generated,2);assert.equal(sun.sang,true);assert.equal(sun.burn.success,false);assert.equal(sun.burn.reason,'sang-ardent');
 await open('alpha-p6-winds');
 const winds=await page.evaluate(async()=>{const before=[...player2.hand,...player2.drawPile].map(getRuntimeCardId).sort();const result=await playCard('EDB000016',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});return{result,before,after:[...player2.hand,...player2.drawPile].map(getRuntimeCardId).sort(),hand:player2.hand.length,pile:player2.drawPile.length};});
 assert.equal(winds.result.success,true);assert.deepEqual(winds.before,winds.after);assert.equal(winds.hand,3);assert.equal(winds.pile,2);
 return{mage,ball,refusal,sun,winds};
}
