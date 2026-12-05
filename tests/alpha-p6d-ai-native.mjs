import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {openP6C} from './alpha-p6c-native.mjs';import {filmP6D} from './alpha-p6d-visual-native.mjs';
export async function verifyP6DPolicy(page,proof){
 const rows=[];
 for(const name of ['abstention','sacrifice','favorable','lethal']){
  const result=await filmP6D(page,proof,'IA-'+name,'ai-rohen&case='+name,()=>{AlphaP6Novice.cadence.setTestControls({random:()=>0});window.p6dBefore={hand:player1.hand,board:livingServantCardsForPlayer(player1).map(targetSummary)};AlphaP6Novice.ai.runTurn().then(r=>{window.p6dAiResult=r;p6dDone=true;}).catch(e=>{p6dError=String(e);p6dDone=true;});},{maximum:90000});
  const state=await page.evaluate(()=>({journal:AlphaP6Novice.ai.journal,reason:p6dAiResult?.reason,board:livingServantCardsForPlayer(player1).map(targetSummary),enemy:livingServantCardsForPlayer(player2).map(targetSummary),supplies:supplyDiscardEntries(player2).map(n=>n.instance.cardId),gameOver,pointer:document.querySelectorAll('[data-ai-pointer]').length}));
  const chosen=state.journal.filter(e=>e.action).map(e=>e.action);
  if(name==='abstention'){assert.equal(chosen[0].type,'end-turn');assert.equal(state.board.length,1);assert.equal(state.enemy[0].pdv,20);}
  if(name==='sacrifice'){assert.equal(chosen[0].type,'attack');assert.equal(chosen[0].reason,'compensated-sacrifice');assert.equal(state.board.length,0);assert.equal(state.supplies.length,0);}
  if(name==='favorable'){assert.equal(chosen[0].type,'attack');assert.equal(state.enemy.length,0);}
  if(name==='lethal'){assert.equal(chosen[0].reason,'immediate-win');assert.equal(state.gameOver,true);}
  assert.equal(state.pointer,0);
  rows.push({name,frames:result.frames,state});fs.writeFileSync(path.join(proof,'POLITIQUE-P6D.json'),JSON.stringify(rows,null,2));
 }
 return rows.map(r=>({name:r.name,frames:r.frames,chosen:r.state.journal.find(e=>e.action)?.action}));
}
export async function verifyP6DGabar(page,proof){
 await openP6C(page,'ai-rohen&case=gabar',1);await page.bringToFront();
 const first=await page.evaluate(async()=>{AlphaP6Novice.cadence.setTestControls({random:()=>0});return AlphaP6Novice.ai.runTurn();});assert(first.journal.some(e=>e.action?.id==='H000032'&&e.result?.success));
 const rows=[];
 for(const nextId of ['H000033','H000034','H000035','H000036']){
  await page.evaluate(()=>endTurn());await page.waitForFunction(()=>!turnTransitionInProgress&&AlphaP6Turns.snapshot(player1).ready);
  const before=await page.evaluate(id=>({hand:player1.hand,actions:AlphaP6Novice.adapter.enumerate().filter(a=>a.id===id),resources:structuredClone(player1.resourceState),occurrences:[...player1.batch03HandOccurrences],board:livingServantCardsForPlayer(player1).map(targetSummary)}),nextId);
  assert(before.hand.includes(nextId));assert.equal(before.actions.length,1);assert(!before.board.some(n=>n.id===String('H'+String(Number(nextId.slice(1))-1).padStart(6,'0'))));
  const result=await page.evaluate(async()=>AlphaP6Novice.ai.runTurn());
  const after=await page.evaluate(()=>({hand:player1.hand,board:livingServantCardsForPlayer(player1).map(targetSummary),resources:structuredClone(player1.resourceState),graveyard:player1.graveyard,events:window.__collectionBatch02Events||[]}));
  assert(result.journal.some(e=>e.action?.id===nextId&&e.result?.success));assert(after.board.some(n=>n.id===nextId));assert(!after.hand.includes(nextId));assert.equal(after.resources.souls,before.resources.souls);rows.push({nextId,before,after,reason:result.reason});
  await page.screenshot({path:path.join(proof,'GABAR-'+nextId+'.png')});
 }
 // In-place non-mutating inspection, missing hand occurrence and stale action.
 await openP6C(page,'ai-rohen&case=abstention',1);
 const guards=await page.evaluate(async()=>{
  const read=()=>JSON.stringify({resources:player1.resourceState,hand:player1.hand,board:document.querySelector('.terrain')?.innerHTML||qs(playerZoneSelector(player1,'servants')).outerHTML,enemy:qs(playerZoneSelector(player2,'servants')).outerHTML});
  const before=read(),rng=window.__mythesRandom;window.__mythesRandom=()=>{throw Error('Policy must not consume game RNG');};let actions;try{actions=AlphaP6Novice.adapter.enumerate();AlphaP6Novice.adapter.enumerate();}finally{window.__mythesRandom=rng;}
  const unchanged=read()===before,missing=actions.some(a=>/^H00003[3-6]$/.test(a.id||''));
  addCardToHand(player1,'N000007');const unaffordable=getCardAffordabilityResult('N000007',player1),expensiveListed=AlphaP6Novice.adapter.enumerate().some(a=>a.id==='N000007');
  const old=actions.find(a=>a.type==='attack'),token=AlphaP6Novice.adapter.token(),target=old&&document.querySelector('.fc[data-instance="'+old.target+'"]');if(target)target.dataset.pdv='100';
  if(old){const attacker=document.querySelector('.fc[data-instance="'+old.attacker+'"]');attacker.dataset.new='1';}
  const rejected=old?await AlphaP6Novice.adapter.execute(old,{signal:new AbortController().signal,token}):null;
  return{unchanged,missing,unaffordable:unaffordable?.playable,expensiveListed,rejected,pointer:document.querySelectorAll('[data-ai-pointer]').length};
 });assert(guards.unchanged);assert(!guards.missing);assert.equal(guards.unaffordable,false);assert.equal(guards.expensiveListed,false);assert.equal(guards.rejected.reason,'action-became-illegal');assert.equal(guards.pointer,0);
 fs.writeFileSync(path.join(proof,'GABAR-P6D.json'),JSON.stringify({rows,guards},null,2));return{rows:rows.map(r=>r.nextId),guards};
}
export async function verifyP6DPointer(page,proof){
 await openP6C(page,'ai-rohen&case=spells',1);await page.bringToFront();
 await page.evaluate(()=>{AlphaP6Novice.cadence.setTestControls({random:()=>0});window.p6dPointerRun=AlphaP6Novice.ai.runTurn();});
 await page.waitForFunction(()=>document.querySelector('[data-ai-pointer]'));
 const before=await page.evaluate(()=>AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length);
 await page.getByRole('button',{name:'Arrêter l’IA',exact:true}).click();
 const stopped=await page.evaluate(async()=>({reason:(await p6dPointerRun).reason,commands:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length,pointers:document.querySelectorAll('[data-ai-pointer]').length}));
 assert.equal(stopped.reason,'cancelled');assert.equal(stopped.commands,before);assert.equal(stopped.pointers,0);
 await openP6C(page,'ai-rohen&case=spells',1);
 await page.evaluate(()=>{AlphaP6Novice.cadence.setTestControls({random:()=>0});window.p6dPointerRun=AlphaP6Novice.ai.runTurn();});
 await page.waitForFunction(()=>document.querySelector('[data-ai-pointer]'));
 await page.evaluate(()=>{applySelectedScenario();setupInitialHands();});
 const reset=await page.evaluate(async()=>({reason:(await p6dPointerRun).reason,pointers:document.querySelectorAll('[data-ai-pointer]').length,commands:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length}));
 assert.equal(reset.reason,'cancelled');assert.equal(reset.pointers,0);
 const film=await filmP6D(page,proof,'IA-POINTEUR','ai-rohen&case=spells',()=>{AlphaP6Novice.cadence.setTestControls({random:()=>0});AlphaP6Novice.ai.runTurn().then(()=>p6dDone=true).catch(e=>{p6dError=String(e);p6dDone=true;});},{maximum:120000});
 assert(film.samples.some(f=>f.pointer.length));assert(film.samples.every(f=>f.pointer.every(n=>n.interactive==='none')));assert(film.timeline.some(e=>e.phase==='pointer-complete'));
 fs.writeFileSync(path.join(proof,'POINTEUR-P6D.json'),JSON.stringify({stopped,reset,frames:film.frames,commands:film.timeline.filter(e=>e.phase==='action-start').length,gestures:film.timeline.filter(e=>e.phase==='pointer-complete').length},null,2));return{stopped,reset,frames:film.frames};
}

