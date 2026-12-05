import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {openP6C} from './alpha-p6c-native.mjs';
export async function filmP6EPointer(page,proof,height,{caseName='spells',sample=0}={}){
 await page.setViewportSize({width:1920,height});await openP6C(page,'ai-rohen&case='+caseName,1);await page.bringToFront();
 await page.evaluate(()=>document.fonts.ready);await page.waitForFunction(()=>[...document.images].filter(n=>n.getBoundingClientRect().width>0).every(n=>n.complete&&n.naturalWidth>0));
 const dir=path.join(proof,'TRAJET-'+caseName+'-'+height);fs.mkdirSync(dir,{recursive:true});
 await page.evaluate(sample=>{
  window.p6eFrames=[];window.p6eDone=false;window.p6eError=null;window.p6eSampling=true;const ids=new WeakMap();let id=0;
  const frame=()=>{const n=document.querySelector('[data-ai-pointer]'),s=n&&getComputedStyle(n),r=n?.getBoundingClientRect();
   if(n&&!ids.has(n))ids.set(n,++id);
   p6eFrames.push({time:performance.now(),node:n?ids.get(n):null,visible:!!(n&&n.complete&&n.naturalWidth>0&&s.display!=='none'&&s.visibility==='visible'&&Number(s.opacity)>0&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight),point:n?{x:r.x+Math.round(r.width/8),y:r.y+Math.round(r.width/12)}:null,interactive:s?.pointerEvents,cursor:getComputedStyle(document.body).cursor,phase:AlphaP6Novice.timeline.at(-1)?.phase});
   if(p6eSampling)requestAnimationFrame(frame);
  };requestAnimationFrame(frame);AlphaP6Novice.cadence.setTestControls({random:()=>sample});AlphaP6Novice.ai.runTurn().then(r=>{p6eResult=r;p6eDone=true;}).catch(e=>{p6eError=String(e.stack||e);p6eDone=true;});
 },sample);
 const frames=[],began=Date.now();
 while(Date.now()-began<120000){const state=await page.evaluate(()=>({time:performance.now(),done:p6eDone,error:p6eError}));const image=String(frames.length).padStart(4,'0')+'.jpg';await page.screenshot({path:path.join(dir,image),type:'jpeg',quality:75});frames.push({...state,image});if(state.done)break;await page.waitForTimeout(70);}
 const result=await page.evaluate(()=>{p6eSampling=false;return{done:p6eDone,error:p6eError,reason:p6eResult?.reason,samples:p6eFrames,timeline:AlphaP6Novice.timeline,journal:AlphaP6Novice.ai.journal,presentation:AlphaP6Presentation.trace,scale:AlphaP6Presentation.scale,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,pointers:document.querySelectorAll('[data-ai-pointer]').length,viewport:{width:innerWidth,height:innerHeight}};});
 fs.writeFileSync(path.join(dir,'FILM.json'),JSON.stringify({frames,result},null,2));
 assert(result.done);assert.equal(result.error,null);assert.equal(result.scale,1);assert.equal(result.reduced,false);assert.equal(result.pointers,0);
 const commands=result.timeline.filter(e=>e.phase==='action-start'),gestures=result.timeline.filter(e=>e.phase==='pointer-complete');assert(commands.length>=2);assert.equal(commands.length,gestures.length);
 const visible=result.samples.filter(s=>s.visible);assert(visible.length>25);assert(visible.every(s=>s.interactive==='none'));assert.equal(new Set(visible.map(s=>s.node)).size,1,'same decorative node across successive actions');
 const first=visible[0],last=visible.at(-1);assert(result.samples.filter(s=>s.time>first.time&&s.time<last.time).every(s=>s.visible),'no disappear/reappear between gestures');
 const legs=result.timeline.filter(e=>e.phase==='pointer-leg-start'),paths=[];
 for(let i=0;i<legs.length;i++){const start=legs[i],end=result.timeline.find(e=>e.phase==='pointer-stop'&&e.actionId===start.actionId&&e.index===start.index&&e.time>=start.time);assert(end);
  const mid=visible.filter(s=>s.time>start.time+30&&s.time<end.time-30),distinct=new Set(mid.map(s=>Math.round(s.point.x)+':'+Math.round(s.point.y)));
  const distance=Math.hypot(end.point.x-start.from.x,end.point.y-start.from.y);
  if(distance>20)assert(distinct.size>=8,'multiple painted intermediate positions on each significant path');
  const landed=visible.filter(s=>s.time>=end.time&&s.time<end.time+70);assert(landed.some(s=>Math.hypot(s.point.x-end.target.x,s.point.y-end.target.y)<1.1),'native image hotspot reaches support');
  paths.push({action:start.actionId,index:start.index,distance,intermediate:distinct.size,duration:end.time-start.time,from:start.from,to:end.point});
 }
 const intervals=commands.map(c=>{const wait=result.timeline.find(e=>e.phase==='cadence-end'&&e.actionId===c.actionId),settled=result.timeline.filter(e=>e.phase==='presentation-settled'&&e.time<c.time).at(-1);assert(wait&&settled);assert(c.time-settled.time>=wait.milliseconds);return{actionId:c.actionId,type:c.key,drawn:wait.milliseconds,elapsed:c.time-settled.time};});
 const acceptance={height,caseName,frames:frames.length,samples:result.samples.length,commands:commands.length,gestures:gestures.length,nodeCount:1,paths,intervals};
 fs.writeFileSync(path.join(dir,'ACCEPTANCE.json'),JSON.stringify(acceptance,null,2));return acceptance;
}

