import assert from 'node:assert/strict';
const origin='http://127.0.0.1:4173';
export async function openP6C(page,name,scale=.02){
 await page.goto(origin+'/code/partie-test-1.html?scenario=alpha-p6-'+name,{waitUntil:'load'});
 await page.waitForFunction(()=>window.AlphaP6Presentation&&document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress,null,{polling:100});
 await page.evaluate(s=>AlphaP6Presentation.setTestScale(s),scale);
}
export async function verifyP6CRendering(page,shot){
 const rows={};
 await openP6C(page,'shan');
 rows.colors=await page.evaluate(async()=>{
  const read=()=>[...qs(playerZoneSelector(player1,'hand')).querySelectorAll('.hc[data-id="S000070"] .hc-desc-text strong.kv')].map(n=>({text:n.textContent,color:getComputedStyle(n).color}));
  const before=read(),result=await playCard('H000038',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true}),after=read();
  const fc=findBoardCard(player1,'H000038');await sendToCemetery(fc);const departed=read();
  const content=document.createElement('div');content.innerHTML=buildHC('EDB000016',player1)+buildHC('EDB000015',player1);document.body.append(content);
  const wood=[...content.querySelectorAll('.hc-desc-text .card-keyword,.hc-desc-text strong.kv')].map(n=>({text:n.textContent,color:getComputedStyle(n).color}));
  content.remove();return{before,after,departed,wood,result:result.success};
 });
 for(const phase of ['before','after','departed'])assert(rows.colors[phase].length>=5&&rows.colors[phase].every(n=>n.color==='rgb(90, 26, 138)'),phase);
 assert(rows.colors.wood.length>5&&rows.colors.wood.every(n=>n.color==='rgb(42, 90, 16)'));
 await openP6C(page,'afflictions');
 await page.evaluate(()=>{const fc=findBoardCard(player2,'H000001');fc.dataset.atk='8';fc.dataset.pdv='3';window.selection=chooseBoardTargets({title:'P6C — instance effective',prompt:'Contrôle de la vue native',targets:livingServantCardsForPlayer(player2),panelClass:'p6-spell-choice-panel',canCancel:true});});
 rows.selector=await page.locator('.native-choice').first().evaluate(n=>{
  const r=e=>e.getBoundingClientRect().toJSON();return{card:r(n),frame:r(n.querySelector('.hc-frame')),atk:n.querySelector('.hc-atk').textContent,pdv:n.querySelector('.hc-pdv').textContent,text:n.querySelector('.hc-desc-text').textContent,cost:n.querySelector('.hc-cost-z').innerHTML,identity:n.dataset.id,draggable:n.hasAttribute('draggable')};
 });
 assert.equal(rows.selector.atk,'8');assert.equal(rows.selector.pdv,'3');assert(rows.selector.text.length>50);assert(rows.selector.cost.includes('cost-resource'));assert(!rows.selector.identity);assert(!rows.selector.draggable);assert.equal(rows.selector.frame.width,rows.selector.card.width);
 await page.locator('[data-testid="board-target-choice"]').first().click();
 await page.locator('[data-testid="board-target-choice"]').first().hover();
 await page.locator('[data-testid="board-target-choice"]').first().evaluate(async n=>{await Promise.all(n.getAnimations({subtree:true}).filter(a=>Number.isFinite(a.effect?.getTiming().iterations)).map(a=>a.finished.catch(()=>{})));});
 rows.border=await page.locator('[data-testid="board-target-choice"]').first().evaluate(n=>{const c=n.querySelector('.native-choice'),r=e=>e.getBoundingClientRect().toJSON();return{parent:r(n),card:r(c),outline:getComputedStyle(c).outlineWidth,offset:getComputedStyle(c).outlineOffset,parentOutline:getComputedStyle(n).outlineStyle};});
 assert.equal(rows.border.card.width,rows.border.parent.width);assert.equal(rows.border.outline,'2px');assert.equal(rows.border.offset,'0px');assert.equal(rows.border.parentOutline,'none');
 if(shot)await shot(page,'P6C-CADRE-SELECTEUR');
 await page.locator('.sort-choice-cancel-button').click();assert.equal((await page.evaluate(()=>selection)).length,0);
 return rows;
}
export async function verifyP6CWinds(page){
 const rows=[];
 for(const count of [0,1,3]){
  await openP6C(page,'winds');
  const row=await page.evaluate(async count=>{
   const source=(await summonBatch03Servant(player1,'EDB000016',{triggerInitiativeEffect:false}));const fc=findBoardCard(player1,'EDB000016');
   while(player2.supplies.length<count){const zone=qs(playerZoneSelector(player2,'appro')),slot=zone.querySelector('.slot-appro'),index=[...zone.children].indexOf(slot);slot.outerHTML=buildFC('R000020',player2.key);registerSupplyInstance(player2,zone.children[index]);}
   for(const i of [...player2.supplies].slice(count))sendSupplyInstanceToCemetery(player2,i.instanceId);
   let randomCalls=0,selectorCalls=0;const oldRng=window.__mythesRandom,oldChoose=chooseSupplyInstances;
   window.__mythesRandom=()=>{randomCalls++;return .75;};chooseSupplyInstances=()=>{selectorCalls++;throw Error('Winds must not ask for a choice');};
   const ids=player2.supplies.map(i=>i.instanceId),before=player2.supplies.length;
   let result;try{result=await triggerVengeance('EDB000016',player1,fc,null);}finally{window.__mythesRandom=oldRng;chooseSupplyInstances=oldChoose;}
   return{count,before,after:player2.supplies.length,ids,randomCalls,selectorCalls,result,choice:AlphaP6Runtime.events.findLast(e=>e.type==='winds-vengeance-choice'),modal:!!pendingDecisionModal,overlay:!!document.querySelector('.sort-choice-overlay')};
  },count);
  assert.equal(row.selectorCalls,0);assert(!row.modal&&!row.overlay);assert.equal(row.randomCalls,count>1?1:0);assert.equal(row.after,Math.max(0,count-1));assert.equal(row.result.success,count>0);
  if(count>1)assert.equal(row.choice.chosen,row.ids[2]);rows.push(row);
 }return rows;
}
export async function verifyP6CRing(page){
 const rows={};
 for(const mode of ['empty','shadows','mixed']){
  await openP6C(page,'shadow');
  rows[mode]=await page.evaluate(async mode=>{
   const fc=findBoardCard(player1,'H000001');if(mode!=='mixed')await sendToCemetery(fc);
   if(mode!=='empty')await summonBatch03Servant(player1,'DIV000021',{triggerInitiativeEffect:false});
   const before=JSON.stringify([player1.hand,player1.resourceState,cardsPlayedThisTurn,player1.graveyard]),legal=legalTargetsForRequirement('S000069',player1).map(n=>n.dataset.id);
   let result;if(mode!=='mixed')result=await playCard('S000069',null,{returnActionValidation:true});
   const after=JSON.stringify([player1.hand,player1.resourceState,cardsPlayedThisTurn,player1.graveyard]);
   return{before,after,legal,result,message:document.querySelector('#errMsg').textContent,modal:!!pendingDecisionModal};
  },mode);
  if(mode!=='mixed'){assert.equal(rows[mode].result.success,false);assert.equal(rows[mode].message,"AUCUN SERVITEUR PRÉSENT NE PEUT PORTER L'ANNEAU DES OMBRES.");assert.equal(rows[mode].before,rows[mode].after);assert(!rows[mode].modal);}
  else assert.deepEqual(rows[mode].legal,['H000001']);
 }
 await openP6C(page,'shadow');
 rows.passive=await page.evaluate(async()=>{
  const fc=findBoardCard(player1,'H000001'),result=await playCard('S000069',null,{selectedTargetIds:[fc.dataset.instance],returnActionValidation:true});
  for(let i=0;i<5;i++){syncBatch05Passives();syncBatch04PassivePulses();}
  const animations=fc.getAnimations().filter(a=>a.animationName==='batch04PassiveGlow').map(a=>a.effect.getTiming()),shadow=buildCanonicalCardPreview('DIV000021');
  const root=document.createElement('div');root.innerHTML=shadow;document.body.append(root);const label=root.querySelector('.shadow-invocation'),footer={text:label.textContent,color:getComputedStyle(label).color};root.remove();
  return{success:result.success,animations,footer,classes:fc.className};
 });
 assert(rows.passive.success);assert.equal(rows.passive.animations.length,1);assert.equal(rows.passive.animations[0].duration,2800);assert.equal(rows.passive.footer.color,'rgb(224, 96, 128)');
 return rows;
}
export async function verifyP6CTears(page,shot){
 const rows=[];
 for(const branch of ['choc','secours','quete']){
  await openP6C(page,'zerbite-'+branch);
  const row=await page.evaluate(async branch=>{
   const before=player1.drawPile.length;
   const played=await playCard('H000037',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});
   const trace=[...AlphaP6Presentation.trace],hand=[...player1.hand],after=player1.drawPile.length,auto=AlphaP6Runtime.events.filter(e=>e.type==='zerbite-auto');
   const root=document.createElement('div');root.innerHTML=buildHC('S000064',player1);document.body.append(root);const footer=root.querySelector('.zerbite-invocation'),label={text:footer.textContent,color:getComputedStyle(footer).color,nameColor:getComputedStyle(root.querySelector('.hc-name')).color,width:footer.getBoundingClientRect().width};root.remove();
   return{branch,success:played.success,before,after,trace,hand,auto,label,ghosts:document.querySelectorAll('.p6-presentation-visual,[data-tear-group-halo],[data-tear-light]').length};
  },branch);
  assert(row.success);assert.equal(row.after,row.before+3);assert.equal(row.auto.length,2);
  assert.equal(row.trace.filter(e=>e.phase==='group-visible'&&e.count===5).length,1);assert.equal(row.trace.filter(e=>e.phase==='start'&&e.event==='card-created').length,0);
  assert.equal(row.trace.filter(e=>e.phase==='start'&&e.event==='tears-in-deck').length,1);
  assert.equal(row.trace.filter(e=>e.phase==='light-start'&&e.masked&&e.surface==='whole-card').length,2);
  assert.equal(row.trace.filter(e=>e.phase==='reveal-under-light'&&e.opacity==='1').length,2);
  assert.equal(row.trace.filter(e=>e.phase==='revealed').length,2);assert.equal(row.ghosts,0);
  const ancient=row.trace.find(e=>e.phase==='start'&&e.label==='message');assert(ancient.text.includes('\nGLOIRE'));
  assert.equal(row.label.text,'INVOCATION');assert.equal(row.label.color,row.label.nameColor);assert(row.label.width>22);
  if(branch==='choc'){
   row.messages=await page.evaluate(async()=>{
    const targets=livingServantCardsForPlayer(player2),before=targets.map(n=>Number(n.dataset.pdv)),start=AlphaP6Presentation.trace.length;
    const a=await playCard('S000065',null,{returnActionValidation:true}),b=await playCard('S000065',null,{returnActionValidation:true});
    const after=targets.map(n=>Number(n.dataset.pdv));const notifications=AlphaP6Presentation.trace.slice(start).filter(e=>e.phase==='start'&&e.label==='message');
    const refused=await playCard('S000065',null,{returnActionValidation:true});await endTurn();await endTurn();addCardToHand(player1,'S000065');
    const c=await playCard('S000065',null,{returnActionValidation:true});
    return{before,after,a:a.success,b:b.success,c:c.success,refused:refused.success,notifications:notifications.map(e=>({cardId:e.cardId,turn:e.turn,text:e.text})),all:AlphaP6Presentation.trace.filter(e=>e.phase==='start'&&e.category==='spell-resolution'),suppressed:AlphaP6Presentation.trace.filter(e=>e.phase==='message-suppressed')};
   });
   assert(row.messages.a&&row.messages.b&&row.messages.c);assert(row.messages.after.every((n,i)=>n<=row.messages.before[i]-4));assert.equal(row.messages.notifications.length,1);assert.equal(row.messages.all.length,2);assert(row.messages.suppressed.length>=1);
  }
  if(shot)await shot(page,'P6C-LARMES-'+branch);
  rows.push(row);
 }return rows;
}

