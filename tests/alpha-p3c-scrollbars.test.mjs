import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {firefox} from 'playwright';
const proof=path.resolve(process.env.ALPHA_P3C_PROOF||fs.mkdtempSync('.local/ALPHA-P3C-TEST-')),origin='http://127.0.0.1:4173';
fs.mkdirSync(proof,{recursive:true});fs.mkdirSync(path.join(proof,'tmp'),{recursive:true});
const report={passed:false,errors:[],cursors:[],checks:[]},env={...process.env,TEMP:path.join(proof,'tmp'),TMP:path.join(proof,'tmp')};
const ready=p=>p.waitForFunction(()=>document.body.dataset.ready==='true');
async function snapshot(p){return p.evaluate(async()=>{const {openProfileStorage}=await import('./profiles-indexeddb.js'),s=await openProfileStorage();try{return await s.load();}finally{s.close();}});}
const rail=(p,id)=>p.locator('.settings-scrollbar[aria-controls="'+id+'"]');
const glyph=n=>({width:n.width,height:n.height,hotX:n.hotX,hotY:n.hotY,color:n.colorSha256,mask:n.maskSha256});
async function sync(p,id){await p.waitForFunction(id=>{const n=document.getElementById(id),r=document.querySelector('.settings-scrollbar[aria-controls="'+id+'"]');return r&&!r.hidden&&Math.abs(Number(r.getAttribute('aria-valuenow'))-n.scrollTop)<=1;},id);}
async function native(p,label,locator,dragPoint){
 if(!process.env.ALPHA_P3C_CURSOR_SCRIPT)return;
 const n=locator;await n.scrollIntoViewIfNeeded();const r=await n.boundingBox();const pos=dragPoint||{x:r.x+r.width/2,y:r.y+r.height/2};
 const m=await p.evaluate(()=>({x:mozInnerScreenX,y:mozInnerScreenY}));const result=JSON.parse(execFileSync('powershell.exe',['-NoProfile','-File',process.env.ALPHA_P3C_CURSOR_SCRIPT,'-FirefoxPid',String(report.native.firefoxPid),'-WindowMarker',report.marker,'-X',String(Math.round(pos.x+m.x)),'-Y',String(Math.round(pos.y+m.y)),'-Output',path.join(proof,label+'.png')],{encoding:'utf8',windowsHide:true,env}));report.cursors.push({label,...result});return result;
}
test('P3C défilement local, clavier, pointeur natif, resize et repli',{timeout:180000},async()=>{
 let c;
 try{
  c=await firefox.launchPersistentContext(path.join(proof,'firefox-recette'),{channel:'moz-system',executablePath:'C:/Program Files (x86)/Mozilla Firefox/firefox.exe',headless:false,viewport:null,locale:'fr-FR',env});
  await c.addInitScript(()=>{const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(n,...args){return open.call(this,'recette-p3c-'+n,...args);};});await c.route('**/*',r=>{const u=new URL(r.request().url());return ['http:','https:'].includes(u.protocol)&&u.origin!==origin?r.abort():r.continue();});
  const p=c.pages()[0]||await c.newPage();for(const other of c.pages())if(other!==p)await other.close();p.on('pageerror',e=>report.errors.push(String(e)));await p.goto(origin+'/code/bienvenue.html');await ready(p);
  await p.evaluate(async()=>{const {openProfileStorage}=await import('./profiles-indexeddb.js'),{createProfilesService}=await import('./profiles-core.js'),s=createProfilesService(await openProfileStorage(),await(await fetch('./initial-collection.v1.json')).json());try{let state=await s.createFirstProfile('Défilement P3C');for(let i=1;i<=8;i++)state=await s.createProfile('Profil de recette '+i,state.revision);}finally{s.close();}});
  await p.goto(origin+'/code/parametres.html');await ready(p);const before=await snapshot(p);
  report.marker='P3C-RECETTE-'+process.pid;await p.evaluate(t=>{document.title=t;},report.marker);
  assert(process.env.ALPHA_P3C_NATIVE_SCRIPT,'Use the isolated native Firefox helper');report.native=JSON.parse(execFileSync('powershell.exe',['-NoProfile','-File',process.env.ALPHA_P3C_NATIVE_SCRIPT,'-Marker',report.marker],{encoding:'utf8',windowsHide:true,env}));
  await native(p,'00-focus',p.locator('#return-menu'));await p.keyboard.press('Escape');await p.keyboard.press('Control+0');
  const id=await p.locator('.settings-column').first().getAttribute('id');assert(id);await sync(p,id);const game=p.locator('#'+id),bar=rail(p,id),thumb=bar.locator('.settings-scrollbar-thumb');
  const initial=await game.evaluate(n=>({client:n.clientWidth,scroll:n.scrollHeight,height:n.clientHeight}));assert.equal(await game.evaluate(n=>getComputedStyle(n).scrollbarWidth),'none');
  await p.evaluate(()=>document.fonts.ready);await p.waitForFunction(()=>[...document.images].every(n=>n.complete&&n.naturalWidth>0));await p.screenshot({path:path.join(proof,'01-natif.png')});
  const b=await bar.boundingBox();await bar.click({position:{x:6,y:b.height-8}});await sync(p,id);assert(await game.evaluate(n=>n.scrollTop)>0);
  await bar.focus();await p.keyboard.press('Home');await sync(p,id);assert.equal(await game.evaluate(n=>n.scrollTop),0);
  await game.hover();await p.mouse.wheel(0,180);await p.waitForFunction(id=>document.getElementById(id).scrollTop>100,id);await sync(p,id);
  await bar.focus();await p.keyboard.press('End');await sync(p,id);assert(Math.abs(await game.evaluate(n=>n.scrollHeight-n.clientHeight-n.scrollTop))<=1);await p.keyboard.press('Home');await sync(p,id);
  for(const size of [5,10]){
    await p.locator('#cursor-size').fill(String(size));const expected=size===5?32:52;
    const good=await native(p,'bouton-'+size,p.locator('#return-menu'));if(good)assert.equal(good.width,expected);
    await bar.focus();await p.keyboard.press('Home');await sync(p,id);
    const t=await thumb.boundingBox(),r=await bar.boundingBox();
    const onThumb=await native(p,'poignee-'+size,thumb);if(onThumb)assert.deepEqual(glyph(onThumb),glyph(good));
    const onTrack=await native(p,'piste-'+size,bar,{x:r.x+6,y:r.y+r.height-10});if(onTrack)assert.deepEqual(glyph(onTrack),glyph(good));
    await p.mouse.move(t.x+t.width/2,t.y+t.height/2);await p.mouse.down();assert.equal(await bar.getAttribute('data-dragging'),'true');
    await p.mouse.move(r.x-40,r.y+r.height-5,{steps:8});await sync(p,id);const during=await native(p,'glissement-'+size,game,{x:r.x-40,y:r.y+r.height-5});if(during)assert.deepEqual(glyph(during),glyph(good));assert.equal(await bar.getAttribute('data-dragging'),'true');
    await p.mouse.move(r.x-40,r.y+r.height+150,{steps:5});await p.mouse.up();await sync(p,id);assert(Math.abs(await game.evaluate(n=>n.scrollHeight-n.clientHeight-n.scrollTop))<=1);assert.equal(await bar.getAttribute('data-dragging'),null);
    const atEnd=await thumb.boundingBox();await p.mouse.move(atEnd.x+3,atEnd.y+5);await p.mouse.down();await p.mouse.move(r.x+6,r.y-100,{steps:8});await p.mouse.up();await sync(p,id);assert.equal(await game.evaluate(n=>n.scrollTop),0);
  }
  const last=game.locator('input').last();await last.focus();await p.waitForFunction(id=>document.getElementById(id).scrollTop>0,id);await sync(p,id);const focusBox=await last.boundingBox(),zoneBox=await game.boundingBox();assert(focusBox.y+focusBox.height<=zoneBox.y+zoneBox.height+1);
  for(const id of ['create-profile','choose-profile','delete-profile'])await p.locator('#'+id).evaluate(n=>{n.open=true;});const panelId=await p.locator('.profiles-panel').getAttribute('id');await sync(p,panelId);await p.locator('#profile-list').scrollIntoViewIfNeeded();await sync(p,'profile-list');
  await rail(p,'profile-list').focus();await p.keyboard.press('End');await sync(p,'profile-list');assert(await p.locator('#profile-list').evaluate(n=>n.scrollTop)>0);await p.locator('#profile-list').evaluate(n=>{n.scrollTop=0;});await sync(p,'profile-list');
  await p.locator('#delete-list').scrollIntoViewIfNeeded();await sync(p,'delete-list');await rail(p,'delete-list').focus();await p.keyboard.press('End');await sync(p,'delete-list');
  await rail(p,panelId).focus();await p.keyboard.press('End');await sync(p,panelId);await p.screenshot({path:path.join(proof,'02-profils-ouverts.png')});
  const shortcutsId=await p.locator('.shortcut-list').getAttribute('id');assert(await rail(p,shortcutsId).isHidden());
  await p.setViewportSize({width:1100,height:800});await sync(p,await p.locator('html').getAttribute('id'));const rootId=await p.locator('html').getAttribute('id');await rail(p,rootId).focus();await p.keyboard.press('End');await sync(p,rootId);assert(await p.evaluate(()=>document.scrollingElement.scrollTop)>0);await p.keyboard.press('Home');await sync(p,rootId);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await p.screenshot({path:path.join(proof,'03-etroit.png')});
  await p.locator('#return-menu').click();await p.locator('#decision-dialog').waitFor({state:'visible'});await p.waitForFunction(()=>[...document.querySelectorAll('.settings-scrollbar')].every(n=>n.hidden));await p.keyboard.press('Escape');assert.equal(await p.locator('#cursor-size').inputValue(),'10');assert.deepEqual(await snapshot(p),before,'Le défilement et son initialisation ne sauvegardent rien');
  const fallback=await c.newPage();await fallback.route('**/settings-scrollbars.js',r=>r.abort());await fallback.goto(origin+'/code/parametres.html');await ready(fallback);assert.equal(await fallback.locator('.settings-scrollbar').count(),0);assert.equal(await fallback.locator('.settings-column').first().evaluate(n=>getComputedStyle(n).scrollbarWidth),'thin');assert.deepEqual(await snapshot(fallback),before);await fallback.close();
  const r=rail(p,rootId);await r.focus();await p.keyboard.press('End');await sync(p,rootId);const tt=await r.locator('.settings-scrollbar-thumb').boundingBox();await p.mouse.move(tt.x+3,tt.y+3);await p.mouse.down();await r.dispatchEvent('pointercancel',{pointerId:1});assert.equal(await r.getAttribute('data-dragging'),null);await p.mouse.up();
  await p.mouse.move(tt.x+3,tt.y+3);await p.mouse.down();assert.equal(await r.getAttribute('data-dragging'),'true');await p.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide')));assert.equal(await p.locator('.settings-scrollbar').count(),0);assert.equal(await p.locator('.settings-column').first().evaluate(n=>getComputedStyle(n).scrollbarWidth),'thin');await p.mouse.up();
  assert.deepEqual(report.errors,[]);report.passed=true;report.initial=initial;report.checks=['Colonne piste/poignée et deux extrêmes','Molette/clavier/focus natifs','Deux tailles, vrai curseur bouton/piste/poignée/glissement','Sections/listes Profil et scroll programmatique','Resize, sans débordement, page étroite','Dialogue, annulation et cleanup pagehide','Repli sans module et données inchangées'];
 }finally{await c?.close();fs.writeFileSync(path.join(proof,'resultats.json'),JSON.stringify(report,null,2)+'\n');}
});
