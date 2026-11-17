import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {firefox} from 'playwright';

const origin='http://127.0.0.1:4173',proof=path.resolve(process.env.ALPHA_P2_PROOF||fs.mkdtempSync('.local/ALPHA-P2-TEST-'));
fs.mkdirSync(proof,{recursive:true});const temp=path.join(proof,'tmp');fs.mkdirSync(temp,{recursive:true});
const env={...process.env,TEMP:temp,TMP:temp};
const results={cases:[],screenshots:[],layouts:[],pageErrors:[],passed:false},contexts=new Set();
async function launch(name,viewport={width:1440,height:900}){
  const c=await firefox.launchPersistentContext(path.join(proof,'firefox-'+name),{channel:'moz-system',executablePath:process.env.ALPHA_P1_FIREFOX||'C:/Program Files (x86)/Mozilla Firefox/firefox.exe',headless:false,viewport,locale:'fr-FR',env});contexts.add(c);results.version=c.browser()?.version();
  await c.addInitScript(()=>{const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...args){return open.call(this,'recette-alpha-p2-'+name,...args);};});
  await c.route('**/*',route=>{const u=new URL(route.request().url());return ['http:','https:'].includes(u.protocol)&&u.origin!==origin?route.abort():route.continue();});return c;
}
async function close(c){await c.close();contexts.delete(c);}
async function pageFor(c){const p=await c.newPage();p.on('pageerror',e=>results.pageErrors.push(String(e)));return p;}
async function ready(p){await p.waitForFunction(()=>['true','error'].includes(document.body?.dataset.ready));}
async function entry(p){const r=await p.goto(origin+'/code/menu-principal.html');assert.equal(r.status(),200,'Entrée produit menu');await ready(p);}
async function first(p,pseudo){await p.waitForURL('**/code/bienvenue.html');await ready(p);await p.getByRole('textbox',{name:'Votre pseudo',exact:true}).fill(pseudo);await p.getByRole('button',{name:'Créer le profil',exact:true}).click();await p.waitForURL('**/code/menu-principal.html');await ready(p);}
async function state(p){return p.evaluate(async()=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('mythes-eloron-profiles',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});try{return await new Promise((resolve,reject)=>{const r=db.transaction('snapshots').objectStore('snapshots').get('current');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}finally{db.close();}});}
async function shot(p,name){await p.evaluate(()=>document.fonts.ready);await p.waitForFunction(()=>[...document.images].filter(i=>i.getBoundingClientRect().width>0).every(i=>i.complete&&i.naturalWidth>0));const f=path.join(proof,name+'.png');await p.screenshot({path:f,fullPage:false});results.screenshots.push(f);}
async function settings(p){await p.getByRole('link',{name:'Paramètres',exact:true}).click();await p.waitForURL('**/code/parametres.html');await ready(p);}
async function menu(p){await p.getByRole('button',{name:'Menu principal',exact:true}).click();await p.waitForURL('**/code/menu-principal.html');await ready(p);}