export async function verifyP6CExtras(page,shot,{motionPage=page}={}){
 const rows={};
 await openP6C(page,'afflictions');
 await page.evaluate(()=>{window.mage=playCard('DIV000020',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});});
 await page.locator('.p6-spell-choice-panel').waitFor();
 rows.mage=await page.locator('.p6-spell-choice-panel').evaluate(n=>({title:n.querySelector('.sort-choice-title').textContent,prompt:n.querySelector('[data-testid="board-target-prompt"]').textContent,cards:[...n.querySelectorAll('.native-choice')].map(n=>({h:n.getBoundingClientRect().height,description:n.querySelector('.hc-desc-text').textContent}))}));
 assert.equal(rows.mage.title,'Maléfice surpuissant');assert.equal(rows.mage.prompt,"Sur quel laquais de l'adversaire le Mage corrompu doit-il exercer son pouvoir ?");assert.equal(new Set(rows.mage.cards.map(c=>c.h)).size,1);
 await page.locator('.sort-choice-cancel-button').click();await page.evaluate(()=>mage);
 await openP6C(page,'shadow');
 rows.alreadyVigilant=await page.evaluate(async()=>{
  const id=Object.keys(CARDS_DATA).find(id=>/^H0000/.test(id)&&['H000037','H000038'].every(x=>x!==id)&&(CARDS_DATA[id].kws||[]).includes('Vigilance'));
  await summonBatch03Servant(player1,id,{triggerInitiativeEffect:false});const fc=findBoardCard(player1,id);
  syncBatch05Passives();const before=fc.getAnimations().filter(a=>a.animationName==='batch04PassiveGlow').length;
  await playCard('S000069',null,{selectedTargetIds:[fc.dataset.instance],returnActionValidation:true});
  for(let i=0;i<5;i++){syncBatch05Passives();syncBatch04PassivePulses();}
  const after=fc.getAnimations().filter(a=>a.animationName==='batch04PassiveGlow').length;
  await sendToCemetery(fc);const connected=fc.isConnected;
  const healing=findBoardCard(player1,'H000001');healing.dataset.pdv='8';healing.querySelectorAll('.fc-pdv-val').forEach(n=>n.textContent='8');applyHeal(healing,1);batch03RemoveBoardCardToSlot(healing);
  AlphaP6Presentation.reset('p6c-cleanup-witness');
  return{id,before,after,connected,heals:NATIVE_HEALING_GLOWS.size,ghosts:document.querySelectorAll('.p6-presentation-visual,.heal-glow').length};
 });
 assert.equal(rows.alreadyVigilant.before,1);assert.equal(rows.alreadyVigilant.after,1);assert(!rows.alreadyVigilant.connected);assert.equal(rows.alreadyVigilant.heals,0);assert.equal(rows.alreadyVigilant.ghosts,0);
 await openP6C(page,'altar');
 rows.altar=await page.evaluate(async()=>{await playCard('R000031',qs(playerZoneSelector(player1,'appro')).querySelector('.slot-appro'),{returnActionValidation:true});const i=player1.supplies.find(i=>i.cardId==='R000031'),full={...batch14CEffectiveSupplyProduction(player1,i)};player1.graveyard=[];refreshCemeteryVisual(player1);return{full,empty:{...batch14CEffectiveSupplyProduction(player1,i)}};});
 assert.equal(rows.altar.full.nourriture,1);assert.equal(rows.altar.full.lenya,3);assert.equal(rows.altar.empty.nourriture,1);assert.equal(rows.altar.empty.lenya,1);
 await openP6C(page,'shadow');
 rows.messages=await page.evaluate(async()=>{
  const victim=findBoardCard(player2,'H000018');victim.dataset.pdv='30';victim.dataset.pdvMax='30';victim.querySelectorAll('.fc-pdv-val').forEach(n=>n.textContent='30');
  addCardToHand(player1,'S000065');addCardToHand(player1,'S000063');addCardToHand(player1,'S000063');
  const start=AlphaP6Presentation.trace.length;
  const a=await playCard('S000065',null,{returnActionValidation:true});
  const b=await playCard('S000063',null,{selectedTargetIds:[victim.dataset.instance],returnActionValidation:true});
  const c=await playCard('S000063',null,{selectedTargetIds:[victim.dataset.instance],returnActionValidation:true});
  const trace=AlphaP6Presentation.trace.slice(start);
  return{a:a.success,b:b.success,c:c.success,enhanced:trace.filter(e=>e.phase==='start'&&e.cardId==='S000065'&&e.label==='message').length,standard:trace.filter(e=>e.phase==='native-message-start'&&e.text.startsWith('Choc mental')).length,remaining:Number(victim.dataset.pdv),suppressed:trace.filter(e=>e.phase==='message-suppressed')};
 });
 assert(rows.messages.a&&rows.messages.b&&rows.messages.c);assert.equal(rows.messages.enhanced,1);assert.equal(rows.messages.standard,1);assert(rows.messages.remaining<=24);assert.equal(rows.messages.suppressed.length,1);
 await openP6C(page,'dynamic');
 await page.evaluate(async()=>{await playCard('DIV000019',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});window.legacy=chooseBoardTargets({title:'Ancien choix commun',targets:livingServantCardsForPlayer(player1),panelClass:'board-target-choice-panel',canCancel:true});});
 await page.locator('.sort-choice-panel .native-choice').first().waitFor();
 await page.locator('.sort-choice-item:has(>.native-choice)').first().focus();await page.keyboard.press('Enter');
 rows.legacy=await page.locator('.sort-choice-panel').evaluate(n=>{const a=n.querySelector('.sort-choice-cancel-button').getBoundingClientRect(),b=n.querySelector('.sort-choice-confirm').getBoundingClientRect(),card=n.querySelector('.native-choice'),desc=card.querySelector('.hc-desc-z');return{selected:!!n.querySelector('.is-selected'),cancel:{x:a.x,y:a.y},confirm:{x:b.x,y:b.y},text:card.querySelector('.hc-desc-text').textContent,scroll:desc.scrollHeight,visible:desc.clientHeight};});
 assert(rows.legacy.selected);assert(rows.legacy.cancel.x<rows.legacy.confirm.x);assert(Math.abs(rows.legacy.cancel.y-rows.legacy.confirm.y)<1);assert(rows.legacy.text.length>50);assert(rows.legacy.scroll>=rows.legacy.visible);
 if(shot)await shot(page,'ANCIEN-SELECTEUR-NATIF');
 await page.locator('.sort-choice-cancel-button').click();assert.equal((await page.evaluate(()=>legacy)).length,0);
 await openP6C(motionPage,'shan',1);await motionPage.emulateMedia({reducedMotion:'reduce'});
 assert(await motionPage.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),'real reduced-motion preference applied');
 rows.reduced=await motionPage.evaluate(async()=>{applyHeal(findBoardCard(player1,'H000001'),1);batch09HealAvatar(player1,2);const a=[...document.querySelectorAll('.heal-glow')].map(n=>({animation:getComputedStyle(n).animationName,shadow:getComputedStyle(n).boxShadow,duration:n.dataset.duration}));await AlphaP6Presentation.drain();return{a,left:document.querySelectorAll('.heal-glow').length};});
 assert.equal(rows.reduced.a.length,2);assert(rows.reduced.a.every(n=>n.animation==='none'&&n.shadow!=='none'&&n.duration==='2200'));assert.equal(rows.reduced.left,0);await motionPage.emulateMedia({reducedMotion:'no-preference'});
 return rows;
}