export async function verifyP6EHuman(page,referencePage,proof,firefoxPid,{resume=false}={}){
 const {execFileSync}=await import('node:child_process'),rows=resume?JSON.parse(fs.readFileSync(path.join(proof,'CURSEURS-BASE-VALIDES.json'),'utf8')).filter(r=>!r.label.includes('DRAG')):[];
 const glyph=n=>({width:n.width,height:n.height,hotX:n.hotX,hotY:n.hotY,color:n.colorSha256,mask:n.maskSha256});
 async function native(p,label,pointOrSelector,action='None'){
  const dragging=action==='Up'||label==='HUMAIN-DRAG-TRAJET';const marker='P6E-RECETTE-'+label;await p.evaluate(title=>{document.title=title;},marker);if(!dragging)await p.bringToFront();
  if(!dragging)execFileSync('powershell.exe',['-NoProfile','-File',path.join(proof,'focus.ps1'),'-FirefoxPid',String(firefoxPid),'-Marker',marker],{windowsHide:true});await p.waitForTimeout(150);
  const pos=await p.evaluate(target=>{const r=typeof target==='string'?document.querySelector(target).getBoundingClientRect():null;return{x:mozInnerScreenX+(r?r.left+r.width/2:target.x),y:mozInnerScreenY+(r?r.top+r.height/2:target.y)};},pointOrSelector);
  const output=path.join(proof,label+'.png');
  const raw=execFileSync('powershell.exe',['-NoProfile','-File',path.join(proof,'cursor.ps1'),'-FirefoxPid',String(firefoxPid),'-WindowMarker',marker,'-X',String(Math.round(pos.x)),'-Y',String(Math.round(pos.y)),'-ButtonAction',action,'-Output',output,...(dragging?['-KeepFocus','-MoveSteps',action==='Up'?'1':'20']:[])],{encoding:'utf8',windowsHide:true});
  const result=JSON.parse(raw);rows.push({label,...result});fs.writeFileSync(path.join(proof,'CURSEURS-NATIFS.json'),JSON.stringify(rows,null,2));return result;
 }
 let reference=rows.find(r=>r.label==='REFERENCE-PARAMETRES');
 if(!resume){
 await referencePage.goto('http://127.0.0.1:4173/code/parametres.html');await referencePage.waitForFunction(()=>document.body.dataset.ready==='true');
 reference=await native(referencePage,'REFERENCE-PARAMETRES','#return-menu');assert.equal(reference.width,32);assert.equal(reference.height,43);
 await page.setViewportSize({width:1920,height:947});await openP6C(page,'ai-rohen&case=spells',1);
 const human=await native(page,'HUMAIN-PLATEAU',{x:500,y:160});assert.deepEqual(glyph(human),glyph(reference));
 for(const [label,selector]of [['HUMAIN-CARTE','.hand-j1 .hc'],['HUMAIN-BOUTON','#btnEndTurn'],['HUMAIN-PANNEAU','.test-resource-panel-collapse']])assert.deepEqual(glyph(await native(page,label,selector)),glyph(reference));
 await page.evaluate(()=>{AlphaP6Novice.cadence.setTestControls({random:()=>1});window.p6eBoth=AlphaP6Novice.ai.runTurn();});await page.waitForFunction(()=>document.querySelector('[data-ai-pointer]'));
 const together=await native(page,'DEUX-POINTEURS',{x:500,y:160});assert.deepEqual(glyph(together),glyph(reference));await page.evaluate(()=>AlphaP6Novice.cancel());await page.evaluate(()=>p6eBoth);

 }
 await openP6C(page,'ai-rohen&case=spells',1);
 const before=await page.evaluate(()=>({hand:player1.hand.length,board:livingServantCardsForPlayer(player1).length}));
 let drag;
 try{
  await native(page,'HUMAIN-DRAG-DEPART','.hand-j1 .hc .hc-art','Down');
  drag=await native(page,'HUMAIN-DRAG-TRAJET','#yriaServants .slot');
 }finally{await native(page,'HUMAIN-DRAG-FIN','#yriaServants .slot','Up');}
 await page.waitForTimeout(500);
 const after=await page.evaluate(()=>({hand:player1.hand.length,board:livingServantCardsForPlayer(player1).length,dragging:document.body.classList.contains('dragging-card')}));
 fs.writeFileSync(path.join(proof,'GLISSEMENT-NATIF.json'),JSON.stringify({before,after,drag},null,2));
 assert.deepEqual(glyph(drag),glyph(reference),'native charted cursor during real drag');assert.equal(after.hand,before.hand-1);assert.equal(after.board,before.board+1);assert(!after.dragging);
 await openP6C(page,'afflictions&case=assassinat',1);await page.evaluate(()=>{window.p6eChoice=playCard('S000005',null,{returnActionValidation:true});});await page.locator('.native-choice').first().waitFor();
 const choice=await native(page,'HUMAIN-CHOIX','.native-choice');assert.deepEqual(glyph(choice),glyph(reference));
 const desc=page.locator('.native-choice .hc-desc-z').first();await desc.hover();assert.deepEqual(glyph(await native(page,'HUMAIN-MOLETTE','.native-choice .hc-desc-z','Wheel')),glyph(reference));await page.waitForFunction(()=>document.querySelector('.native-choice .hc-desc-z').scrollTop>0,null,{timeout:3000});assert(await desc.evaluate(n=>n.scrollTop)>0);
 const descId=await desc.getAttribute('id'),bar=page.locator('.settings-scrollbar[aria-controls="'+descId+'"]');await bar.waitFor({state:'visible'});
 assert.deepEqual(glyph(await native(page,'HUMAIN-DEFILEMENT','.settings-scrollbar[aria-controls="'+descId+'"]')),glyph(reference));
 const beforeScroll=await desc.evaluate(n=>n.scrollTop);await bar.focus();await page.keyboard.press('Home');assert.equal(await desc.evaluate(n=>n.scrollTop),0);await page.keyboard.press('End');assert(await desc.evaluate(n=>n.scrollTop)>=beforeScroll);
 fs.writeFileSync(path.join(proof,'HUMAIN-ACCEPTATION.json'),JSON.stringify({reference,rows:rows.length,before,after,descriptionScroll:true,keyboardScroll:true},null,2));return{rows:rows.length,reference,drag:{before,after}};
}

