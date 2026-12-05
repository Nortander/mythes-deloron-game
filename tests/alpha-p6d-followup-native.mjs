import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {filmP6D} from './alpha-p6d-visual-native.mjs';import {openP6C} from './alpha-p6c-native.mjs';
export async function verifyP6DLaterTear(page,proof){
 const result=await filmP6D(page,proof,'LARME-PIOCHE-ULTERIEURE','zerbite-choc',()=>{
  (async()=>{await playCard('H000037',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});
   const start=AlphaP6Presentation.trace.filter(e=>e.phase==='light-start').length;
   while(player1.drawPile.length&&AlphaP6Presentation.trace.filter(e=>e.phase==='light-start').length===start)await AlphaP6Presentation.draw(player1,'p6d-later-native-draw','sort');
   window.p6dLaterLights=AlphaP6Presentation.trace.filter(e=>e.phase==='light-start').length-start;p6dDone=true;
  })().catch(e=>{p6dError=String(e);p6dDone=true;});
 },{maximum:70000});
 assert(result.samples.flatMap(f=>f.crops).every(n=>n.position==='50% 35%'));const later=await page.evaluate(()=>p6dLaterLights);assert(later>=1);
 const reset=await page.evaluate(async()=>{applySelectedScenario();setupInitialHands();await AlphaP6Presentation.drain();return{epoch:AlphaP6Presentation.epoch,pointers:document.querySelectorAll('[data-ai-pointer]').length,overlays:document.querySelectorAll('.p6-presentation-visual,[data-tear-light],[data-tear-group-halo]').length,hand:player1.hand,crops:[...document.querySelectorAll('.hc-art')].map(n=>({id:n.dataset.artworkCardId,position:getComputedStyle(n).objectPosition}))};});
 assert.equal(reset.overlays,0);assert.equal(reset.pointers,0);assert(reset.crops.filter(n=>n.id!=='S000064').every(n=>n.position!=='50% 35%'));
 fs.writeFileSync(path.join(proof,'LARME-ULTERIEURE-RESET.json'),JSON.stringify({frames:result.frames,samples:result.samples.length,later,reset},null,2));return{frames:result.frames,samples:result.samples.length,later,reset};
}
export async function verifyP6DAssassinatScroll(page,proof){
 const rows=[];
 for(const height of [947,900]){
  await page.setViewportSize({width:1920,height});await openP6C(page,'afflictions&case=assassinat',1);await page.bringToFront();
  await page.evaluate(()=>{window.p6dAssassinat=playCard('S000005',null,{returnActionValidation:true});});
  const items=page.locator('.sort-choice-panel .sort-choice-item:has(.native-choice)');await items.first().waitFor();
  await items.first().hover();await items.first().click();await page.waitForTimeout(230);
  await page.screenshot({path:path.join(proof,'ASSASSINAT-HAUT-'+height+'.png')});
  const desc=items.first().locator('.hc-desc-z');await desc.hover();await page.mouse.wheel(0,150);await page.waitForTimeout(100);
  const scroll=await desc.evaluate(n=>({top:n.scrollTop,full:n.scrollHeight,visible:n.clientHeight,text:n.textContent.length}));assert(scroll.top>0);assert(scroll.text>200);
  await items.last().scrollIntoViewIfNeeded();await items.last().hover();await items.last().click();await page.waitForTimeout(230);
  const state=await page.evaluate(()=>{const panel=document.querySelector('.sort-choice-panel');return{buttons:[...panel.querySelectorAll('button')].map(n=>({text:n.textContent,rect:n.getBoundingClientRect().toJSON()})),cancel:panel.querySelectorAll('.sort-choice-cancel-button').length,choices:panel.querySelectorAll('.native-choice').length,selected:panel.querySelectorAll('.is-selected').length,viewport:{width:innerWidth,height:innerHeight}};});
  assert.equal(state.cancel,0);assert.equal(state.selected,1);assert.equal(state.choices,6);assert(state.buttons.every(n=>n.rect.top>=0&&n.rect.bottom<=height));
  await page.screenshot({path:path.join(proof,'ASSASSINAT-BAS-'+height+'.png')});rows.push({height,scroll,state});
 }
 await page.setViewportSize({width:1920,height:947});fs.writeFileSync(path.join(proof,'ASSASSINAT-DEFILEMENT-COMMANDES.json'),JSON.stringify(rows,null,2));return rows;
}

export async function verifyP6DDepartureCell(page,proof){
 await openP6C(page,'shadow',1);await page.bringToFront();
 const before=await page.evaluate(()=>{window.p6dDepartureNode=findBoardCard(player1,'H000001');window.p6dDepartureImage=p6dDepartureNode.querySelector('.fi');const row=p6dDepartureNode.parentElement,slot=row.querySelector('.slot'),s=getComputedStyle(slot);return{instance:p6dDepartureNode.dataset.instance,sourceRect:p6dDepartureNode.getBoundingClientRect().toJSON(),rect:slot.getBoundingClientRect().toJSON(),cells:row.children.length,instances:document.querySelectorAll('.fc[data-instance]').length,border:s.border,background:s.backgroundColor};});
 await page.evaluate(()=>playDestroyAnimationBeforeCemetery(p6dDepartureNode));await page.waitForTimeout(220);
 const after=await page.evaluate(()=>{const n=p6dDepartureNode,row=n.parentElement,pseudo=getComputedStyle(n,'::before');return{instance:n.dataset.instance,cells:row.children.length,instances:document.querySelectorAll('.fc[data-instance]').length,sameImage:n.querySelector('.fi')===p6dDepartureImage,nestedInstances:n.querySelectorAll('[data-instance]').length,opacity:getComputedStyle(n).opacity,faceOpacity:getComputedStyle(n.querySelector('.fc-departure-face')).opacity,rect:n.getBoundingClientRect().toJSON(),border:pseudo.border,background:pseudo.backgroundColor,pointer:getComputedStyle(n).pointerEvents};});
 assert.equal(after.instance,before.instance);assert(Math.abs(after.rect.x-before.sourceRect.x)<1&&Math.abs(after.rect.y-before.sourceRect.y)<1);assert.equal(after.cells,6);assert.equal(after.instances,before.instances);assert(after.sameImage);assert.equal(after.nestedInstances,0);assert.equal(after.opacity,'1');assert.equal(after.faceOpacity,'0');assert.equal(after.border,before.border);assert.equal(after.background,before.background);assert.equal(after.pointer,'none');assert(Math.abs(after.rect.width-before.rect.width)<1&&Math.abs(after.rect.height-before.rect.height)<1);
 await page.screenshot({path:path.join(proof,'CADRE-APRES-DISPARITION.png')});fs.writeFileSync(path.join(proof,'CADRE-DEPART-NATIF.json'),JSON.stringify({context:'Témoin isolé du helper natif de destruction ; aucun déclenchement de Vengeance simulé',before,after},null,2));return{before,after};
}
