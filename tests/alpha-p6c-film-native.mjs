import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {openP6C} from './alpha-p6c-native.mjs';
export async function filmP6C(page,proof,name,scenario,start,{minimum=3000,maximum=30000,interval=100}={}){
 await openP6C(page,scenario,1);await page.bringToFront();
 const collapse=page.locator('[data-testid="test-resource-panel-collapse"]');if(await collapse.count())await collapse.click();
 await page.evaluate(()=>{window.p6cFilmDone=false;window.p6cFilmError=null;});
 const directory=path.join(proof,name);fs.mkdirSync(directory,{recursive:true});
 const started=Date.now(),frames=[];
 await page.screenshot({path:path.join(directory,'before.jpg'),type:'jpeg',quality:65});
 await page.evaluate(start);
 while(Date.now()-started<maximum){
  const elapsed=Date.now()-started;
  const sample=await page.evaluate(()=>{
   const q=AlphaP6Presentation,carrier=document.querySelector('.fc[data-player="player1"][data-id="H000001"]'),s=carrier&&getComputedStyle(carrier);
   return{time:performance.now(),scale:q.scale,done:p6cFilmDone,error:p6cFilmError,trace:q.trace.slice(-6),
    group:[...document.querySelectorAll('[data-tear-group-card]')].filter(n=>getComputedStyle(n).visibility!=='hidden').map(n=>({index:n.dataset.tearGroupCard,rect:n.getBoundingClientRect().toJSON(),face:n.visualContent.firstElementChild.getBoundingClientRect().toJSON()})),
    union:[...document.querySelectorAll('[data-tear-group-halo]')].map(n=>({rect:n.getBoundingClientRect().toJSON(),opacity:getComputedStyle(n).opacity,rectangles:n.querySelectorAll('rect').length})),
    lights:[...document.querySelectorAll('[data-tear-light]')].map(n=>({opacity:getComputedStyle(n).opacity,rect:n.getBoundingClientRect().toJSON(),parent:n.closest('.hc')?.dataset.id})),
    carrier:s?{shadow:s.boxShadow,filter:s.filter,animation:s.animationName,rect:carrier.getBoundingClientRect().toJSON()}:null,
    heals:[...document.querySelectorAll('.heal-glow')].map(n=>({duration:getComputedStyle(n).animationDuration,easing:getComputedStyle(n).animationTimingFunction,opacity:getComputedStyle(n).opacity,round:getComputedStyle(n.parentElement).borderRadius,rect:n.getBoundingClientRect().toJSON()})),
    deck:(()=>{const stack=q.zone(player1,'deckBack'),n=stack?.querySelector('.deck-layer:last-child')||stack,s=n&&getComputedStyle(n),r=n?.getBoundingClientRect();return n?{shadow:s.boxShadow,rect:r.toJSON(),cover:document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).slice(0,4).map(n=>n.id||n.className)}:null;})(),
    message:document.querySelector('.p6-presentation-message')?.textContent};
  });
  const image=String(frames.length).padStart(4,'0')+'.jpg';await page.screenshot({path:path.join(directory,image),type:'jpeg',quality:65});frames.push({elapsed,image,...sample});
  if(sample.error)throw Error(sample.error);
  if(sample.done&&elapsed>=minimum)break;
  await new Promise(r=>setTimeout(r,interval));
 }
 const result=await page.evaluate(()=>({done:p6cFilmDone,error:p6cFilmError,trace:[...AlphaP6Presentation.trace]}));
 const report={name,scenario,normal:true,frames,result,started,ended:Date.now()};
 fs.writeFileSync(path.join(directory,'FILM.json'),JSON.stringify(report,null,2));
 assert(frames.every(f=>f.scale===1));assert(result.done,name+' completed at normal speed');
 return report;
}
export async function filmRing(page,proof){
 const film=await filmP6C(page,proof,'FILM-ANNEAU','shadow',()=>{window.p6cTask=playCard('S000069',null,{selectedTargetIds:[findBoardCard(player1,'H000001').dataset.instance],returnActionValidation:true}).then(()=>p6cFilmDone=true).catch(e=>p6cFilmError=String(e));},{minimum:10000});
 const cycles=film.frames.filter(f=>f.carrier?.animation.includes('batch04PassiveGlow'));assert(cycles.length>10);
 assert(new Set(cycles.map(f=>f.carrier.filter)).size>5);assert(cycles.at(-1).time-cycles[0].time>5600);
 return{frames:film.frames.length,cycles:cycles.length,normalDuration:film.ended-film.started};
}
export async function filmHealing(page,proof){
 const film=await filmP6C(page,proof,'FILM-SOIN','shan',()=>{applyHeal(findBoardCard(player1,'H000001'),1);batch09HealAvatar(player1,2);AlphaP6Presentation.drain().then(()=>p6cFilmDone=true).catch(e=>p6cFilmError=String(e));},{minimum:2600,maximum:7000});
 const both=film.frames.filter(f=>f.heals.length===2);assert(both.length>=4);assert(both.every(f=>f.heals.every(h=>h.duration==='2.2s'&&h.easing==='ease-in-out')));
 const begins=film.result.trace.filter(e=>e.phase==='heal-start'),ends=film.result.trace.filter(e=>e.phase==='heal-end');assert.equal(begins.length,2);assert.equal(ends.length,2);
 for(const e of ends){const b=begins.find(b=>b.circular===e.circular);assert.equal(b.duration,2200);assert(e.time-b.time>=2190&&e.time-b.time<2500);}
 assert(film.frames.at(-1).heals.length===0);return{frames:film.frames.length,begins,ends};
}
export async function filmTears(page,proof,branch){
 const film=await filmP6C(page,proof,'FILM-LARMES-'+branch+'-FINAL','zerbite-'+branch,()=>{playCard('H000037',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true}).then(()=>p6cFilmDone=true).catch(e=>p6cFilmError=String(e));},{maximum:45000,minimum:4000});
 const group=film.frames.filter(f=>f.group.length===5&&f.union.length===1);assert(group.length>=1);assert(group.every(f=>f.union[0].rectangles===5));
 for(const frame of group)for(const card of frame.group)for(const key of ['x','y','width','height'])assert(Math.abs(card.rect[key]-card.face[key])<1,'group mask and rendered card '+key);
 const light=film.frames.filter(f=>f.lights.some(l=>Number(l.opacity)>.8));assert(light.length>=2);
 assert(film.result.trace.filter(e=>e.phase==='start'&&e.event==='zerbite-source').every(e=>e.tone==='hum'));
 assert.equal(film.result.trace.filter(e=>e.phase==='group-visible').length,1);
 const deck=film.frames.filter(f=>f.deck?.shadow.includes('180, 90, 255'));
 assert(deck.length>=1,'real receiving deck has a visible violet pulse');assert(deck.every(f=>!f.deck.cover.some(v=>String(v).includes('test-resource-panel'))));
 return{branch,frames:film.frames.length,groupFrames:group.length,lightFrames:light.length,duration:film.ended-film.started};
}
