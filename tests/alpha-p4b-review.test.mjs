import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {firefox} from 'playwright';
import {factionIcon} from '../code/collection-renderer.js';

const catalogue=JSON.parse(fs.readFileSync('code/collection-catalogue.json'));
const editorial=JSON.parse(fs.readFileSync('code/avatar-editorial.v1.json'));
const ids=Array.from({length:14},(_,i)=>'AV'+String(i+1).padStart(6,'0'));
const proof=path.resolve(process.env.ALPHA_P4B_PROOF||fs.readFileSync('.local/ALPHA-P4B-ACTIVE.txt','utf8').trim());
const origin='http://127.0.0.1:4173';
const report={checks:[],screens:[],errors:[]};
const ready=p=>p.waitForFunction(()=>document.body.dataset.ready==='true');
const snapshot=p=>p.evaluate(async()=>{const {openProfileStorage}=await import('./profiles-indexeddb.js');const s=await openProfileStorage();try{return await s.load();}finally{s.close();}});
async function shot(p,name){await p.waitForFunction(()=>[...document.images].every(i=>i.complete));await p.screenshot({path:path.join(proof,name+'.png')});report.screens.push(name+'.png');}
const overlap=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
// Core preserves wording while normalising apostrophes and French nonbreaking spaces.
const typography=s=>s.replace(/[’]/g,"'").replace(/\u00a0|\u202f/g,' ');

test('P4B sources, identité des 14 fiches et chemins locaux de faction',()=>{
  assert.deepEqual(Object.keys(editorial.avatars),ids);
  for(const id of ids){const entry=editorial.avatars[id],card=catalogue.cards.find(c=>c.id===id);assert.equal(typography(entry.name).toLocaleLowerCase('fr'),typography(card.name).toLocaleLowerCase('fr'),id);for(const field of ['ability','strategy','story'])assert(entry[field].length&&entry[field].every(s=>s.trim().length>20),id+' '+field);assert.equal(entry.sourcePage,id==='AV000013'?14:id==='AV000014'?13:Number(id.slice(2)));}
  assert.equal(editorial.avatars.AV000012.ability.join(' '),'Pendant toute la partie, les états négatifs que vous infligez aux serviteurs adverses durent 1 tour de plus que la normale.');
  assert.match(editorial.avatars.AV000009.ability.join(' '),/elfes noirs/);
  assert.match(fs.readFileSync('docs/ALPHA_ZAHAAR_DURATION_DEBT.md','utf8'),/pas réalisé dans P4B/i);
  for(const card of catalogue.cards){const icon=factionIcon(card);if(icon)assert(fs.existsSync(path.resolve('code',icon)),card.id+' '+icon);if(card.type==='Sort'&&!card.fico)assert.equal(icon,'../assets/icones/FCT00000RDM.png');}
  assert.equal(catalogue.cards.length,352);assert.equal(catalogue.cards.filter(c=>c.obtainability==='OBTAINABLE').length,320);
});