export async function verifyP6EStopResume(page,proof){
 await openP6C(page,'ai-rohen&case=spells',1);await page.bringToFront();
 await page.evaluate(()=>{AlphaP6Novice.cadence.setTestControls({random:()=>0});window.p6eStoppedRun=AlphaP6Novice.ai.runTurn();});
 await page.waitForFunction(()=>document.querySelector('[data-ai-pointer]'));
 await page.getByRole('button',{name:'Arrêter l’IA',exact:true}).click();
 const stopped=await page.evaluate(async()=>({reason:(await p6eStoppedRun).reason,commands:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length,pointers:document.querySelectorAll('[data-ai-pointer]').length}));
 assert.equal(stopped.reason,'cancelled');assert.equal(stopped.commands,0);assert.equal(stopped.pointers,0);
 await page.waitForTimeout(1100);assert.equal(await page.evaluate(()=>AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length),0);
 const resumed=await page.evaluate(async()=>{const r=await AlphaP6Novice.ai.runTurn();return{reason:r.reason,commands:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length,pointers:document.querySelectorAll('[data-ai-pointer]').length};});
 assert.equal(resumed.reason,'turn-ended');assert(resumed.commands>=2);assert.equal(resumed.pointers,0);
 await openP6C(page,'ai-rohen&case=spells',1);await page.evaluate(()=>{AlphaP6Novice.cadence.setTestControls({random:()=>0});window.p6eResetRun=AlphaP6Novice.ai.runTurn();});
 await page.waitForFunction(()=>document.querySelector('[data-ai-pointer]'));await page.evaluate(()=>{applySelectedScenario();setupInitialHands();});
 const reset=await page.evaluate(async()=>({reason:(await p6eResetRun).reason,commands:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length,pointers:document.querySelectorAll('[data-ai-pointer]').length}));
 assert.equal(reset.reason,'cancelled');assert.equal(reset.commands,0);assert.equal(reset.pointers,0);
 await openP6C(page,'ai-rohen&case=favorable',1);
 const generations=await page.evaluate(async()=>{
  const pointer=AlphaP6Novice.pointer,one=new AbortController(),two=new AbortController(),target=()=>document.querySelector('#btnEndTurn'),origin=()=>document.querySelector('.av-j1 .av-portrait');
  const first=pointer.gesture([target],{signal:one.signal,origin,retain:true}).catch(e=>e.name);
  while(!pointer.active)await new Promise(r=>requestAnimationFrame(r));one.abort();
  const next=pointer.gesture([target],{signal:two.signal,origin,retain:true});await first;await next;const visible=pointer.active,count=document.querySelectorAll('[data-ai-pointer]').length;pointer.cancel();return{visible,count,remaining:document.querySelectorAll('[data-ai-pointer]').length};
 });assert(generations.visible);assert.equal(generations.count,1);assert.equal(generations.remaining,0);
 await page.evaluate(()=>{AlphaP6Novice.cadence.setTestControls({random:()=>0});window.p6eGameOverRun=AlphaP6Novice.ai.runTurn();});await page.waitForFunction(()=>document.querySelector('[data-ai-pointer]'));await page.evaluate(()=>gameOver=true);
 const end=await page.evaluate(async()=>({reason:(await p6eGameOverRun).reason,commands:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length,pointers:document.querySelectorAll('[data-ai-pointer]').length}));
 assert.equal(end.reason,'game-finished');assert.equal(end.commands,0);assert.equal(end.pointers,0);
 const result={stopped,resumed,reset,generations,end};fs.writeFileSync(path.join(proof,'ARRET-REPRISE-P6E.json'),JSON.stringify(result,null,2));return result;
}
export async function verifyP6EScrollAndStale(page,proof){
 await openP6C(page,'afflictions&case=assassinat',1);await page.bringToFront();
 await page.evaluate(()=>{window.p6eModal=playCard('S000005',null,{returnActionValidation:true});});await page.locator('.native-choice').first().waitFor();
 const scroll=await page.evaluate(async()=>{
  const {createNovicePointer}=await import('./novice-pointer.js'),events=[],p=createNovicePointer({onEvent:e=>events.push(e)}),list=document.querySelector('.sort-choice-cards'),card=list.querySelector('.native-choice'),origin=()=>document.querySelector('.sort-choice-confirm');
  list.scrollTop=0;window.p6eScrollPoints=[];let sampling=true;const sample=()=>{const n=document.querySelector('[data-ai-pointer]');if(n){const r=n.getBoundingClientRect();p6eScrollPoints.push({time:performance.now(),x:r.x+4,y:r.y+3});}if(sampling)requestAnimationFrame(sample);};requestAnimationFrame(sample);
  const move=p.gesture([()=>card],{origin,retain:true});await new Promise(r=>setTimeout(r,200));list.scrollTop=80;await move;sampling=false;
  const landed=events.findLast(e=>e.phase==='pointer-stop'),bounds=list.getBoundingClientRect().toJSON(),maxJump=Math.max(0,...p6eScrollPoints.slice(1).map((v,i)=>Math.hypot(v.x-p6eScrollPoints[i].x,v.y-p6eScrollPoints[i].y)));p.cancel();
  return{landed,bounds,maxJump,scrollTop:list.scrollTop,samples:p6eScrollPoints};
 });assert(scroll.scrollTop>0);assert(scroll.samples.length>10);assert(scroll.maxJump<150);assert(scroll.landed.point.y>=scroll.bounds.top&&scroll.landed.point.y<=scroll.bounds.bottom);
 await openP6C(page,'ai-rohen&case=favorable',1);
 await page.evaluate(()=>{const n=AlphaP6Novice,a=n.adapter.enumerate().find(a=>a.type==='attack');n.cadence.setTestControls({random:()=>0});window.p6eStaleTarget=a.target;window.p6eStaleAction=n.adapter.execute(a,{signal:new AbortController().signal,token:n.adapter.token()});});
 await page.waitForFunction(()=>AlphaP6Novice.timeline.some(e=>e.phase==='pointer-leg-start'&&e.index===1));
 await page.evaluate(()=>document.querySelector('.fc[data-instance="'+p6eStaleTarget+'"]').remove());
 const stale=await page.evaluate(async()=>({result:await p6eStaleAction,commands:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length,pointers:document.querySelectorAll('[data-ai-pointer]').length}));
 assert.equal(stale.result.reason,'action-became-illegal');assert.equal(stale.commands,0);assert.equal(stale.pointers,0);
 const result={scroll,stale};fs.writeFileSync(path.join(proof,'DEFILEMENT-PEREMPTION-P6E.json'),JSON.stringify(result,null,2));return{scroll:{samples:scroll.samples.length,maxJump:scroll.maxJump,scrollTop:scroll.scrollTop},stale};
}

