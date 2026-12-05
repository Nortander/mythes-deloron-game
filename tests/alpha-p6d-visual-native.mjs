import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {openP6C} from './alpha-p6c-native.mjs';
export async function filmP6D(page,proof,name,scenario,start,{maximum=60000,interval=60}={}){
 await openP6C(page,scenario,1);await page.bringToFront();
 const dir=path.join(proof,name);fs.mkdirSync(dir,{recursive:true});
 await page.evaluate(()=>{window.p6dDone=false;window.p6dError=null;window.p6dSamples=[];window.p6dSampling=true;
 const sample=()=>{
  const crops=[...document.querySelectorAll('.p6-presentation-visual')].flatMap(h=>[...h.visualContent.querySelectorAll('img.fz-img')].filter(n=>n.getAttribute('src')?.includes('S000064')).map(n=>({where:'projection',position:getComputedStyle(n).objectPosition,rect:n.getBoundingClientRect().toJSON(),complete:n.complete}))).concat([...document.querySelectorAll('.hc .hc-art')].filter(n=>n.getAttribute('src')?.includes('S000064')).map(n=>({where:'hand',position:getComputedStyle(n).objectPosition,rect:n.getBoundingClientRect().toJSON(),complete:n.complete})));
  p6dSamples.push({time:performance.now(),crops,grid:[player1,player2].map(p=>({player:p.key,items:[...qs(playerZoneSelector(p,'servants')).children].map(n=>({id:n.dataset.id,instance:n.dataset.instance,class:n.className,opacity:getComputedStyle(n).opacity,visibility:getComputedStyle(n).visibility,rect:n.getBoundingClientRect().toJSON()}))})),pointer:[...document.querySelectorAll('[data-ai-pointer]')].map(n=>({rect:n.getBoundingClientRect().toJSON(),src:n.src,interactive:getComputedStyle(n).pointerEvents})),lights:[...document.querySelectorAll('[data-tear-light]')].map(n=>({opacity:getComputedStyle(n).opacity,rect:n.getBoundingClientRect().toJSON()})),phase:AlphaP6Presentation.trace.at(-1)?.phase});
  if(p6dSampling)requestAnimationFrame(sample);
 };requestAnimationFrame(sample);});
 const frames=[],began=Date.now();await page.screenshot({path:path.join(dir,'before.jpg'),type:'jpeg',quality:70});await page.evaluate(start);
 while(Date.now()-began<maximum){const row=await page.evaluate(()=>({time:performance.now(),done:p6dDone,error:p6dError,sample:p6dSamples.at(-1)}));const image=String(frames.length).padStart(4,'0')+'.jpg';await page.screenshot({path:path.join(dir,image),type:'jpeg',quality:70});frames.push({image,...row});if(row.error)throw Error(row.error);if(row.done)break;await page.waitForTimeout(interval);}
 const result=await page.evaluate(()=>{p6dSampling=false;return{done:p6dDone,samples:p6dSamples,trace:[...AlphaP6Presentation.trace],timeline:window.AlphaP6Novice?[...AlphaP6Novice.timeline]:[],normal:AlphaP6Presentation.scale,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,viewport:{width:innerWidth,height:innerHeight},hand:player1.hand,board:livingServantCardsForPlayer(player1).map(targetSummary),overlays:document.querySelectorAll('.p6-presentation-visual,[data-ai-pointer]').length};});
 fs.writeFileSync(path.join(dir,'FILM.json'),JSON.stringify({frames,result},null,2));assert(result.done,name+' completed');assert.equal(result.normal,1);assert.equal(result.overlays,0);return{frames:frames.length,...result};
}
export async function verifyP6DGrid(page,proof){
 const result=await filmP6D(page,proof,'CASES-APRES','winds',()=>{playCard('EDB000016',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true}).then(async()=>{await endTurn();await endTurn();const source=findBoardCard(player1,'EDB000016');tryAttack(source);if(attackingFC!==source||!attackTargetModel(source).avatar)throw Error('Real Priestess attack is not legal');await attackAvatar(source,player2);await AlphaP6Presentation.drain();p6dDone=true;}).catch(e=>{p6dError=String(e);p6dDone=true;});});
 for(const f of result.samples)for(const g of f.grid){assert.equal(g.items.length,6);assert(g.items.every(n=>n.visibility==='visible'&&Number(n.opacity)>0),'no invisible dead card holding a vacant cell');}
 assert(result.trace.some(e=>e.event==='winds-supply'));return{frames:result.frames,samples:result.samples.length,paintedCells:12};
}
export async function verifyP6DCrop(page,proof,branch){
 const r=await filmP6D(page,proof,'CADRAGE-'+branch,'zerbite-'+branch,()=>{playCard('H000037',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true}).then(()=>p6dDone=true).catch(e=>{p6dError=String(e);p6dDone=true;});});
 const images=r.samples.flatMap(f=>f.crops);assert(images.some(n=>n.where==='projection'));assert(images.some(n=>n.where==='hand'));assert(images.every(n=>n.position==='50% 35%'),'first and every transient artwork paint keeps accepted crop');assert(r.samples.some(f=>f.lights.some(n=>Number(n.opacity)>.8)));assert.equal(r.trace.filter(e=>e.phase==='group-visible').length,1);assert.equal(r.trace.filter(e=>e.phase==='start'&&e.event==='tears-in-deck').length,1);
 return{branch,frames:r.frames,samples:r.samples.length,artworkSamples:images.length};
}
export async function verifyP6DSelectors(page,proof){
 const results=[];
 for(const height of [947,900])for(const spell of ['S000005','S000068','S000070','S000069','S000071']){
  await page.setViewportSize({width:1920,height});await openP6C(page,spell==='S000070'?'shan':spell==='S000069'?'shadow':spell==='S000005'?'afflictions&case=assassinat':'afflictions',.02);
  await page.evaluate(id=>{if(!player1.hand.includes(id))addCardToHand(player1,id);window.p6dChoice=playCard(id,null,{returnActionValidation:true});},spell);
  const items=page.locator('.sort-choice-panel .sort-choice-item:has(.native-choice)');await items.first().waitFor();
  const states=[];
  for(const which of [0,(await items.count())-1]){
   const item=items.nth(which);await item.scrollIntoViewIfNeeded();
   for(const state of ['normal','hover','selected','keyboard']){
    if(state==='normal')await page.mouse.move(10,10);
    if(state==='hover')await item.hover();
    if(state==='selected')await item.click();
    if(state==='keyboard'){await item.focus();await page.keyboard.press(' ');}
    await page.waitForTimeout(230);
    const m=await item.evaluate(n=>{const c=n.querySelector('.native-choice'),r=c.getBoundingClientRect();const ancestors=[];let parent=n.parentElement;while(parent){const s=getComputedStyle(parent);if(s.overflowX!=='visible'||s.overflowY!=='visible')ancestors.push({class:parent.className,rect:parent.getBoundingClientRect().toJSON()});parent=parent.parentElement;}return{rect:r.toJSON(),ancestors,ids:c.querySelectorAll('[data-id],[data-player],[id]').length,textScrollable:c.querySelector('.hc-desc-z')?.scrollHeight>c.querySelector('.hc-desc-z')?.clientHeight,viewport:{width:innerWidth,height:innerHeight}};});
    for(const a of m.ancestors){assert(m.rect.top-2>=a.rect.top&&m.rect.bottom+2<=a.rect.bottom&&m.rect.left-2>=a.rect.left&&m.rect.right+2<=a.rect.right,'full selected outline lies inside '+a.class);}
    assert.equal(m.ids,0);states.push({which,state,...m});
   }
  }
  await page.screenshot({path:path.join(proof,'SELECTEUR-'+spell+'-'+height+'.png')});
  const cancel=page.locator('.sort-choice-cancel-button');if(await cancel.count())await cancel.click();else {const confirm=page.locator('[data-testid="board-target-confirm"],.sort-choice-confirm-button');if(await confirm.count()&&await confirm.first().isEnabled())await confirm.first().click();}
  if(spell==='S000005')assert(states.some(s=>s.textScrollable),'long native ability stays scrollable');
  results.push({spell,height,states});
 }
 await page.setViewportSize({width:1920,height:947});fs.writeFileSync(path.join(proof,'SELECTEURS-P6D.json'),JSON.stringify(results,null,2));return results.map(r=>({spell:r.spell,height:r.height,states:r.states.length}));
}
