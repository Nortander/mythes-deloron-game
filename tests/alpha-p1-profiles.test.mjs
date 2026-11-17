import {test, after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {firefox} from 'playwright';

const origin = 'http://127.0.0.1:4173';
const proof = path.resolve(process.env.ALPHA_P1_PROOF || fs.mkdtempSync('.local/ALPHA-P1-TEST-'));
fs.mkdirSync(proof, {recursive:true});
const expected = JSON.parse(fs.readFileSync(new URL('./fixtures/alpha-p1-initial-collection.json', import.meta.url)));
const headed = process.env.ALPHA_P1_HEADED === '1';
const results = {browser:'Firefox', headed, cases:[], screenshots:[], pageErrors:[]};
const contexts = new Set();

async function launch(name) {
  const context = await firefox.launchPersistentContext(path.join(proof, 'firefox-recette-'+name), {
    channel:'moz-system', executablePath:process.env.ALPHA_P1_FIREFOX || 'C:/Program Files (x86)/Mozilla Firefox/firefox.exe',
    headless:!headed, viewport:{width:1440,height:1000}, locale:'fr-FR', timezoneId:'Europe/Paris'
  });
  contexts.add(context);
  results.version = context.browser()?.version() || 'Firefox system';
  await context.addInitScript(() => {
    // Namespace chosen solely by this harness, never by a product URL or option.
    const nativeOpen = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function(name, ...args) {
      return nativeOpen.call(this, 'recette-alpha-p1-'+name, ...args);
    };
  });
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    return ['http:', 'https:'].includes(url.protocol) && url.origin !== origin ? route.abort() : route.continue();
  });
  return context;
}
async function close(context) { await context.close(); contexts.delete(context); }
async function open(context, entry='parametres.html') {
  const page = await context.newPage();
  page.on('pageerror', error=>results.pageErrors.push(String(error)));
  page.on('dialog', dialog=>dialog.accept()); // Explicitly abandon temporary edits during isolated restart/error tests.
  const response = await page.goto(origin+'/code/'+entry);
  assert.equal(response.status(), 200, 'Entrée Paramètres produit disponible');
  await page.waitForFunction(() => document.body.dataset.ready === 'true' || document.body.dataset.ready === 'error');
  return page;
}
async function section(page, id) {
  if (!await page.locator(id).evaluate(n=>n.open)) await page.locator(id+' > summary').click();
}
async function settingsFromMenu(page) {
  if (page.url().endsWith('/menu-principal.html')) {
    await page.getByRole('link',{name:'Paramètres',exact:true}).click();
    await page.waitForURL('**/code/parametres.html');
    await page.waitForFunction(()=>document.body.dataset.ready==='true');
  }
}
async function create(page, pseudo) {
  await settingsFromMenu(page);
  if (!page.url().endsWith('/bienvenue.html')) await section(page, '#create-profile');
  await page.locator('#pseudo').fill(pseudo);
  await page.locator('#pseudo').press('Enter');
}
async function settled(page) { await page.waitForFunction(()=>document.body?.getAttribute('aria-busy') === 'false'); }
async function saved(page, key='current') {
  return page.evaluate(async key => {
    const db = await new Promise((resolve,reject)=>{const r=indexedDB.open('mythes-eloron-profiles',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    try { return await new Promise((resolve,reject)=>{const t=db.transaction('snapshots'),r=t.objectStore('snapshots').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);}); }
    finally { db.close(); }
  }, key);
}
async function waitProfiles(page, count) {
  await page.waitForURL(/\/(menu-principal|parametres)\.html$/);
  await page.waitForFunction(()=>document.body.dataset.ready==='true');
  await settingsFromMenu(page);
  await page.waitForFunction(count => document.querySelectorAll('#profile-list [data-profile-id]').length === count, count);
  await settled(page);
}
async function select(page, pseudo) {
  await section(page,'#choose-profile');
  await page.getByRole('button',{name:'Utiliser le profil '+pseudo,exact:true}).click();
  await page.waitForFunction(pseudo => document.querySelector('#active-pseudo').textContent === pseudo, pseudo);
  await settled(page);
}
async function shot(page, name) {
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>[...document.images].filter(i=>i.getBoundingClientRect().width>0).every(i=>i.complete && i.naturalWidth>0));
  const file = path.join(proof,name+'.png');
  await page.screenshot({path:file,fullPage:true}); results.screenshots.push(file);
}
async function changeVolume(page,value) {
  await page.locator('#music-volume').fill(String(value));
  assert.equal(await page.locator('#music-preview').evaluate(n=>n.volume),value/100,'Volume réellement appliqué au média');
}

test('A/B via UI, dotation exacte et fermeture/réouverture persistante', async () => {
  let context = await launch('ab-restart');
  let page = await open(context);
  assert(page.url().endsWith('/bienvenue.html'),'Paramètres vide doit conduire à l’accueil distinct');
  await shot(page,'01-premier-accueil');
  await create(page,'A — Élora 🌿'); await waitProfiles(page,1);
  assert.equal((await saved(page)).activeProfileId,(await saved(page)).profiles[0].profileId,'Exception : premier profil activé atomiquement');
  const firstId = (await saved(page)).activeProfileId;
  await changeVolume(page,22); await page.getByRole('button',{name:'Enregistrer les modifications',exact:true}).click(); await settled(page);
  await create(page,'B — Mattéo ✨'); await waitProfiles(page,2);
  let state = await saved(page);
  assert.equal(state.activeProfileId,firstId,'Créer B ne sélectionne pas B');
  assert.equal(state.profiles.find(p=>p.profileId===firstId).settings.musicVolume,22);
  for (const p of state.profiles) {
    assert.deepEqual(p.cards,expected.cards,'63 IDs et quantités comparés indépendamment au XLSX');
    assert.deepEqual(p.avatars,expected.avatars);
    assert.deepEqual(p.backs,['DDC000001']);
    assert.equal(p.initialGrant.version,1);
    assert.equal(p.decks,undefined,'Aucun deck inventé');
    assert(!Object.keys(p.cards).some(id=>id.startsWith('AVS')));
  }
  await select(page,'B — Mattéo ✨');
  assert.equal(await page.locator('#music-volume').inputValue(),'35');
  await changeVolume(page,61); await page.getByRole('button',{name:'Enregistrer les modifications',exact:true}).click(); await settled(page);
  state = await saved(page); await shot(page,'02-profil-b');
  await page.setViewportSize({width:1100,height:850}); await shot(page,'03-pc-etroit');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Pas de débordement horizontal');
  const final = structuredClone(state);
  await close(context); // Genuine persistent-context shutdown, not a reload.
  context = await launch('ab-restart'); page = await open(context);
  assert.deepEqual(await saved(page),final);
  assert.equal(await page.locator('#active-pseudo').textContent(),'B — Mattéo ✨');
  assert.equal(await page.locator('#music-volume').inputValue(),'61');
  assert.equal(await page.locator('#create-profile').evaluate(n=>n.open),false);
  for(let i=0;i<3;i++){await page.reload();await page.waitForFunction(()=>document.body.dataset.ready==='true');}
  assert.deepEqual(await saved(page),final,'Aucune redotation au rechargement');
  await select(page,'A — Élora 🌿');
  assert.equal(await page.locator('#music-volume').inputValue(),'22');
  await shot(page,'04-reprise-profil-a');
  results.cases.push('UI A/B, dotation canonique, isolation préférences, deux largeurs, reprise après fermeture, rechargements');
  await close(context);
});

test('pseudos : gardes, graphèmes et texte sans interprétation HTML', async () => {
  const context=await launch('pseudos'),page=await open(context);
  for(const pseudo of ['', '   ', '👨‍👩‍👧‍👦'.repeat(51)]) {
    await create(page,pseudo); await settled(page);
    assert.equal((await saved(page)).profiles.length,0);
    assert.equal(await page.locator('#pseudo').inputValue(),pseudo,'Saisie conservée');
    assert(await page.locator('#error').isVisible());
  }
  const text='<b>Élora & ✨</b>';
  await create(page,text);await waitProfiles(page,1);
  assert.equal(await page.locator('#profile-list b').count(),0);
  assert((await page.locator('#profile-list').textContent()).includes(text));
  await create(page,text);await settled(page);assert.equal((await saved(page)).profiles.length,1);
  await create(page,'👨‍👩‍👧‍👦'.repeat(50));await waitProfiles(page,2);
  await create(page,'é');await waitProfiles(page,3);
  await create(page,'e\u0301');await waitProfiles(page,4);
  await create(page,'É');await waitProfiles(page,5);
  assert.equal((await saved(page)).activeProfileId,(await saved(page)).profiles[0].profileId,'Les profils supplémentaires ne remplacent pas le premier actif');
  results.cases.push('Gardes pseudo, 50/51 graphèmes, accents/signes/emoji, doublon exact, aucune normalisation/HTML');
  await close(context);
});

test('préférences : Enregistrer / Abandonner / Annuler et branchement audio publié', async () => {
  const context=await launch('preferences'),page=await open(context);
  await create(page,'A');await waitProfiles(page,1);await create(page,'B');await waitProfiles(page,2);await select(page,'A');
  await page.getByRole('button',{name:'Écouter la musique',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#music-preview').currentTime>0 && !document.querySelector('#music-preview').paused);
  await page.getByRole('button',{name:'Mettre la musique en pause',exact:true}).click();
  await changeVolume(page,17);await section(page,'#choose-profile');await page.getByRole('button',{name:'Utiliser le profil B',exact:true}).click();
  await shot(page,'05-modale-modifications');
  await page.getByRole('button',{name:'Annuler',exact:true}).click();
  assert.equal(await page.locator('#active-pseudo').textContent(),'A');assert.equal(await page.locator('#music-volume').inputValue(),'17');
  await page.getByRole('button',{name:'Utiliser le profil B',exact:true}).click();await page.getByRole('button',{name:'Abandonner',exact:true}).click();await settled(page);
  assert.equal(await page.locator('#active-pseudo').textContent(),'B');assert.equal((await saved(page)).profiles.find(p=>p.pseudo==='A').settings.musicVolume,35);
  await changeVolume(page,74);await page.getByRole('button',{name:'Utiliser le profil A',exact:true}).click();
  await page.getByRole('button',{name:'Enregistrer',exact:true}).click();await settled(page);
  let state=await saved(page);assert.equal(state.profiles.find(p=>p.pseudo==='B').settings.musicVolume,74);assert.equal(await page.locator('#active-pseudo').textContent(),'A');
  await select(page,'B');
  const game=await context.newPage();await game.goto(origin+'/code/partie-test-1.html?scenario=collection-batch-15d-gabar-cycle');
  await game.waitForFunction(()=>document.querySelector('#musicVolume')?.value==='74');
  assert.equal(await game.evaluate(()=>musicAudio.volume),.74);
  assert.equal(await game.locator('#musicVolume').inputValue(),'74');
  await game.locator('#musicVolume').fill('29');assert.equal(await game.evaluate(()=>musicAudio.volume),.29,'Réglage réel historique encore opérationnel');
  assert.equal((await saved(page)).profiles.find(p=>p.pseudo==='B').settings.musicVolume,74,'Le curseur de session ne sauvegarde pas implicitement');
  await create(page,'C');await waitProfiles(page,3);
  assert.equal(await game.evaluate(()=>musicAudio.volume),.29,'Créer un autre profil ne réapplique pas les réglages inchangés');
  await shot(page,'05-reglages-par-profil');
  results.cases.push('Trois choix de sortie, vraie propriété audio et garde de non-régression ciblée du curseur publié');
  await close(context);
});

test('échec écriture, schéma futur et base illisible préservés', async () => {
  const context=await launch('errors'),page=await open(context);
  await create(page,'A');await waitProfiles(page,1);await create(page,'B');await waitProfiles(page,2);await select(page,'A');
  const previous=await saved(page);
  const backupBeforeFailure=await saved(page,'previous');
  await changeVolume(page,12);await section(page,'#choose-profile');
  await page.evaluate(()=>{const put=IDBObjectStore.prototype.put;window.__originalPut=put;IDBObjectStore.prototype.put=function(...args){if(args[1]==='current')throw new DOMException('Écriture de recette refusée','QuotaExceededError');return put.apply(this,args);};});
  await page.getByRole('button',{name:'Utiliser le profil B',exact:true}).click();await page.getByRole('button',{name:'Enregistrer',exact:true}).click();await settled(page);
  assert.deepEqual(await saved(page),previous);assert.equal(await page.locator('#active-pseudo').textContent(),'A');assert.equal(await page.locator('#music-volume').inputValue(),'12');
  assert.deepEqual(await saved(page,'previous'),backupBeforeFailure,'Échec de la seconde écriture : précédente également restaurée par la transaction');
  assert(await page.locator('#error').isVisible());assert(!(await page.locator('#notice').textContent()).includes('enregistré'));
  await page.evaluate(()=>{IDBObjectStore.prototype.put=window.__originalPut;});
  await page.evaluate(async()=>{const db=await new Promise(resolve=>{const r=indexedDB.open('mythes-eloron-profiles',1);r.onsuccess=()=>resolve(r.result);});await new Promise((resolve,reject)=>{const t=db.transaction('snapshots','readwrite'),s=t.objectStore('snapshots'),r=s.get('current');r.onsuccess=()=>{const v=r.result;v.schemaVersion=99;s.put(v,'current');};t.oncomplete=resolve;t.onabort=()=>reject(t.error);});db.close();});
  await page.reload();await page.waitForFunction(()=>document.body.dataset.ready==='error');
  assert.equal((await saved(page)).schemaVersion,99,'Schéma futur non réinitialisé');
  assert.deepEqual((await saved(page)).profiles,previous.profiles);
  await shot(page,'06-schema-refuse');await close(context);
  const brokenContext=await launch('corrupt'),broken=await open(brokenContext);
  await create(broken,'Intact');await waitProfiles(broken,1);
  await broken.evaluate(async()=>{const db=await new Promise(resolve=>{const r=indexedDB.open('mythes-eloron-profiles',1);r.onsuccess=()=>resolve(r.result);});await new Promise(resolve=>{const t=db.transaction('snapshots','readwrite');t.objectStore('snapshots').put({schemaVersion:1,revision:99,profiles:'illisible'},'current');t.oncomplete=resolve;});db.close();});
  await broken.reload();await broken.waitForFunction(()=>document.body.dataset.ready==='error');
  assert.equal((await saved(broken)).profiles,'illisible');
  results.cases.push('Échec d’écriture sans faux succès/contexte perdu ; schéma futur et données invalides sans réinitialisation');
  await close(brokenContext);
});

test('concurrence, double Entrée, autres onglets et marqueur non réparateur', async () => {
  const context=await launch('concurrency'),page=await open(context),other=await open(context);
  await page.locator('#pseudo').fill('A');await other.locator('#pseudo').fill('A');
  await Promise.all([page.locator('#profile-form').evaluate(n=>n.requestSubmit()),other.locator('#profile-form').evaluate(n=>n.requestSubmit())]);await settled(page);await settled(other);
  assert.equal((await saved(page)).profiles.length,1);
  await page.reload();await page.waitForFunction(()=>document.body.dataset.ready==='true');
  await settingsFromMenu(page);
  await section(page,'#create-profile');await page.locator('#pseudo').fill('B');
  await page.locator('#pseudo').evaluate(n=>{n.form.requestSubmit();n.form.requestSubmit();});await waitProfiles(page,2);
  await select(page,'A');await changeVolume(page,28);
  await other.reload();await other.waitForFunction(()=>document.body.dataset.ready==='true');await create(other,'C');await waitProfiles(other,3);
  await page.waitForFunction(()=>!document.querySelector('#stale-warning').hidden);
  assert.equal(await page.locator('#music-volume').inputValue(),'28','Édition temporaire conservée');
  assert.equal(await page.getByRole('button',{name:'Enregistrer les modifications',exact:true}).isDisabled(),true);
  const all=await saved(other);assert.equal(all.profiles.length,3);assert.equal(all.profiles.find(p=>p.pseudo==='A').settings.musicVolume,35);
  await other.evaluate(async()=>{const db=await new Promise(resolve=>{const r=indexedDB.open('mythes-eloron-profiles',1);r.onsuccess=()=>resolve(r.result);});await new Promise(resolve=>{const t=db.transaction('snapshots','readwrite'),s=t.objectStore('snapshots'),r=s.get('current');r.onsuccess=()=>{const v=r.result;v.profiles[0].cards.H000001=2;v.activeProfileId='absent';s.put(v,'current');};t.oncomplete=resolve;});db.close();});
  await other.reload();await other.waitForFunction(()=>document.body.dataset.ready==='true');
  assert.equal((await saved(other)).profiles[0].cards.H000001,2,'Un manque ne déclenche pas une redotation');
  assert.equal((await saved(other)).profiles.length,3);
  assert.equal(await other.locator('#active-pseudo').textContent(),'Aucun profil actif','Référence active absente : aucun choix arbitraire');
  assert.equal(await other.locator('#choose-profile').evaluate(n=>n.open),true);
  await select(other,'B');
  results.cases.push('Concurrence / double Entrée sans doublon ; notification autre onglet avec édition conservée ; marqueur non réparateur');
  await close(context);
});

test('accueil séparé : textes, clic, ordre PC et sortie persistante', async () => {
  let context=await launch('welcome');
  let releaseManifest;
  const manifestGate=new Promise(resolve=>{releaseManifest=resolve;});
  await context.route('**/initial-collection.v1.json',async route=>{await manifestGate;await route.continue();});
  let page=await context.newPage();page.on('pageerror',error=>results.pageErrors.push(String(error)));
  await page.goto(origin+'/code/bienvenue.html',{waitUntil:'commit'});
  await page.locator('#welcome-content').waitFor({state:'attached'});
  assert.equal(await page.locator('#welcome-content').isVisible(),false,'Pas de formulaire avant validation du stockage');
  releaseManifest();await page.waitForFunction(()=>document.body.dataset.ready==='true');
  await context.unroute('**/initial-collection.v1.json');
  assert.equal(await page.title(),"Bienvenue dans les Mythes d'Eloron");
  assert.equal(await page.locator('h1').textContent(),"Bienvenue dans les Mythes d'Eloron");
  assert.equal(await page.locator('#welcome-subtitle').textContent(),'Créez votre premier profil pour commencer à jouer.');
  assert.equal(await page.locator('#pseudo').getAttribute('placeholder'),'Votre pseudo');
  assert.equal(await page.locator('#pseudo-help').textContent(),'Accents, signes et espaces acceptés.');
  assert.equal(await page.locator('#pseudo-count').textContent(),'0/50 caractères');
  assert.equal(await page.getByRole('button',{name:'Créer le profil',exact:true}).count(),1);
  assert.equal(await page.locator('audio,input[type=range],details,#profile-list,#save-settings').count(),0);
  const text=await page.locator('body').textContent();
  for(const old of ['Aucun profil actif','Votre point de départ','Changer de profil','Entrée crée le profil sans le sélectionner','Votre espace est prêt à accueillir'])assert(!text.includes(old));
  assert.equal(await page.locator('#adventure-title').textContent(),"L'aventure commence...");
  const paragraph="Votre inventaire de départ comprend deux Avatars - les puissants Rohen Tahir et Le Sombre - ainsi que 100 cartes pour constituer vos premiers decks ! Avancez dans le jeu pour débloquer de nouveaux avatars et dos de cartes, ainsi que des centaines de cartes supplémentaires.";
  assert.equal((await page.locator('#adventure-copy').textContent()).replaceAll('\u00a0',' '),paragraph);
  for(const width of [1920,1100]) {
    await page.setViewportSize({width,height:1000});await shot(page,'bienvenue-'+width);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert(await page.evaluate(()=>{
      const ids=['welcome-title','avatar-pair','pseudo','pseudo-help','pseudo-count','create-button','adventure-title','adventure-copy','conservation'];
      const boxes=ids.map(id=>document.getElementById(id).getBoundingClientRect());
      return boxes.every((r,i)=>i===0||r.top>=boxes[i-1].bottom-1);
    }),'Ordre et absence de chevauchements');
  }
  await page.locator('#pseudo').fill('Premier — Élora 🌿');
  await page.getByRole('button',{name:'Créer le profil',exact:true}).click();await waitProfiles(page,1);
  const initial=await saved(page);assert.equal(initial.activeProfileId,initial.profiles[0].profileId);assert.equal(initial.revision,1,'Création/dotation/sélection dans une seule révision');
  assert.deepEqual(initial.profiles[0].cards,expected.cards);assert.deepEqual(initial.profiles[0].backs,['DDC000001']);
  await page.goto(origin+'/code/bienvenue.html');await page.waitForURL('**/code/menu-principal.html');await page.waitForFunction(()=>document.body.dataset.ready==='true');
  assert.deepEqual(await saved(page),initial,'Entrée accueil déjà initialisé : aucune mutation');
  await close(context);context=await launch('welcome');page=await open(context,'bienvenue.html');
  assert(page.url().endsWith('/menu-principal.html'));assert.deepEqual(await saved(page),initial);
  results.cases.push('Accueil séparé, quinze corrections visuelles/textuelles, clic et reprise persistante vers menu');await close(context);
});

test('premier accueil : échec atomique et deuxième onglet obsolète', async () => {
  const context=await launch('first-race'),page=await open(context,'bienvenue.html'),other=await open(context,'bienvenue.html');
  await page.locator('#pseudo').fill('Premier');await other.locator('#pseudo').fill('Autre saisie');
  await page.evaluate(()=>{const put=IDBObjectStore.prototype.put;window.__originalPut=put;IDBObjectStore.prototype.put=function(...args){if(args[1]==='current')throw new DOMException('Recette','QuotaExceededError');return put.apply(this,args);};});
  await page.locator('#pseudo').press('Enter');await settled(page);
  assert.equal((await saved(page)).profiles.length,0);assert.equal((await saved(page)).activeProfileId,null);assert.equal((await saved(page)).revision,0);
  assert.equal(await page.locator('#pseudo').inputValue(),'Premier');assert(page.url().endsWith('/bienvenue.html'));assert(await page.locator('#error').isVisible());
  await page.evaluate(()=>{IDBObjectStore.prototype.put=window.__originalPut;});
  await page.locator('#pseudo').evaluate(n=>{n.form.requestSubmit();n.form.requestSubmit();});await waitProfiles(page,1);
  const committed=await saved(page);assert.equal(committed.revision,1);assert.equal(committed.profiles.length,1);
  await other.waitForFunction(()=>!document.querySelector('#continue-profile').hidden);
  assert.equal(await other.locator('#pseudo').inputValue(),'Autre saisie','Saisie de l’onglet perdant conservée');
  assert.equal(await other.getByRole('button',{name:'Créer le profil',exact:true}).isDisabled(),true);
  await other.locator('#continue-profile').click();await other.waitForURL('**/code/menu-principal.html');await other.waitForFunction(()=>document.body.dataset.ready==='true');
  assert.deepEqual(await saved(other),committed,'Aucune deuxième création ou activation');
  results.cases.push('Premier accueil : transaction refusée sans faux succès, double soumission, onglet concurrent conserve sa saisie');await close(context);
});

test('profils existants et stockage futur : aucun nouvel accueil ni migration', async () => {
  const context=await launch('legacy');const page=await context.newPage();
  await page.goto(origin+'/code/initial-collection.v1.json');
  const initial=await page.evaluate(async()=>{
    const {openProfileStorage}=await import('/code/profiles-indexeddb.js');const {createProfilesService}=await import('/code/profiles-core.js');
    const store=await openProfileStorage(),service=createProfilesService(store,await(await fetch('/code/initial-collection.v1.json')).json());
    let state=await service.createProfile('Profil antérieur',0);state=await service.createProfile('Autre profil',state.revision);
    state=await service.selectProfile(state.profiles[0].profileId,state.revision);state=await service.saveSettings(state.activeProfileId,{musicVolume:47},state.revision);service.close();return state;
  });
  await page.goto(origin+'/code/bienvenue.html');await page.waitForURL('**/code/menu-principal.html');await page.waitForFunction(()=>document.body.dataset.ready==='true');await settingsFromMenu(page);
  assert.deepEqual(await saved(page),initial);assert.equal(await page.locator('#music-volume').inputValue(),'47');
  await page.evaluate(async()=>{const db=await new Promise(resolve=>{const r=indexedDB.open('mythes-eloron-profiles',1);r.onsuccess=()=>resolve(r.result);});await new Promise(resolve=>{const t=db.transaction('snapshots','readwrite'),s=t.objectStore('snapshots'),r=s.get('current');r.onsuccess=()=>{const v=r.result;v.activeProfileId='absent';s.put(v,'current');};t.oncomplete=resolve;});db.close();});
  await page.goto(origin+'/code/bienvenue.html');await page.waitForURL('**/code/parametres.html');await page.waitForFunction(()=>document.body.dataset.ready==='true');
  assert.equal(await page.locator('#choose-profile').evaluate(n=>n.open),true);assert.equal((await saved(page)).activeProfileId,'absent');
  await page.evaluate(async()=>{const db=await new Promise(resolve=>{const r=indexedDB.open('mythes-eloron-profiles',1);r.onsuccess=()=>resolve(r.result);});await new Promise(resolve=>{const t=db.transaction('snapshots','readwrite'),s=t.objectStore('snapshots'),r=s.get('current');r.onsuccess=()=>{const v=r.result;v.schemaVersion=99;s.put(v,'current');};t.oncomplete=resolve;});db.close();});
  await page.goto(origin+'/code/bienvenue.html');await page.waitForFunction(()=>document.body.dataset.ready==='error');
  assert.equal(await page.locator('#welcome-content').isVisible(),false);assert.equal((await saved(page)).schemaVersion,99);assert.deepEqual((await saved(page)).profiles,initial.profiles);
  results.cases.push('Profils préexistants exacts, actif invalide vers sélection et schéma futur sans accueil ou réinitialisation');await close(context);
});

after(async()=>{
  for(const context of contexts)await context.close().catch(()=>{});
  results.passed=results.cases.length===8 && results.pageErrors.length===0;
  fs.writeFileSync(path.join(proof,'resultats-firefox.json'),JSON.stringify(results,null,2)+'\n');
  assert.deepEqual(results.pageErrors,[]);
});