test('P2 démarrage UI, navigation réelle, préférences et reprise persistante',async()=>{
  let c=await launch('startup'),p=await pageFor(c);const navigation=[];
  p.on('framenavigated',frame=>{if(frame===p.mainFrame())navigation.push(frame.url());});
  await entry(p);await first(p,'Élora — P2');
  assert(!navigation.some(url=>url.includes('/parametres.html')),'Pas de passage Paramètres après premier profil');
  let s=await state(p);assert.equal(s.revision,1);assert.equal(s.profiles.length,1);assert.equal(s.activeProfileId,s.profiles[0].profileId);assert.equal(Object.values(s.profiles[0].cards).reduce((a,b)=>a+b,0),100);
  assert.equal(await p.locator('#active-pseudo').textContent(),'Élora — P2');
  await settings(p);await p.locator('#music-volume').fill('21');await p.getByRole('button',{name:'Menu principal',exact:true}).click();
  await p.getByRole('button',{name:'Annuler',exact:true}).click();assert(p.url().endsWith('/parametres.html'));assert.equal(await p.locator('#music-volume').inputValue(),'21');
  await p.getByRole('button',{name:'Menu principal',exact:true}).click();await p.locator('#decision-dialog').getByRole('button',{name:'Abandonner les modifications',exact:true}).click();await p.waitForURL('**/code/menu-principal.html');await ready(p);assert.equal((await state(p)).profiles[0].settings.musicVolume,35);
  await settings(p);await p.locator('#music-volume').fill('67');await p.getByRole('button',{name:'Menu principal',exact:true}).click();await p.locator('#decision-dialog').getByRole('button',{name:'Enregistrer les modifications',exact:true}).click();await p.waitForURL('**/code/menu-principal.html');await ready(p);assert.equal((await state(p)).profiles[0].settings.musicVolume,67);
  await settings(p);await p.locator('#create-profile > summary').click();await p.locator('#pseudo').fill('Autre profil P2');await p.locator('#pseudo').press('Enter');await p.waitForFunction(()=>document.querySelectorAll('#profile-list button').length===2);assert.equal((await state(p)).activeProfileId,s.activeProfileId);await menu(p);
  const beforeCollection=await state(p);await p.getByRole('link',{name:'Collection',exact:true}).click();await p.waitForURL('**/code/collection.html?from=menu');await p.locator('#collection-menu-context').waitFor({state:'visible'});assert((await p.locator('#collection-menu-context').textContent()).includes('ne sont pas encore reliées à votre profil'));
  await p.getByRole('link',{name:'Menu principal',exact:true}).click();await p.waitForURL('**/code/menu-principal.html');await ready(p);assert.deepEqual(await state(p),beforeCollection);
  for(const id of ['menu-solo','menu-multi','menu-campaign','menu-stats']){assert.equal(await p.locator('#'+id).isDisabled(),true);const b=await p.locator('#'+id).boundingBox();await p.mouse.click(b.x+b.width/2,b.y+b.height/2);assert(p.url().endsWith('/menu-principal.html'));}
  assert.equal(await p.locator('a[href*="partie-test"]').count(),0);assert((await p.locator('#solo-availability').textContent()).includes('prochainement'));
  s=await state(p);await close(c);c=await launch('startup');p=await pageFor(c);await entry(p);assert(p.url().endsWith('/menu-principal.html'));assert.deepEqual(await state(p),s);assert.equal(await p.locator('#active-pseudo').textContent(),'Élora — P2');
  await p.goto(origin+'/code/bienvenue.html');await p.waitForURL('**/code/menu-principal.html');await ready(p);assert.deepEqual(await state(p),s);
  results.cases.push('Création UI vers menu sans Paramètres, décisions de sortie, second profil, Collection, modes différés et redémarrage persistant');await close(c);
});

test('P2 actif invalide vers choix, stockage futur/illisible sans réinitialisation',async()=>{
  const c=await launch('guards'),p=await pageFor(c);await entry(p);await first(p,'Profil P2');
  const initial=await state(p);
  const edit=async changes=>p.evaluate(async changes=>{const db=await new Promise(resolve=>{const r=indexedDB.open('mythes-eloron-profiles',1);r.onsuccess=()=>resolve(r.result);});await new Promise(resolve=>{const t=db.transaction('snapshots','readwrite'),s=t.objectStore('snapshots'),r=s.get('current');r.onsuccess=()=>s.put({...r.result,...changes},'current');t.oncomplete=resolve;});db.close();},changes);
  await edit({activeProfileId:'absent'});await entry(p);await p.waitForURL('**/code/parametres.html');await ready(p);assert.equal(await p.locator('#choose-profile').evaluate(n=>n.open),true);assert.equal(await p.getByRole('button',{name:'Menu principal',exact:true}).isDisabled(),true);
  await p.getByRole('button',{name:'Utiliser le profil Profil P2',exact:true}).click();await p.waitForFunction(()=>document.body.getAttribute('aria-busy')==='false');await menu(p);assert.equal((await state(p)).activeProfileId,initial.activeProfileId);assert.deepEqual((await state(p)).profiles,initial.profiles);
  await edit({schemaVersion:99});await entry(p);assert.equal(await p.locator('#menu-content').isVisible(),false);assert.equal((await state(p)).schemaVersion,99);assert.deepEqual((await state(p)).profiles,initial.profiles);assert(await p.locator('#menu-error').isVisible());
  await edit({schemaVersion:1,profiles:'illisible'});await entry(p);assert.equal(await p.locator('#menu-content').isVisible(),false);assert.equal((await state(p)).profiles,'illisible');
  results.cases.push('Actif invalide vers choix explicite ; erreurs/futur conservés et jamais assimilés à vide');await close(c);
});

