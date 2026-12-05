import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {openP6C} from './alpha-p6c-native.mjs';
export async function verifyP6CCadenceNative(page,proof,{caseName='',turnCount=6,expectCombat=true}={}){
 await openP6C(page,'ai-rohen'+(caseName?'&case='+caseName:''),1);await page.bringToFront();
 const results=[],frames=[],dir=path.join(proof,'FILM-IA-P6C'+(caseName?'-'+caseName:''));fs.mkdirSync(dir,{recursive:true});
 for(let turn=0;turn<turnCount;turn++){
  const sample=turn%2===0?0:1;
  await page.evaluate(sample=>{AlphaP6Novice.cadence.setTestControls({random:()=>sample});window.p6cAiDone=false;window.p6cAiError=null;},sample);
  if(turn===0){
   await page.getByRole('button',{name:'Jouer le tour de l’IA',exact:true}).click();
  }else await page.evaluate(()=>{AlphaP6Novice.ai.runTurn().then(r=>{window.p6cAiResult={reason:r.reason,steps:r.steps};p6cAiDone=true;}).catch(e=>{p6cAiError=String(e);p6cAiDone=true;});});
  const started=Date.now();
  while(Date.now()-started<180000){
   const f=await page.evaluate(()=>({time:performance.now(),done:p6cAiDone||document.querySelector('[data-last-result]')?.dataset.lastResult!=null&&!AlphaP6Novice.ai.running,error:p6cAiError,running:AlphaP6Novice.ai.running,turn:turnSequence,notification:document.querySelector('#notif')?.className,text:document.querySelector('#notif')?.textContent,timeline:AlphaP6Novice.timeline.slice(-3)}));
   const image=String(frames.length).padStart(4,'0')+'.jpg';await page.screenshot({path:path.join(dir,image),type:'jpeg',quality:55});frames.push({sample,image,...f});
   if(f.error)throw Error(f.error);if(!f.running&&(f.done||turn===0))break;
   await new Promise(r=>setTimeout(r,150));
  }
  const row=await page.evaluate(()=>({turn:turnSequence,currentPlayer,gameOver,scale:AlphaP6Presentation.scale,timeline:[...AlphaP6Novice.timeline],presentation:[...AlphaP6Presentation.trace],journal:structuredClone(AlphaP6Novice.ai.journal),running:AlphaP6Novice.ai.running}));
  assert(!row.running,'AI technical budget did not hang');assert.equal(row.scale,1);assert.equal(row.currentPlayer,'player2');
  results.push(row);fs.writeFileSync(path.join(dir,'MEASURES.json'),JSON.stringify({results,frames},null,2));
  if(turn<turnCount-1)await page.evaluate(()=>endTurn());
 }
 const last=results.at(-1),plays=last.timeline.filter(e=>e.phase==='card-first-visible'),intervals=[];
 assert(plays.length>=5);
 // P6D explicitly permits abstention; historical P6C callers still require a combat witness.
 if(expectCombat)assert(last.journal.some(e=>e.action?.type==='attack'||e.action?.type==='avatar'));
 else assert(last.journal.some(e=>e.action?.type==='end-turn'&&e.alternatives?.every(a=>Number(a.score)<=Number(e.action.score))),'abstention competes with the actual current legal candidates');
 for(const card of plays){
  const delay=last.timeline.filter(e=>e.phase==='cadence-end'&&e.turn===card.turn&&e.time<=card.time).at(-1),settled=last.timeline.filter(e=>e.phase==='presentation-settled'&&e.turn===card.turn&&e.time<=delay.time).at(-1);
  assert(delay&&settled);const elapsed=card.time-settled.time;
  assert(elapsed>=delay.milliseconds,'visible next card waited at least the drawn delay');
  assert(delay.milliseconds>=1000&&delay.milliseconds<=2500);
  intervals.push({cardId:card.cardId,turn:card.turn,drawn:delay.milliseconds,elapsed,actionId:card.actionId});
  const turnStage=last.presentation.filter(e=>e.phase==='announcement-end'&&e.stage==='turn'&&e.turn===card.turn&&e.player==='player1').at(-1);assert(turnStage&&turnStage.time<card.time);
  if(card.turn>1){const draw=last.presentation.filter(e=>e.phase==='announcement-end'&&e.stage==='draw'&&e.turn===card.turn&&e.player==='player1').at(-1);assert(draw&&draw.time<card.time);}
 }
 assert(intervals.some(i=>i.drawn===1000)&&intervals.some(i=>i.drawn===2500));
 if(caseName==='spells'){assert(last.journal.filter(e=>e.action?.id==='S000063'&&e.result?.success).length>=3);assert(last.journal.filter(e=>e.action?.type==='play'&&e.action.id.startsWith('H')).length>=2);}
 fs.writeFileSync(path.join(dir,'ACCEPTANCE.json'),JSON.stringify({turns:results.length,intervals,frames:frames.length},null,2));
 // Cancellation during the cadence and reset, followed by a fresh native turn.
 await page.evaluate(()=>endTurn());
 const cancelled=await page.evaluate(async()=>{AlphaP6Novice.cadence.setTestControls({random:()=>1});const before=AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length;const run=AlphaP6Novice.ai.runTurn();AlphaP6Novice.cancel();const result=await run;return{reason:result.reason,before,after:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length};});
 assert.equal(cancelled.reason,'cancelled');assert.equal(cancelled.before,cancelled.after);
 const reset=await page.evaluate(async()=>{const before=AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length,run=AlphaP6Novice.ai.runTurn();applySelectedScenario();setupInitialHands();const stopped=await run;await AlphaP6PresentationCore.delay(2600);return{reason:stopped.reason,before,after:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length};});
 assert.equal(reset.reason,'cancelled');assert.equal(reset.before,reset.after);
 await openP6C(page,'ai-rohen'+(caseName?'&case='+caseName:''),1);
 const newGame=await page.evaluate(async()=>{const before=AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length,run=AlphaP6Novice.ai.runTurn();setupInitialHands();const stopped=await run;await AlphaP6PresentationCore.delay(2600);return{reason:stopped.reason,before,after:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start').length};});assert.equal(newGame.reason,'cancelled');assert.equal(newGame.before,newGame.after);
 return{turns:results.length,intervals,frames:frames.length,cancelled,reset,newGame};
}

export async function verifyP6CTurnBarrierFilm(page,proof){
 await openP6C(page,'ai-rohen',1);await page.bringToFront();
 await page.evaluate(async()=>{AlphaP6Novice.cadence.setTestControls({random:()=>0});await AlphaP6Novice.ai.runTurn();});
 const targetTurn=await page.evaluate(()=>turnSequence+1),dir=path.join(proof,'FILM-BARRIERE-ANNONCES');fs.mkdirSync(dir,{recursive:true});
 await page.evaluate(()=>{window.p6cBarrierDone=false;window.p6cBarrierError=null;window.p6cBarrierStarted=false;window.p6cStartedDuringTransition=false;window.p6cTransition=endTurn();});
 const frames=[],began=Date.now();
 while(Date.now()-began<60000){
  const row=await page.evaluate(()=>{
   if(!p6cBarrierStarted&&currentPlayer==='player1'&&turnTransitionInProgress){
    p6cBarrierStarted=true;p6cStartedDuringTransition=true;
    AlphaP6Novice.ai.runTurn().then(()=>p6cBarrierDone=true).catch(e=>{p6cBarrierError=String(e);p6cBarrierDone=true;});
   }
   const n=document.querySelector('#notif'),s=getComputedStyle(n);
   return{time:performance.now(),turn:turnSequence,text:n.textContent,show:n.classList.contains('show'),opacity:Number(s.opacity),done:p6cBarrierDone,error:p6cBarrierError,started:p6cBarrierStarted,transition:turnTransitionInProgress};
  });
  const image=String(frames.length).padStart(4,'0')+'.jpg';await page.screenshot({path:path.join(dir,image),type:'jpeg',quality:65});frames.push({...row,image});
  if(row.error)throw Error(row.error);if(row.done)break;await new Promise(r=>setTimeout(r,100));
 }
 const result=await page.evaluate(()=>({normal:AlphaP6Presentation.scale,startedDuringTransition:p6cStartedDuringTransition,done:p6cBarrierDone,timeline:[...AlphaP6Novice.timeline],presentation:[...AlphaP6Presentation.trace]}));
 fs.writeFileSync(path.join(dir,'FILM.json'),JSON.stringify({targetTurn,frames,result},null,2));
 assert.equal(result.normal,1);assert(result.done&&result.startedDuringTransition);
 const visible=frames.filter(f=>f.turn===targetTurn&&f.show&&f.opacity>.2),turnAnnouncement=visible.filter(f=>/tour/i.test(f.text)),drawAnnouncement=visible.filter(f=>/pioche/i.test(f.text));
 assert(turnAnnouncement.length>=2);assert(drawAnnouncement.length>=2);
 const first=result.timeline.find(e=>e.phase==='card-first-visible'&&e.turn===targetTurn),ends=result.presentation.filter(e=>e.phase==='announcement-end'&&e.turn===targetTurn&&e.player==='player1');
 assert(first);assert(ends.some(e=>e.stage==='turn')&&ends.some(e=>e.stage==='draw'));assert(first.time-Math.max(...ends.map(e=>e.time))>=1000);
 return{frames:frames.length,targetTurn,turnFrames:turnAnnouncement.length,drawFrames:drawAnnouncement.length,firstCard:first.time,announcementsEnd:ends.map(e=>({stage:e.stage,time:e.time})),engine:result.timeline.filter(e=>e.phase.startsWith('engine-resolution')).length,startedDuringTransition:result.startedDuringTransition};
}

export async function verifyP6CSkippedTurn(page,proof){
 await openP6C(page,'ai-rohen',1);await page.bringToFront();
 await page.evaluate(async()=>{AlphaP6Novice.cadence.setTestControls({random:()=>0});await AlphaP6Novice.ai.runTurn();player1.batch03SkipNextTurn={sourceCardId:'p6c-skip-turn-witness'};window.p6cSkipTransition=endTurn();});
 await page.waitForFunction(()=>currentPlayer==='player1'&&turnTransitionInProgress,null,{polling:25});
 const skippedTurn=await page.evaluate(()=>{window.p6cSkipRun=AlphaP6Novice.ai.runTurn();return turnSequence;});
 await page.evaluate(()=>p6cSkipTransition);
 await page.waitForFunction(()=>!AlphaP6Novice.ai.running,null,{timeout:10000});
 const result=await page.evaluate(async skippedTurn=>({result:await p6cSkipRun,currentPlayer,turn:turnSequence,running:AlphaP6Novice.ai.running,actions:AlphaP6Novice.timeline.filter(e=>e.phase==='action-start'&&e.turn===skippedTurn),gate:AlphaP6Turns.snapshot(player2)}),skippedTurn);
 assert.equal(result.result.reason,'stale-turn');assert.equal(result.running,false);assert.equal(result.currentPlayer,'player2');assert.equal(result.actions.length,0);assert(result.gate.ready);
 fs.writeFileSync(path.join(proof,'APRES-TOUR-PASSE.json'),JSON.stringify(result,null,2));return result;
}