test('P4B Firefox : rendu, fermeture, galeries et consultation sans écriture',{timeout:300000},async t=>{
  let context;
  async function group(name,fn){let failure;await t.test(name,async()=>{try{await fn();}catch(error){failure=error;console.error(error);throw error;}});if(failure)throw failure;}
  try{
    context=await firefox.launchPersistentContext(path.join(proof,'firefox-p4b-tests-'+Date.now()),{channel:'moz-system',executablePath:'C:/Program Files (x86)/Mozilla Firefox/firefox.exe',headless:false,viewport:{width:1920,height:947},locale:'fr-FR'});
    await context.addInitScript(()=>{const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...args){return open.call(this,'p4b-review-isolated-'+name,...args);};});
    await context.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    const p=context.pages()[0];p.setDefaultTimeout(10000);p.on('pageerror',e=>report.errors.push(String(e)));
    await p.goto(origin+'/code/collection-catalogue.json');
    await p.evaluate(async()=>{const {openProfileStorage}=await import('./profiles-indexeddb.js'),{createProfilesService}=await import('./profiles-core.js');const s=createProfilesService(await openProfileStorage(),await(await fetch('./initial-collection.v1.json')).json());try{await s.createFirstProfile('P4B — dotation réelle isolée');}finally{s.close();}});
    await p.goto(origin+'/code/collection.html');await ready(p);await p.keyboard.press('Control+0');
    const realBefore=await snapshot(p);

    await group('cartes haute définition, ressources, liées, icônes et clic consommé',async()=>{
      assert.equal(await p.locator('#collection-count').innerText(),'63 / 320 CARTES OBTENABLES');
      assert.equal(await p.locator('#collection-count').evaluate(n=>getComputedStyle(n).textTransform),'uppercase');
      assert(!(await p.locator('.collection-filters').innerText()).includes('Les coûts spéciaux restent distincts.'));
      const corpus=['R000014','B000005','EDB000014','S000019','S000011','S000062'];
      for(const id of corpus){
        await p.locator('#search').fill(id);const source=p.locator(`#cards-grid .ccard[data-card-id="${id}"]`);await source.click();
        await p.waitForFunction(()=>[...document.querySelectorAll('#card-detail img')].every(i=>i.complete));
        const metrics=await p.evaluate(()=>{const box=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};const card=document.querySelector('.detail-card'),frame=card.querySelector('.ccard-frame'),art=card.querySelector('.ccard-art'),infos=document.querySelector('.detail-infos');return {frame:box(frame),close:box(card.querySelector('.detail-close')),infos:infos&&box(infos),natural:[art.naturalWidth,art.naturalHeight],transform:getComputedStyle(frame).transform,filter:getComputedStyle(frame).filter,font:parseFloat(getComputedStyle(card.querySelector('.ccard-desc-inner p')).fontSize),missingImages:[...document.querySelectorAll('#card-detail img')].filter(i=>!i.naturalWidth).map(i=>i.src),resources:[...document.querySelectorAll('#card-detail .ccard-res')].map(n=>({group:box(n),image:box(n.querySelector('img')),number:n.querySelector('span')&&box(n.querySelector('span'))})),linked:[...document.querySelectorAll('.detail-related button')].map(n=>({button:box(n),frame:box(n.querySelector('.ccard-frame')),transform:getComputedStyle(n.querySelector('.ccard')).transform})),faction:card.querySelector('.ccard-faction-ico')?.src};});
        assert.deepEqual(metrics.missingImages,[],id);assert(metrics.natural[0]>=1024,id);assert.equal(metrics.transform,'none');assert.equal(metrics.filter,'none');assert(metrics.font>=14);assert(metrics.close.x>=metrics.frame.x+metrics.frame.width-35&&metrics.close.x<=metrics.frame.x+metrics.frame.width);
        if(metrics.infos){assert(Math.abs(metrics.infos.y-metrics.frame.y)<6);assert(!overlap(metrics.infos,metrics.frame));}
        for(const r of metrics.resources){assert(Math.abs(r.group.width-r.image.width)<.2);if(r.number){assert(Math.abs(r.number.x+r.number.width/2-r.image.x-r.image.width/2)<1);assert(Math.abs(r.number.y+r.number.height/2-r.image.y-r.image.height/2)<1);}}
        for(const r of metrics.linked){assert.equal(r.transform,'none');assert(r.frame.x>=r.button.x-5&&r.frame.x+r.frame.width<=r.button.x+r.button.width+5);assert(r.frame.y+r.frame.height<=r.button.y+r.button.height);}
        if(['S000019','S000062'].includes(id))assert(metrics.faction.endsWith('/assets/icones/FCT00000RDM.png'));
        await p.locator('.detail-card .ccard-name').click();assert(await p.locator('#card-layer').isVisible());
        await p.locator('#card-layer').click({position:{x:4,y:4},button:'right'});assert(await p.locator('#card-layer').isVisible());await p.keyboard.press('Escape');
        if(await p.locator('#card-layer').isHidden())await source.click();
        if(id==='B000005'){await p.locator('.detail-related button').first().click();assert.equal(await p.locator('.detail-card .ccard').getAttribute('data-card-id'),'B000004');await p.keyboard.press('Escape');assert(await source.evaluate(n=>n===document.activeElement));await source.click();}
        await p.locator('#card-layer').click({position:{x:4,y:4}});assert(await p.locator('#card-layer').isHidden());assert(await source.evaluate(n=>n===document.activeElement));
      }
      await p.locator('#search').fill('R000014');await p.locator('#cards-grid .ccard').click();await p.locator('.detail-close').click();assert(await p.locator('#card-layer').isHidden());assert.deepEqual(await snapshot(p),realBefore);
      report.checks.push('Corpus six cartes : source haute définition, 14px, icônes chargées, ressources centrées, liées entières ; clic interne/droit/lié, fermeture consommée, Escape/croix/focus');
    });

    async function avatarGeometry(selector){
      await p.waitForFunction(selector=>[...document.querySelectorAll(selector+' img')].every(i=>i.complete),selector);
      const data=await p.locator(selector).evaluateAll(nodes=>nodes.map(n=>{const b=n.querySelector('.avatar-artbox'),r=b.getBoundingClientRect(),s=getComputedStyle(b),i=b.querySelector('img');return {id:n.dataset.id||n.dataset.avatarId,x:r.x,y:r.y,width:r.width,height:r.height,border:parseFloat(s.borderLeftWidth),color:s.borderLeftColor,src:i.src,natural:i.naturalWidth,fit:getComputedStyle(i).objectFit};}));
      assert.deepEqual(data.map(x=>x.id),ids);for(const a of data){assert.equal(a.width,128);assert(Math.abs(a.height/a.width-16/9)<.001);assert.equal(a.border,2);assert(a.natural>0,a.id);if(['AV000001','AV000002'].includes(a.id))assert.equal(a.color,'rgb(176, 148, 66)');}
      const rows=new Map();for(const a of data){const key=Math.round(a.y);rows.set(key,(rows.get(key)||0)+1);}assert([...rows.values()].every(n=>n<=7));return {data,rows:[...rows.values()]};
    }
    await group('dotation réelle : ordre et silhouette, droits, épinglage et état inchangé',async()=>{
      await p.locator('#search').fill('');await p.locator('#avatar-mode').click();const geometry=await avatarGeometry('#cards-grid .avatar-tile');assert.deepEqual(geometry.rows,[7,7]);assert(geometry.data.slice(2).every(x=>x.src.includes('avatars-silhouettes')&&x.fit==='contain'));
      await p.locator('#search').hover();await shot(p,'06-avatars-dotation-reelle-sans-infobulle');
      await p.locator('.avatar-tile[data-avatar-id="AV000001"]').click();await shot(p,'07-avatars-dotation-reelle-1920x947');
      await p.locator('.avatar-tile[data-avatar-id="AV000007"]').hover();assert.equal(await p.locator('#avatar-tooltips').getAttribute('data-avatar-id'),'AV000001');await p.keyboard.press('Escape');
      await p.locator('.avatar-tile[data-avatar-id="AV000003"]').click();assert.equal(await p.locator('#avatar-tooltips .avatar-tip').count(),4);assert.equal((await p.locator('#avatar-tooltips').innerText()).match(/Inconnue/g).length,3);assert.equal(await p.locator('#avatar-tooltips .avatar-official').count(),0);await p.keyboard.press('Escape');
      await p.locator('[data-possession="owned"]').click();assert.deepEqual(await p.locator('.avatar-tile').evaluateAll(ns=>ns.map(n=>n.dataset.avatarId)),ids.slice(0,2));
      await p.locator('#search').hover();await shot(p,'07b-deux-avatars-possedes');
      await p.locator('#sort').selectOption('faction');assert.deepEqual(await p.locator('.avatar-tile').evaluateAll(ns=>ns.map(n=>n.dataset.avatarId)),ids.slice(0,2));
      await p.locator('#possession [data-possession="all"]').click();
      await p.locator('.deck-slot.free').first().click();await p.locator('#deck-avatar').click();const g=await avatarGeometry('#gallery-grid .avatar-choice');assert.deepEqual(g.rows,[7,7]);await shot(p,'08-galerie-dotation-reelle-1920x947');
      await p.locator('#gallery-grid [data-id="AV000003"]').click();assert.equal(await p.locator('#deck-avatar img').getAttribute('alt'),'Rohen Tahir');await p.locator('#gallery-grid [data-id="AV000002"]').click();assert.equal(await p.locator('#deck-avatar img').getAttribute('alt'),'Le Sombre');
      await p.locator('#close-gallery').click();await p.locator('#close-edit').click();await p.locator('#message-confirm').click();assert.deepEqual(await snapshot(p),realBefore);
      report.checks.push('Dotation réelle : 2 portraits, 12 silhouettes, deux lignes de sept identiques 9:16 / bordure2px ; verrouillage, tri et épinglage ; choix provisoire puis abandon sans écriture/historique');
    });

    // Rights and deck below exist only in this isolated recipe, never in the real grant.
    await p.goto(origin+'/code/collection-catalogue.json');
    await p.evaluate(async ids=>{const {openProfileStorage}=await import('./profiles-indexeddb.js'),s=await openProfileStorage();const old=await s.load(),fixture=await(await fetch('../tests/fixtures/alpha-p4-yria-invalid.json')).json();await s.update(v=>{const profile=v.profiles[0];profile.name='P4B — fixture éditoriale 14 avatars';profile.avatars=[...ids];profile.deckSchemaVersion=1;profile.deckSequence=1;profile.decks=[{...fixture,name:'Deck de recette — casse Conservée',deckId:'p4b-fixture',profileId:profile.profileId,creationNumber:1}];return v;},old.revision);s.close();},ids);
    await p.goto(origin+'/code/collection.html');await ready(p);const fixtureBefore=await snapshot(p);
    await group('14 textes complets dont Zahaar, longs récits accessibles, aucun déverrouillage réel',async()=>{
      await p.locator('#avatar-mode').click();
      await avatarGeometry('#cards-grid .avatar-tile');await p.locator('#search').hover();await shot(p,'09-avatars-fixture14-sans-infobulle');
      for(const id of ids){
        const tile=p.locator(`.avatar-tile[data-avatar-id="${id}"]`);await tile.click();const portal=p.locator('#avatar-tooltips');assert.equal(await portal.locator('.avatar-tip').count(),3);
        for(const field of ['ability','strategy','story'])assert.deepEqual((await portal.locator(`[data-editorial-field="${field}"]`).allTextContents()).map(typography),editorial.avatars[id][field].map(typography),id+' '+field);
        assert.equal(await portal.locator('.avatar-story p').first().evaluate(n=>getComputedStyle(n).fontStyle),'italic');
        const r=await portal.boundingBox(),a=await tile.boundingBox();assert(r.x>=205&&r.x+r.width<=1440);assert(r.y>=65&&r.y+r.height<=947);assert(!overlap(r,a),id+' portal must not cover its portrait');
        await portal.evaluate(n=>n.scrollTop=n.scrollHeight);assert(await portal.locator('.avatar-story p').last().evaluate(n=>{const r=n.getBoundingClientRect(),p=n.closest('#avatar-tooltips').getBoundingClientRect();return r.bottom<=p.bottom+1;}));
        if(['AV000012','AV000013','AV000014'].includes(id))await shot(p,'09-fiche-'+id+'-fixture');await p.keyboard.press('Escape');
      }
      await p.locator('.avatar-tile[data-avatar-id="AV000012"]').click();await p.locator('#avatar-tooltips').evaluate(n=>n.scrollTop=0);await shot(p,'10-zahaar-fiche-fixture');await p.keyboard.press('Escape');
      assert.deepEqual(await snapshot(p),fixtureBefore);report.checks.push('14 fiches intégrales par identité, paragraphes/histoire italique ; pages13/14 non inversées ; Zahaar texte officiel et note mécanique différée ; récits scrollables sans masquer le portrait');
    });

    await group('sidebar480px, noms/type/quantité séparés, formats947/900/1100 et panneau réduit',async()=>{
      await p.locator('#avatar-mode').click();await p.locator('.deck-slot:not(.free)').click();
      async function layout(width,height){await p.setViewportSize({width,height});await p.waitForFunction(width=>innerWidth===width,width);await p.locator('#deck-name').click();const metrics=await p.evaluate(()=>{const box=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};return {viewport:[innerWidth,innerHeight],sidebar:box(document.getElementById('deck-panel')),main:box(document.getElementById('main-area')),save:box(document.getElementById('save-deck')),bodyOverflow:document.documentElement.scrollWidth>innerWidth,rows:[...document.querySelectorAll('.deck-row')].map(n=>({name:box(n.querySelector('.row-name')),type:box(n.querySelector('.row-type')),qty:box(n.querySelector('input')),typeOverflow:n.querySelector('.row-type').scrollWidth>n.querySelector('.row-type').clientWidth,nameText:n.querySelector('.row-name').textContent}))};});assert(!metrics.bodyOverflow);assert(Math.abs(metrics.sidebar.width-(width>1250?width/4:Math.max(320,width/4)))<1);assert(metrics.save.y+metrics.save.height<=height);for(const row of metrics.rows){assert(!row.typeOverflow,row.nameText);assert(!overlap(row.type,row.qty));assert(!overlap(row.name,row.type));assert(row.qty.x+row.qty.width<width-35);}return metrics;}
      report.layouts=[];
      for(const [w,h] of [[1920,947],[1920,900],[1100,800]]){report.layouts.push(await layout(w,h));await shot(p,`11-sidebar-${w}x${h}`);await p.locator('#deck-avatar').click();const g=await avatarGeometry('#gallery-grid .avatar-choice');if(w===1920)assert.deepEqual(g.rows,[7,7]);else assert(g.rows[0]<7);await p.locator('#gallery-grid [data-id="AV000008"]').click();const tip=p.locator('#avatar-tooltips'),r=await tip.boundingBox(),tile=await p.locator('#gallery-grid [data-id="AV000008"]').boundingBox();assert(r.x>=0&&r.x+r.width<=w&&r.y>=65&&r.y+r.height<=h);assert(!overlap(r,tile));const galleryBox=await p.locator('#gallery').boundingBox();assert(galleryBox.y>=65&&galleryBox.y+galleryBox.height<=h);await shot(p,`12-galerie-${w}x${h}`);await p.locator('#close-gallery').click();}
      await p.locator('#search').fill('EDB000014');await p.locator('#cards-grid .ccard').click();await shot(p,'12b-detail-1100x800');await p.locator('#card-layer').evaluate(n=>n.scrollTop=n.scrollHeight);await p.waitForFunction(()=>document.getElementById('card-layer').scrollTop>0);await p.locator('.detail-infos').evaluate(n=>n.scrollTop=n.scrollHeight);await shot(p,'12c-detail-1100x800-aides');assert((await p.locator('.detail-infos').boundingBox()).x>=155);await p.keyboard.press('Escape');
      await p.setViewportSize({width:1920,height:947});await p.locator('#toggle-decks').click();assert(await p.locator('#deck-panel').isHidden());await p.locator('#search').fill('EDB000014');await p.locator('#cards-grid .ccard').click();await shot(p,'13-detail-panneau-reduit');assert((await p.locator('#card-layer').boundingBox()).width>1600);await p.keyboard.press('Escape');await p.locator('#toggle-decks').click();
      // Existing hover preview remains temporary and does not write the deck.
      const row=p.locator('.deck-row').first();await row.hover();await p.waitForFunction(()=>document.getElementById('card-layer').classList.contains('preview'));await p.locator('#deck-name').hover();assert(await p.locator('#card-layer').isHidden());
      await p.locator('#close-edit').click();await p.locator('#message-confirm').click();assert.deepEqual(await snapshot(p),fixtureBefore);
      report.checks.push('Sidebar quart du viewport en consultation/édition, champs non superposés et sauvegarde visible aux trois formats ; galerie adaptative ; détail panneau réduit ; survol temporaire préservé');
    });
    assert.deepEqual(report.errors,[]);report.passed=true;
  }finally{await context?.close();fs.writeFileSync(path.join(proof,'TESTS-P4B-RESULTATS.json'),JSON.stringify(report,null,2));}
});