export async function verifyP6DPointerResize(page,proof){
 await openP6C(page,'ai-rohen&case=abstention',1);await page.bringToFront();
 await page.evaluate(()=>{window.p6dMove=AlphaP6Novice.pointer.gesture([()=>findBoardCard(player1,'H000001'),()=>findBoardCard(player2,'H000005')],{signal:new AbortController().signal,isCurrent:()=>!gameOver});});
 await page.waitForFunction(()=>document.querySelector('[data-ai-pointer]'));
 await page.setViewportSize({width:1600,height:900});await page.evaluate(()=>p6dMove);
 const resized=await page.evaluate(()=>({stops:AlphaP6Novice.timeline.filter(e=>e.phase==='pointer-stop'),target:findBoardCard(player2,'H000005').getBoundingClientRect().toJSON(),pointer:document.querySelectorAll('[data-ai-pointer]').length,commands:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length,viewport:{width:innerWidth,height:innerHeight}}));
 const end=resized.stops.at(-1);assert(end);assert(Math.abs(end.point.x-(resized.target.x+resized.target.width/2))<1);assert(Math.abs(end.point.y-(resized.target.y+resized.target.height/2))<1);assert.equal(resized.commands,0);assert.equal(resized.pointer,0);await page.setViewportSize({width:1920,height:947});
 // The selected target becomes illegal while the visual gesture is running.
 await openP6C(page,'ai-rohen&case=abstention',1);
 const stale=await page.evaluate(async()=>{const token=AlphaP6Novice.adapter.token(),action=AlphaP6Novice.adapter.enumerate().find(a=>a.type==='attack'),signal=new AbortController().signal,promise=AlphaP6Novice.adapter.execute(action,{signal,token});document.querySelector('.fc[data-instance="'+action.attacker+'"]').dataset.new='1';const result=await promise;return{result,commands:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length,pointers:document.querySelectorAll('[data-ai-pointer]').length};});assert.equal(stale.result.reason,'action-became-illegal');assert.equal(stale.commands,0);assert.equal(stale.pointers,0);
 fs.writeFileSync(path.join(proof,'POINTEUR-RESIZE-P6D.json'),JSON.stringify({resized,stale},null,2));return{resized,stale};
}

