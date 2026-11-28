import assert from 'node:assert/strict';
export async function verifyPriestAndVengeance(page){
 const open=async name=>{await page.bringToFront();await page.goto('http://127.0.0.1:4173/code/partie-test-1.html?scenario='+name,{waitUntil:'load'});await page.waitForFunction(()=>document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress,null,{polling:100});};
 await open('alpha-p6-afflictions');
 const priest=await page.evaluate(async()=>{const paid=await playCard('MV000031',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});const source=findBoardCard(player1,'MV000031');await applyDamage(source,5);await endTurn();const attacker=findBoardCard(player2,'H000006');tryAttack(attacker);const legal=source.classList.contains('fc-valid-target');const combat=await resolveCombat(attacker,source);const infected=Number(attacker.dataset.batch06Disease||0),before=Number(source.dataset.pdv);await endTurn();const after=Number(source.dataset.pdv),heals=AlphaP6Runtime.events.filter(e=>e.type==='putrefaction-heal');return{paid,legal,combat,infected,before,after,heals};});
 assert.equal(priest.paid.success,true);assert.equal(priest.legal,true);assert.equal(priest.infected,1);assert.equal(priest.after,priest.before+1);assert.equal(priest.heals.length,1);assert.equal(priest.heals[0].actualDamage,1);
 await open('alpha-p6-winds');
 const before=await page.evaluate(async()=>{const paid=await playCard('EDB000016',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});const supplies=player2.supplies.length;window.p6VengeanceForTest=applyDamage(findBoardCard(player1,'EDB000016'),100);return{paid,supplies};});
 await page.waitForFunction(()=>document.querySelector('#supply-select-confirm'),null,{polling:100});
 await page.evaluate(()=>{document.querySelector('.sort-choice-overlay .sort-choice-item[data-idx="0"]').click();document.querySelector('#supply-select-confirm').click();});
 const after=await page.evaluate(async()=>{await window.p6VengeanceForTest;return{supplies:player2.supplies.length,graveyard:player2.graveyard.map(getRuntimeCardId),events:AlphaP6Runtime.events.filter(e=>e.type==='winds-vengeance')};});
 assert.equal(before.paid.success,true);assert.equal(after.supplies,before.supplies-1);assert.equal(after.events.length,1);assert.equal(after.events[0].success,true);assert(after.graveyard.includes('R000020'));return{priest,winds:{before,after}};
}