export async function verifyP6EHumanCancellationAndText(page,proof){
 await openP6C(page,'ai-rohen&case=spells',1);await page.bringToFront();
 const before=await page.evaluate(()=>JSON.stringify({hand:player1.hand,resources:player1.resourceState,board:livingServantCardsForPlayer(player1).map(targetSummary)}));
 let a=await page.locator('.hand-j1 .hc .hc-art').first().boundingBox(),b=await page.locator('#yriaServants .slot').first().boundingBox();
 await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:10});await page.keyboard.press('Escape');await page.mouse.up();
 const cancelled=await page.evaluate(()=>({state:JSON.stringify({hand:player1.hand,resources:player1.resourceState,board:livingServantCardsForPlayer(player1).map(targetSummary)}),ghosts:document.querySelectorAll('.game-card-drag-preview').length,dragging:document.body.classList.contains('dragging-card')}));
 assert.equal(cancelled.state,before);assert.equal(cancelled.ghosts,0);assert(!cancelled.dragging);
 await openP6C(page,'ai-rohen&case=spells',1);await page.evaluate(()=>{window.p6eHumanCommands=0;const original=playCard;playCard=function(...args){p6eHumanCommands++;return original.apply(this,args);};});
 a=await page.locator('.hand-j1 .hc .hc-art').first().boundingBox();b=await page.locator('#yriaServants .slot').first().boundingBox();
 await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:15});await page.mouse.up();await page.waitForTimeout(500);
 const dropped=await page.evaluate(()=>({commands:p6eHumanCommands,hand:player1.hand.length,board:livingServantCardsForPlayer(player1).length,ghosts:document.querySelectorAll('.game-card-drag-preview').length}));assert.equal(dropped.commands,1);assert.equal(dropped.hand,4);assert.equal(dropped.board,1);assert.equal(dropped.ghosts,0);
 await page.evaluate(()=>{const n=document.createElement('input');n.id='p6e-edit-fixture';n.type='text';n.style.cssText='position:fixed;left:450px;top:80px;z-index:150000';document.body.append(n);});
 const input=page.locator('#p6e-edit-fixture');await input.fill('Texte de recette');await input.focus();await page.keyboard.press('Control+A');
 const selected=await input.evaluate(n=>n.selectionStart===0&&n.selectionEnd===n.value.length);assert(selected);await page.keyboard.insertText('Édition P6E');assert.equal(await input.inputValue(),'Édition P6E');await input.evaluate(n=>n.remove());
 const result={cancelled:{unchanged:true,ghosts:cancelled.ghosts,dragging:cancelled.dragging},dropped,textSelection:selected,textEditing:true};fs.writeFileSync(path.join(proof,'GESTE-HUMAIN-CONTROLES.json'),JSON.stringify(result,null,2));return result;
}
