import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
export async function filmP6B(page,proof,{labels=null,folder='films',reportName='FILMS-NORMAUX.json'}={}){
 const films=[];
 for(const[label,scenario,id,target]of [
  ['F','alpha-p6-winds','EDB000016',null],['H','alpha-p6-sun','EN000013',null],
  ['I','alpha-p6-shadow','S000069','H000001'],['J','alpha-p6-zerbite-choc','H000037',null],
  ['K','alpha-p6-zerbite-secours','H000037',null],['L','alpha-p6-zerbite-quete','H000037',null],
  ['M','alpha-p6-treachery','S000071','H000018'],['G','alpha-p6-shan',null,null],['AI','alpha-p6-ai-rohen',null,null]].filter(row=>!labels||labels.includes(row[0]))){
  await page.setViewportSize({width:1920,height:label==='K'||label==='M'?900:947});
  await page.bringToFront();await page.goto('http://127.0.0.1:4173/code/partie-test-1.html?scenario='+scenario,{waitUntil:'load'});
  await page.waitForFunction(()=>window.AlphaP6Presentation&&document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress,null,{polling:100});
  await page.evaluate(()=>document.fonts.ready);
  if(await page.locator('[data-testid="test-resource-panel-collapse"]').count())await page.locator('[data-testid="test-resource-panel-collapse"]').click();
  if(label==='AI')await page.waitForFunction(()=>window.AlphaP6Novice);
  const dir=path.join(proof,folder,label);fs.mkdirSync(dir,{recursive:true});
  await page.evaluate(({label,id,target})=>{
   window.p6FilmStatus={done:false};
   window.p6FilmTask=(async()=>{
    const q=AlphaP6Presentation;if(q.scale!==1)throw Error('Normal-speed proof must not use test acceleration');
    q.close();const before={hand:[...player1.hand],enemyHand:[...player2.hand],deck:player1.drawPile.length};
    let result=null;
    if(id){const fc=target?findBoardCard(label==='I'?player1:player2,target):null;result=await playCard(id,CARDS_DATA[id].type==='Serviteur'?qs(playerZoneSelector(player1,'servants')).querySelector('.slot'):null,{returnActionValidation:true,...(fc?{selectedTargetIds:[fc.dataset.instance]}:{})});if(!result.success)throw Error('Play failed '+JSON.stringify(result));}
    if(label==='F')await applyDamage(findBoardCard(player1,'EDB000016'),100);
    if(label==='H')await playCard('S000068',null,{selectedTargetIds:[findBoardCard(player2,'H000005').dataset.instance],returnActionValidation:true});
    if(label==='I'){await applyDamage(findBoardCard(player1,'H000001'),100);await applyDamage(findBoardCard(player1,'DIV000021'),100);}
    if(label==='J')await playCard('S000065',null,{returnActionValidation:true});
    if(label==='K'){await playCard('S000066',null,{returnActionValidation:true});await applyDamage(findBoardCard(player1,'H000037'),100);}
    if(label==='L')await playCard('S000067',null,{returnActionValidation:true});
    if(label==='G')batch09HealAvatar(player1,2);
    if(label==='AI'){await AlphaP6Novice.ai.runTurn();await endTurn();await AlphaP6Novice.ai.runTurn();}
    await q.drain();
    window.p6FilmStatus={done:true,result,before,trace:q.trace,aiTimeline:window.AlphaP6Novice?.timeline,scale:q.scale,ghosts:document.querySelectorAll('.p6-presentation-visual,.p6-presentation-message').length};
   })().catch(error=>{window.p6FilmStatus={done:true,error:String(error.stack)};});
  },{label,id,target});
  const started=Date.now(),frames=[];let status;
  do{
   const name=String(frames.length).padStart(4,'0')+'.jpg',time=Date.now()-started;
   await page.screenshot({path:path.join(dir,name),type:'jpeg',quality:78});frames.push({name,time});
   if(label==='F'&&await page.locator('#supply-select-confirm').count()){
    const item=page.locator('.sort-choice-overlay .sort-choice-item[data-idx="0"]');if(await item.count()){await item.click();await page.locator('#supply-select-confirm').click();}
   }
   status=await page.evaluate(()=>window.p6FilmStatus);
   if(Date.now()-started>90000)throw Error('Bounded normal-speed film timeout '+label);
   if(!status.done)await new Promise(r=>setTimeout(r,150));
  }while(!status.done);
  fs.writeFileSync(path.join(dir,'FILM.json'),JSON.stringify({label,scenario,width:1920,height:page.viewportSize().height,elapsed:Date.now()-started,frames,status},null,2));
  assert(!status.error,status.error);assert.equal(status.scale,1);assert.equal(status.ghosts,0);
  const film={label,scenario,frames:frames.length,elapsed:Date.now()-started,events:status.trace.filter(e=>e.phase==='start').map(e=>({label:e.label,event:e.event,text:e.text,time:e.time,duration:e.duration}))};films.push(film);
  fs.writeFileSync(path.join(proof,reportName),JSON.stringify(films,null,2));
 }
 return films;
}
