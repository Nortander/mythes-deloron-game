import assert from 'node:assert/strict';
const origin='http://127.0.0.1:4173';
async function open(page,scenario,scale=.015){await page.bringToFront();await page.goto(origin+'/code/partie-test-1.html?scenario='+scenario,{waitUntil:'load'});await page.waitForFunction(()=>window.AlphaP6Presentation&&document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress,null,{polling:100});await page.evaluate(s=>AlphaP6Presentation.setTestScale(s),scale);}
export async function verifyP6BPresentation(page){
 const rows={};
 await open(page,'alpha-p6-sun');
 rows.sun=await page.evaluate(async()=>{
  const pile=player1.drawPile.length,result=await playCard('EN000013',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});
  return{result,hand:[...player1.hand],pileBefore:pile,pileAfter:player1.drawPile.length,trace:AlphaP6Presentation.trace.filter(e=>e.phase==='start'),ghosts:document.querySelectorAll('.p6-presentation-visual').length};
 });
 assert(rows.sun.result.success);assert.deepEqual(rows.sun.hand,['S000068','S000068']);assert.equal(rows.sun.pileBefore,rows.sun.pileAfter);assert.deepEqual(rows.sun.trace.map(e=>e.event||e.label),['sun-priest-source','creation','creation','message']);assert.equal(rows.sun.ghosts,0);
 await open(page,'alpha-p6-sun');
 rows.cap=await page.evaluate(async()=>{while(player1.hand.length<MAX_HAND)addCardToHand(player1,'H000018');const result=await playCard('EN000013',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});return{generated:result.initiativeResult.generated,count:player1.hand.length,max:MAX_HAND,created:AlphaP6Presentation.trace.filter(e=>e.phase==='start'&&e.event==='creation').length};});
 assert.deepEqual(rows.cap.generated,[true,false]);assert.equal(rows.cap.count,rows.cap.max);assert.equal(rows.cap.created,1);
 await open(page,'alpha-p6-winds');
 rows.winds=await page.evaluate(async()=>{
  const before=player2.hand.length+player2.drawPile.length;
  const result=await playCard('EDB000016',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});
  const trace=AlphaP6Presentation.trace.filter(e=>e.phase==='start'),after=player2.hand.length+player2.drawPile.length;
  const choose=chooseSupplyInstances;chooseSupplyInstances=async p=>[supplyDiscardEntries(p)[0].instance.instanceId];
  const count=player2.supplies.length;try{await applyDamage(findBoardCard(player1,'EDB000016'),100);}finally{chooseSupplyInstances=choose;}
  await AlphaP6Presentation.drain();
  return{before,after,result,trace,count,afterCount:player2.supplies.length,vengeance:AlphaP6Presentation.trace.filter(e=>e.phase==='start').slice(trace.length),grave:player2.graveyard.map(getRuntimeCardId)};
 });
 assert(rows.winds.result.success);assert.equal(rows.winds.before,rows.winds.after);assert.equal(rows.winds.count-1,rows.winds.afterCount);
 const w=rows.winds.trace;assert.deepEqual(w.map(e=>e.event||e.label),['winds-source','winds-return','flight','winds-return','flight','flight','draw-arrival','flight','draw-arrival','flight','draw-arrival','message']);assert(w.filter(e=>e.label==='flight').every(e=>e.hidden&&e.cardId===null));
 assert.deepEqual(rows.winds.vengeance.map(e=>e.event||e.label),['winds-vengeance-source','winds-supply','flight','message']);assert(rows.winds.grave.includes('R000020'));
 await open(page,'alpha-p6-winds');
 rows.noSupply=await page.evaluate(async()=>{const result=await playCard('EDB000016',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});for(const i of [...player2.supplies])sendSupplyInstanceToCemetery(player2,i.instanceId);const n=AlphaP6Presentation.trace.length;const vengeance=await triggerVengeance('EDB000016',player1,findBoardCard(player1,'EDB000016'),null);return{result,trace:AlphaP6Presentation.trace.slice(n),vengeance};});
 assert(!rows.noSupply.trace.some(e=>e.label==='message'));assert.equal(rows.noSupply.vengeance.success,false);assert.equal(rows.noSupply.vengeance.reason,'no-enemy-supply');
 await open(page,'alpha-p6-shadow');
 rows.ring=await page.evaluate(async()=>{
  const carrier=findBoardCard(player1,'H000001'),result=await playCard('S000069',null,{selectedTargetIds:[carrier.dataset.instance],returnActionValidation:true});
  const passive=carrier.dataset.p6ShadowRing,ringPulses=AlphaP6Presentation.trace.filter(e=>e.phase==='start'&&e.event==='ring-application');
  await applyDamage(carrier,100);const shadow=findBoardCard(player1,'DIV000021'),created=!!shadow;
  await applyDamage(shadow,100);await AlphaP6Presentation.drain();
  return{result,passive,ringPulses,created,enemyHand:[...player2.hand],trace:AlphaP6Presentation.trace.filter(e=>e.phase==='start')};
 });
 assert(rows.ring.result.success);assert.equal(rows.ring.ringPulses.length,1);assert.equal(rows.ring.passive,'1');assert(rows.ring.created);assert.deepEqual(rows.ring.enemyHand,['S000069']);
 assert.equal(rows.ring.trace.filter(e=>e.label==='message').length,3);assert(rows.ring.trace.some(e=>e.text?.includes('NOIRE NOIRE')));
 rows.zerbite={};
 for(const[branch,base,enhanced]of [['choc','S000063','S000065'],['secours','S000034','S000066'],['quete','S000017','S000067']]){
  await open(page,'alpha-p6-zerbite-'+branch);
  const r=await page.evaluate(async({base,enhanced,branch})=>{
   const inserted=[],firstDraw=[],add=addEntryToRuntimeZone,auto=AlphaP6Runtime.resolveAutomaticDraw;
   player1.removedFromGame=[base];
   addEntryToRuntimeZone=function(p,zone,entry,...args){if(getRuntimeCardId(entry)==='S000064')inserted.push({active:!!playerState(p).p6ZerbiteActive,hand:[...playerState(p).hand]});return add(p,zone,entry,...args);};
   AlphaP6Runtime.resolveAutomaticDraw=function(p,entry,options){firstDraw.push({active:!!playerState(p).p6ZerbiteActive,hand:[...playerState(p).hand]});return auto(p,entry,options);};
   let result;try{result=await playCard('H000037',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});}finally{addEntryToRuntimeZone=add;AlphaP6Runtime.resolveAutomaticDraw=auto;}
   const zones={hand:[...player1.hand],grave:player1.graveyard.map(getRuntimeCardId),removed:player1.removedFromGame.map(getRuntimeCardId),enemy:[...player2.hand]};
   addCardToHand(player1,base);player1.drawPile.push(base);player1.graveyard.push(base);player1.removedFromGame.push(base);
   const future=[player1.hand.at(-1),getRuntimeCardId(player1.drawPile.at(-1)),getRuntimeCardId(player1.graveyard.at(-1)),getRuntimeCardId(player1.removedFromGame.at(-1))];
   const before=AlphaP6Presentation.trace.length;
   if(branch==='choc'){let k=0;window.__mythesRandom=()=>k++? .999:0;}
   const played=await playCard(enhanced,null,{returnActionValidation:true});
   let rescue=null;if(branch==='secours'){const target=findBoardCard(player1,'H000037');const died=await applyDamage(target,100);await AlphaP6Presentation.drain();rescue={died,pdv:Number(target.dataset.pdv),max:Number(target.dataset.pdvMax),rescues:AlphaP6Runtime.events.filter(e=>e.type==='full-rescue').length};}
   return{result,inserted,firstDraw,zones,future,played,rescue,events:AlphaP6Runtime.events,trace:AlphaP6Presentation.trace,afterSpell:AlphaP6Presentation.trace.slice(before)};
  },{branch,base,enhanced});
  assert(r.result.success);assert.equal(r.inserted.length,5);assert(r.inserted.every(e=>!e.active));assert(!r.firstDraw[0].active);assert(r.firstDraw[0].hand.includes(base));assert(r.firstDraw[1].active);assert(r.zones.hand.every(id=>id===enhanced));assert(r.zones.grave.includes(enhanced));assert.deepEqual(r.zones.removed,[enhanced]);assert.deepEqual(r.zones.enemy,[base]);assert.deepEqual(r.future,Array(4).fill(enhanced));assert(r.played.success);
  const starts=r.trace.filter(e=>e.phase==='start');/* P6C §10: one union pulse replaces the historical five source pulses. */ assert.equal(starts.filter(e=>e.event==='card-created').length,0);assert.equal(r.trace.filter(e=>e.phase==='group-visible'&&e.count===5).length,1);assert.equal(starts.filter(e=>e.label==='flight'&&e.groupTransfer).length,5);assert.equal(starts.filter(e=>e.label==='tear-transform').length,2);assert.equal(starts.filter(e=>e.event==='tear-before-transformation').length,2);assert(starts.findIndex(e=>e.label==='tear-transform')>starts.findIndex(e=>e.event==='tears-in-deck'));
  if(branch==='choc')assert.deepEqual(r.events.find(e=>e.type==='reinforced-mental-shock').outcomes.map(o=>o.amount),[2,3]);
  if(branch==='secours'){assert.equal(r.rescue.died,false);assert.equal(r.rescue.pdv,r.rescue.max);assert.equal(r.rescue.rescues,1);assert.equal(r.afterSpell.filter(e=>e.phase==='start'&&e.event==='actual-full-rescue').length,1);}
  if(branch==='quete')assert(r.events.some(e=>e.type==='reinforced-magic-quest'&&e.copy===true));
  rows.zerbite[branch]=r;
 }
 await open(page,'alpha-p6-zerbite-choc');
 rows.full=await page.evaluate(async()=>{
  while(player1.hand.length<MAX_HAND)addCardToHand(player1,'H000018');
  const before=player1.hand.length;player1.drawPile=['S000064'];const result=drawCardFromRuntimeDeck(player1);await AlphaP6Presentation.drain();
  return{result,before,after:player1.hand.length,ghosts:document.querySelectorAll('.p6-presentation-visual').length,transforms:AlphaP6Presentation.trace.filter(e=>e.phase==='start'&&e.label==='tear-transform').length};
 });
 assert(rows.full.result.success);assert.equal(rows.full.before,rows.full.after);assert.equal(rows.full.result.p6AutoPlayResolution.generated,false);assert.equal(rows.full.ghosts,0);
 rows.isolation=await page.evaluate(()=>{setupInitialHands();return{active:!!player1.p6ZerbiteActive,base:AlphaP6Runtime.zerbite.enhanced(player1,'S000063'),busy:AlphaP6Presentation.busy};});assert.equal(rows.isolation.active,false);assert.equal(rows.isolation.base,'S000063');
 await open(page,'alpha-p6-treachery');
 rows.treachery=await page.evaluate(async()=>{
  const target=findBoardCard(player2,'H000018'),instance=target.dataset.instance,adjacent=batch03AdjacentServants(target),before=adjacent.map(n=>Number(n.dataset.pdv));
  const result=await playCard('S000071',null,{selectedTargetIds:[instance],returnActionValidation:true});
  const cost=resolveCardCost({player:player1,cardId:'H000018',context:{handOccurrenceId:instance}}).effectiveCost.total;
  return{result,before,after:adjacent.map(n=>Number(n.dataset.pdv)),cost,ordinary:resolveCardCost({player:player1,cardId:'H000018'}).effectiveCost.total,trace:AlphaP6Presentation.trace};
 });assert(rows.treachery.result.success);assert.deepEqual(rows.treachery.before.map((v,i)=>v-rows.treachery.after[i]),[7,7]);assert.equal(rows.treachery.cost,0);assert(rows.treachery.ordinary>0);assert.equal(rows.treachery.trace.find(e=>e.phase==='effective-cost').text.trim(),'0');assert.deepEqual(rows.treachery.trace.filter(e=>e.phase==='start').map(e=>e.event||e.label),['treachery-after-damage','enlarge','flight','message']);
 await open(page,'alpha-p6-harvest&case=druid-arrival');
 rows.druid=await page.evaluate(async()=>{const result=await playCard('EDG000008',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});syncBatch05Passives();refreshHand(player1);await AlphaP6Presentation.drain();return{result,values:AlphaP6Runtime.harvest.harvests(player1).map(i=>i.currentProduction.nourriture),pulses:AlphaP6Presentation.trace.filter(e=>e.phase==='start'&&e.event==='druid-floor')};});
 assert(rows.druid.result.success);assert.deepEqual(rows.druid.values,[1,1]);assert.equal(rows.druid.pulses.length,1);
 await open(page,'alpha-p6-dynamic');
 rows.zero=await page.evaluate(async()=>{await playCard('DIV000019',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});const target=findBoardCard(player1,'DIV000019');while(player1.hand.length)removeHandCardAt(player1,player1.hand.length-1);const before={connected:target.isConnected,pdv:Number(target.dataset.pdv),dead:target.dataset.dead};await Promise.all([...AlphaP6Runtime.dynamic.pending]);await AlphaP6Presentation.drain();return{before,connected:target.isConnected,grave:player1.graveyard.map(getRuntimeCardId),trace:AlphaP6Presentation.trace.filter(e=>e.phase==='start'&&e.event==='empty-hand-death')};});
 assert.equal(rows.zero.before.pdv,0);assert(rows.zero.before.connected);assert.equal(rows.zero.connected,false);assert.equal(rows.zero.trace.length,1);assert(rows.zero.grave.includes('DIV000019'));
 await open(page,'alpha-p6-shan');
 rows.heal=await page.evaluate(async()=>{batch09HealAvatar(player1,2);await AlphaP6Presentation.drain();const portrait=AlphaP6Presentation.zone(player1,'avatar').querySelector('.av-portrait');return{round:getComputedStyle(portrait).borderRadius,parent:portrait.parentElement.className,pulses:AlphaP6Presentation.trace.filter(e=>e.phase==='heal-start'&&e.circular)};});
 assert.equal(rows.heal.pulses.length,1);assert.equal(rows.heal.round,'50%');assert(!rows.heal.parent.includes('batch09-avatar-heal-pulse'));
 await open(page,'alpha-p6-sun',1);
 rows.cancel=await page.evaluate(async()=>{
  const p=playCard('EN000013',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});
  const duplicate=await playCard('EN000013',null,{returnActionValidation:true});
  AlphaP6Presentation.reset('native-cancellation-test');const result=await p;
  return{duplicate,result,ghosts:document.querySelectorAll('.p6-presentation-visual,.p6-presentation-message').length,busy:AlphaP6Presentation.busy,hand:[...player1.hand]};
 });
 assert.equal(rows.cancel.duplicate.reason,'presentation-busy');assert.equal(rows.cancel.result.reason,'presentation-cancelled');assert.equal(rows.cancel.ghosts,0);assert.equal(rows.cancel.busy,false);
 return rows;
}