export async function verifyP6DGabarWithoutSource(page,proof){
 const rows=[];
 for(const testCase of ['absent','other-form']){
  await openP6C(page,'ai-rohen&case=abstention',1);await page.bringToFront();
  const result=await page.evaluate(async name=>{
   const spellId=name==='absent'?'S000057':'S000058';if(name==='other-form')addCardToHand(player1,'H000032');
   player1.drawPile=[spellId];refreshRuntimeZone(player1,'deck');const before=structuredClone(player1.resourceState),draw=await drawBatch15DGabarEvolutionFromDeck(player1,{source:'p6d-confirmed-rule'});await AlphaP6Turns.notices();
   return{spellId,before,after:structuredClone(player1.resourceState),draw,hand:player1.hand,board:livingServantCardsForPlayer(player1).map(targetSummary)};
  },testCase);
  assert(result.draw.success);assert.equal(result.draw.evolutionResolution.removedCount,0);assert(result.hand.includes(testCase==='absent'?'H000033':'H000034'));if(testCase==='other-form')assert(result.hand.includes('H000032'));assert.equal(result.after.souls,result.before.souls);rows.push({testCase,...result});
 }
 fs.writeFileSync(path.join(proof,'GABAR-SANS-ANCIENNE-FORME.json'),JSON.stringify({arbitrage:'Daddy, 5 décembre 2026 : conserver la résolution même sans ancienne forme',rows},null,2));return rows;
}
