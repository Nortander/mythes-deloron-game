import assert from 'node:assert/strict';
export async function verifyP6BSelectors(page,shot){
 const results=[];
 for(const height of [947,900])for(const[scenario,id]of [['afflictions','S000068'],['shan','S000070'],['shadow','S000069'],['treachery','S000071']]){
  await page.setViewportSize({width:1920,height});await page.goto('http://127.0.0.1:4173/code/partie-test-1.html?scenario=alpha-p6-'+scenario,{waitUntil:'load'});await page.waitForFunction(()=>document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress,null,{polling:100});
  const snapshot=()=>page.evaluate(()=>JSON.stringify([player1.hand,player1.resourceState,player1.drawPile,player1.graveyard,player2.hand,player2.resourceState,player2.drawPile,player2.graveyard,livingServantCardsForPlayer(player1).map(targetSummary),livingServantCardsForPlayer(player2).map(targetSummary)]));
  const before=await snapshot();
  const begin=()=>page.evaluate(id=>{window.__p6bSelection=playCard(id,null,{returnActionValidation:true});},id);
  await begin();await page.locator('.p6-spell-choice-panel').waitFor();
  const metrics=await page.locator('.p6-spell-choice-panel').evaluate(panel=>{
   const rect=n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom};},cancel=panel.querySelector('.sort-choice-cancel-button'),confirm=panel.querySelector('.sort-choice-confirm');
   return{cancel:rect(cancel),confirm:rect(confirm),cancelColor:getComputedStyle(cancel).backgroundImage,confirmColor:getComputedStyle(confirm).backgroundImage,heights:[...panel.querySelectorAll('.selection-card')].map(n=>n.getBoundingClientRect().height),prompt:panel.querySelector('[data-testid="board-target-prompt"]').textContent};
  });
  assert(Math.abs(metrics.cancel.y-metrics.confirm.y)<1);assert(metrics.cancel.x<metrics.confirm.x);assert.notEqual(metrics.cancelColor,metrics.confirmColor);assert(metrics.cancel.bottom<height);assert.equal(new Set(metrics.heights).size,1);if(id==='S000068')assert.equal(metrics.prompt,'Quel serviteur viser avec la boule de feu ?');
  if(shot)await shot(page,'selector-'+id+'-'+height);
  if(height===900)await page.keyboard.press('Escape');else await page.locator('.p6-spell-choice-panel .sort-choice-cancel-button').click();const cancelled=await page.evaluate(()=>window.__p6bSelection);assert.equal(cancelled.success,false);assert.equal(cancelled.reason,'cancelled');assert.equal(await snapshot(),before,id+' cancel has no effect');
  await begin();await page.locator('.p6-spell-choice-panel').waitFor();if(height===900){await page.locator('.p6-spell-choice-panel [data-testid="board-target-choice"]').first().focus();await page.keyboard.press('Enter');await page.locator('.p6-spell-choice-panel .sort-choice-confirm').focus();await page.keyboard.press('Enter');}else{await page.locator('.p6-spell-choice-panel [data-testid="board-target-choice"]').first().click();await page.locator('.p6-spell-choice-panel .sort-choice-confirm').click();}
  const confirmed=await page.evaluate(()=>window.__p6bSelection);assert.equal(confirmed.success,true,id);assert.equal(await page.locator('.p6-spell-choice-panel').count(),0);
  const indicator=await page.evaluate(()=>{const n=[...livingServantCardsForPlayer(player1),...livingServantCardsForPlayer(player2)][0];n.classList.add('fc-exhausted');return getComputedStyle(n,'::after').content;});assert(!indicator.includes('â'));assert(!indicator.includes('23F8'),'CSS escape must become a glyph');
  results.push({id,height,metrics,cancelled,confirmed,indicator});
 }
 await page.setViewportSize({width:1920,height:947});return results;
}
