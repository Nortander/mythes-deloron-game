import assert from 'node:assert/strict';
// Native-browser acceptance functions. The caller supplies an isolated Firefox page.
export async function verifyHutScenario(page){
  await page.goto('http://127.0.0.1:4173/code/partie-test-1.html?scenario=alpha-p6-hutte',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress);
  const before=await page.evaluate(()=>({resources:{...player1.resourceState.classical},actions:cardsPlayedThisTurn}));assert.equal(before.resources.lenya,0);
  await page.locator('.hc[data-id="R000029"]').hover();
  await page.evaluate(()=>{const card=document.querySelector('.hc[data-id="R000029"]'),slot=qs(playerZoneSelector(player1,'appro')).querySelector('.slot-appro'),dt=new DataTransfer();for(const[n,t]of [[card,'dragstart'],[slot,'dragover'],[slot,'drop'],[card,'dragend']])n.dispatchEvent(new DragEvent(t,{bubbles:true,cancelable:true,dataTransfer:dt}));});
  await page.waitForFunction(()=>player1.supplies.some(s=>s.cardId==='R000029')&&AlphaP6Runtime.events.some(e=>e.id==='R000029'));
  const after=await page.evaluate(()=>({resources:{...player1.resourceState.classical},actions:cardsPlayedThisTurn,productions:player1.supplies.map(s=>({...s.currentProduction})),snapshot:getHuvuTestResourcePanelSnapshot()}));
  assert.equal(after.resources.lenya,2);assert.equal(after.actions,before.actions+1);assert.equal(after.productions.length,1);assert.equal(after.productions[0].lenya,2);
  await page.mouse.move(450,100);return{before,after};
}