export async function verifyP6CLast(page,shot){
 const rows={};await openP6C(page,'shadow');
 rows.standardRescue=await page.evaluate(async()=>{
  addCardToHand(player1,'S000034');addCardToHand(player1,'S000034');const begin=AlphaP6Presentation.trace.length;
  const a=await playCard('S000034',null,{returnActionValidation:true}),b=await playCard('S000034',null,{returnActionValidation:true}),shields=player1.batch05RescueShield;
  const fc=findBoardCard(player1,'H000001'),died=await applyDamage(fc,999);await AlphaP6Presentation.drain();
  const messages=AlphaP6Presentation.trace.slice(begin).filter(e=>e.phase==='native-message-start');
  return{a:a.success,b:b.success,shields,remaining:player1.batch05RescueShield,died,arm:messages.filter(e=>e.text.startsWith('Une équipe de guérisseurs')).length,rescue:messages.filter(e=>e.text.startsWith('Les guérisseurs ont sauvé')).length};
 });assert(rows.standardRescue.a&&rows.standardRescue.b);assert.equal(rows.standardRescue.shields,2);assert.equal(rows.standardRescue.remaining,1);assert(!rows.standardRescue.died);assert.equal(rows.standardRescue.arm,1);assert.equal(rows.standardRescue.rescue,1);
 await openP6C(page,'shan',1);
 await page.evaluate(()=>{const n=qs(playerZoneSelector(player1,'hand')).querySelector('.hc[data-id="S000070"]');window.presentationCopy=AlphaP6Presentation.flight({player:player1,cardId:'S000070',from:n,to:AlphaP6Presentation.zone(player1,'hand')});});
 await page.waitForFunction(()=>document.querySelector('.p6-presentation-visual'),null,{polling:25});
 rows.projection=await page.evaluate(()=>{const n=document.querySelector('.p6-presentation-visual');return{colors:[...n.visualContent.querySelectorAll('.fz-desc-text strong.kv')].map(e=>getComputedStyle(e).color),text:n.visualContent.textContent};});
 assert(rows.projection.colors.length>=5&&rows.projection.colors.every(c=>c==='rgb(90, 26, 138)'));await page.evaluate(()=>presentationCopy);
 await openP6C(page,'zerbite-choc',1);
 await page.evaluate(()=>{window.deckPulse=AlphaP6Presentation.pulse(AlphaP6Presentation.zone(player1,'deckBack'),'sort',{event:'tears-in-deck'});});
 await page.waitForFunction(()=>document.querySelector('.dc-j1').style.zIndex==='25001',null,{polling:10});
 rows.deck=await page.evaluate(()=>{const col=document.querySelector('.dc-j1'),n=col.querySelector('.deck-layer:last-child'),r=n.getBoundingClientRect();return{z:col.style.zIndex,shadow:getComputedStyle(n).boxShadow,round:getComputedStyle(n).borderRadius,rect:r.toJSON(),cover:document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).slice(0,4).map(n=>n.className||n.id)};});
 assert.equal(rows.deck.z,'25001');assert(!rows.deck.cover.some(v=>String(v).includes('test-resource-panel')));if(shot)await shot(page,'DECK-NATIF-AU-DESSUS-DU-PANNEAU');await page.evaluate(()=>deckPulse);assert.equal(await page.locator('.dc-j1').evaluate(n=>n.style.zIndex),'');
 return rows;
}