test('P2 rendu menu Firefox natif maximisé, contrôles alignés et largeur PC étroite',async()=>{
  const c=await launch('visual',null),p=await pageFor(c);await entry(p);await first(p,'Revue du menu');
  await p.goto('about:blank');const marker='P2-RECETTE-'+process.pid;await p.evaluate(title=>{document.title=title;},marker);await p.bringToFront();
  const script=path.join(proof,'maximise-firefox.ps1');fs.writeFileSync(script,String.raw`param([string]$Marker)
Add-Type -AssemblyName System.Windows.Forms
Add-Type @'
using System; using System.Runtime.InteropServices;
public class P2Window {
 [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr h,int n);
 [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr h);
}
'@
$target=@(Get-Process firefox | Where-Object {$_.MainWindowTitle -like "$Marker*"})
if($target.Count -ne 1){throw 'Isolated Firefox window not found'}
$handle=$target[0].MainWindowHandle
[P2Window]::ShowWindowAsync($handle,3) | Out-Null
[P2Window]::SetForegroundWindow($handle) | Out-Null
for($i=0;$i -lt 40 -and -not [P2Window]::IsZoomed($handle);$i++){Start-Sleep -Milliseconds 50}
if(-not [P2Window]::IsZoomed($handle)){throw 'Firefox not maximised'}
$screen=[System.Windows.Forms.Screen]::FromHandle($handle)
@{maximised=$true;screenWidth=$screen.Bounds.Width;screenHeight=$screen.Bounds.Height;workingHeight=$screen.WorkingArea.Height;windowHandle=$handle.ToInt64()} | ConvertTo-Json
`,'utf8');
  results.native=JSON.parse(execFileSync('powershell.exe',['-NoProfile','-File',script,'-Marker',marker],{env,windowsHide:true,encoding:'utf8'}));assert.equal(results.native.screenWidth,1920);assert.equal(results.native.screenHeight,1080);
  await entry(p);await p.keyboard.press('Control+0');
  const inspect=async label=>{await shot(p,label);const m=await p.evaluate(()=>{const r=document.querySelector('#menu-stage').getBoundingClientRect(),box=n=>{const a=n.getBoundingClientRect();return {x:a.x,y:a.y,width:a.width,height:a.height};};return {innerWidth,innerHeight,outerWidth,outerHeight,dpr:devicePixelRatio,viewportScale:visualViewport.scale,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,stage:{x:r.x,y:r.y,width:r.width,height:r.height},media:{src:document.querySelector('#menu-image').currentSrc,width:document.querySelector('#menu-image').naturalWidth,height:document.querySelector('#menu-image').naturalHeight},controls:[...document.querySelectorAll('.menu-zone')].map(n=>({id:n.id,...box(n)})),version:document.querySelector('#product-version').textContent};});results.layouts.push({label,...m});assert.equal(m.media.width,1672);assert.equal(m.media.height,941);assert(Math.abs(m.stage.width/m.stage.height-1672/941)<.002);assert(m.scrollWidth<=m.innerWidth);assert(m.scrollHeight<=m.innerHeight+1);assert(m.version.includes('Alpha de développement'));assert(m.version.includes(JSON.parse(fs.readFileSync('package.json','utf8')).version));for(const [id,x,y]of [['menu-collection',918.3,535.1],['menu-settings',1327,576.4]]){const b=m.controls.find(b=>b.id===id);assert(Math.abs((b.x+b.width/2-m.stage.x)/m.stage.width-x/1672)<.003);assert(Math.abs((b.y+b.height/2-m.stage.y)/m.stage.height-y/941)<.003);}return m;};
  await inspect('menu-natif-maximise');await p.locator('body').click({position:{x:2,y:2}});await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.id),'menu-collection');assert(await p.locator('#menu-collection').evaluate(n=>n.matches(':focus-visible')));await shot(p,'menu-focus-clavier');
  await p.setViewportSize({width:1920,height:900});await inspect('menu-1920x900');await p.setViewportSize({width:1100,height:800});await inspect('menu-1100x800');
  results.cases.push('Menu composite natif, 1920×900 et 1100×800 ; médias, proportions, alignement, version et focus');await close(c);
});

after(async()=>{for(const c of contexts)await c.close().catch(()=>{});results.passed=results.cases.length===3&&results.pageErrors.length===0;fs.writeFileSync(path.join(proof,'resultats-menu.json'),JSON.stringify(results,null,2));assert.deepEqual(results.pageErrors,[]);});
