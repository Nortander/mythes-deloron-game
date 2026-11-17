import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {firefox} from 'playwright';

const proof=path.resolve(process.env.ALPHA_P1C_PROOF || fs.mkdtempSync('.local/ALPHA-P1C-VISUAL-'));
fs.mkdirSync(proof,{recursive:true});
const temp=path.join(proof,'tmp');fs.mkdirSync(temp,{recursive:true});
const env={...process.env,TEMP:temp,TMP:temp};
const nativeScript=path.join(proof,'native-window.ps1');
fs.writeFileSync(nativeScript,String.raw`param([string]$Action,[string]$Marker,[long]$WindowHandle,[string]$CapturePath)
Add-Type -AssemblyName System.Windows.Forms
Add-Type @'
using System;
using System.Runtime.InteropServices;
public class P1CWindow {
  [StructLayout(LayoutKind.Sequential)] public struct Rect { public int Left,Top,Right,Bottom; }
  [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr h,int command);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr h);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h,out Rect rect);
}
'@
if ($Action -eq 'maximise') {
  $target = @(Get-Process -Name firefox | Where-Object {$_.MainWindowTitle -like "$Marker*"})
  if ($target.Count -ne 1) {throw 'Unique isolated Firefox window not found'}
  $WindowHandle = $target[0].MainWindowHandle.ToInt64()
  [P1CWindow]::ShowWindowAsync([IntPtr]$WindowHandle,3) | Out-Null
  [P1CWindow]::SetForegroundWindow([IntPtr]$WindowHandle) | Out-Null
  for ($attempt=0;$attempt -lt 40 -and -not [P1CWindow]::IsZoomed([IntPtr]$WindowHandle);$attempt++) {Start-Sleep -Milliseconds 50}
}
if (-not [P1CWindow]::IsZoomed([IntPtr]$WindowHandle)) {throw 'Firefox is not maximised'}
$rect = New-Object P1CWindow+Rect
[P1CWindow]::GetWindowRect([IntPtr]$WindowHandle,[ref]$rect) | Out-Null
$screen = [System.Windows.Forms.Screen]::FromHandle([IntPtr]$WindowHandle)
[ordered]@{windowHandle=$WindowHandle;maximised=[P1CWindow]::IsZoomed([IntPtr]$WindowHandle);screenWidth=$screen.Bounds.Width;screenHeight=$screen.Bounds.Height;workingWidth=$screen.WorkingArea.Width;workingHeight=$screen.WorkingArea.Height;window=@{left=$rect.Left;top=$rect.Top;right=$rect.Right;bottom=$rect.Bottom}} | ConvertTo-Json -Depth 4
`,'utf8');
const native=(...args)=>JSON.parse(execFileSync('powershell.exe',['-NoProfile','-File',nativeScript,...args],{env,windowsHide:true,encoding:'utf8',timeout:30000}));

test('P1C : portraits, Firefox maximise FHD, viewport prudent et une creation',async()=>{
  const report={startedAt:new Date().toISOString(),passed:false,layouts:[],pageErrors:[],zoom:'Ctrl+0, nouveau profil de recette',captures:[]};
  let context;
  try {
    context=await firefox.launchPersistentContext(path.join(proof,'firefox-p1c-visual'),{channel:'moz-system',executablePath:process.env.ALPHA_P1_FIREFOX || 'C:/Program Files (x86)/Mozilla Firefox/firefox.exe',headless:false,viewport:null,locale:'fr-FR',env});
    report.version=context.browser()?.version();
    await context.addInitScript(()=>{const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...args){return open.call(this,'recette-alpha-p1c-'+name,...args);};});
    await context.route('**/*',route=>{const u=new URL(route.request().url());return ['http:','https:'].includes(u.protocol)&&u.origin!=='http://127.0.0.1:4173'?route.abort():route.continue();});
    const page=context.pages()[0]||await context.newPage();page.on('pageerror',error=>report.pageErrors.push(String(error)));
    const marker='P1C-RECETTE-'+process.pid;
    await page.goto('about:blank');await page.evaluate(title=>{document.title=title;},marker);await page.bringToFront();
    report.native=native('-Action','maximise','-Marker',marker);
    assert.equal(report.native.screenWidth,1920);assert.equal(report.native.screenHeight,1080);
    await page.goto('http://127.0.0.1:4173/code/bienvenue.html');await page.waitForFunction(()=>document.body.dataset.ready==='true');
    await page.keyboard.press('Control+0');await page.evaluate(()=>document.fonts.ready);
    await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
    const capture=async(label)=>{
      const file=path.join(proof,label+'.png');await page.screenshot({path:file,fullPage:false});report.captures.push(file);
      const metrics=await page.evaluate(()=>{
        const box=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom};};
        return {innerWidth,innerHeight,outerWidth,outerHeight,screen:{width:screen.width,height:screen.height},dpr:devicePixelRatio,viewportScale:visualViewport.scale,scrollHeight:document.documentElement.scrollHeight,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,footer:box(document.getElementById('conservation')),form:box(document.getElementById('profile-form')),avatars:[...document.querySelectorAll('#avatar-pair img')].map(n=>({src:n.currentSrc,naturalWidth:n.naturalWidth,naturalHeight:n.naturalHeight,transform:getComputedStyle(n).transform})),frames:[...document.querySelectorAll('.avatar-frame')].map(n=>({...box(n),radius:getComputedStyle(n).borderRadius,overflow:getComputedStyle(n).overflow})),captions:[...document.querySelectorAll('.avatar-caption')].map(n=>({text:n.textContent,...box(n)})),paragraph:{...box(document.getElementById('adventure-copy')),fontSize:getComputedStyle(document.getElementById('adventure-copy')).fontSize},footerPosition:getComputedStyle(document.getElementById('conservation')).position,bodyOverflow:getComputedStyle(document.body).overflowY};
      });report.layouts.push({label,...metrics});return metrics;
    };
    const nominal=await capture('firefox-maximise-viewport');
    assert.equal(nominal.avatars.length,2,'Deux illustrations attendues');
    assert(nominal.avatars[0].src.endsWith('/AV000001.png'));assert(nominal.avatars[1].src.endsWith('/AV000002.png'));
    assert.deepEqual(nominal.captions.map(n=>n.text),['ROHEN TAHIR','LE SOMBRE']);
    assert.equal(await page.locator('#welcome-label').count(),0);
    assert.equal(await page.locator('#avatar-pair button,#avatar-pair input,#avatar-pair a').count(),0);
    assert(Math.abs(nominal.frames[0].width-nominal.frames[1].width)<1);assert(Math.abs(nominal.frames[0].height-nominal.frames[1].height)<1);
    assert(Math.abs(nominal.captions[0].y-nominal.captions[1].y)<1);
    assert(nominal.frames.every(f=>parseFloat(f.radius)>=4&&parseFloat(f.radius)<=12&&f.overflow==='hidden'));
    const paragraph="Votre inventaire de départ comprend deux Avatars - les puissants Rohen Tahir et Le Sombre - ainsi que 100 cartes pour constituer vos premiers decks ! Avancez dans le jeu pour débloquer de nouveaux avatars et dos de cartes, ainsi que des centaines de cartes supplémentaires.";
    assert.equal((await page.locator('#adventure-copy').textContent()).replaceAll('\u00a0',' '),paragraph);
    const fits=(m)=>{assert(m.footer.bottom<=m.innerHeight+1,'Pied de page entier dans le viewport');assert(m.scrollHeight<=m.innerHeight+1,'Aucun scroll vertical nominal');assert(m.scrollWidth<=m.innerWidth,'Aucun débordement horizontal');assert(!['fixed','absolute'].includes(m.footerPosition));assert.notEqual(m.bodyOverflow,'hidden');assert(parseFloat(m.paragraph.fontSize)>=16);};
    fits(nominal);
    await page.setViewportSize({width:1920,height:900});fits(await capture('firefox-1920x900-viewport'));
    await page.setViewportSize({width:1100,height:800});const narrow=await capture('firefox-1100x800-viewport');
    assert(narrow.scrollWidth<=narrow.innerWidth);assert(narrow.frames[0].bottom<=narrow.captions[0].y);assert(narrow.captions[0].bottom<=narrow.form.y);
    await page.screenshot({path:path.join(proof,'firefox-etroit-page-complete.png'),fullPage:true});
    await page.getByRole('textbox',{name:'Votre pseudo',exact:true}).fill('Revue P1C');
    await page.getByRole('button',{name:'Créer le profil',exact:true}).click();await page.waitForURL('**/code/menu-principal.html');await page.waitForFunction(()=>document.body.dataset.ready==='true');
    assert.equal(await page.locator('#active-pseudo').textContent(),'Revue P1C');
    const cards=await page.evaluate(async()=>{
      const {openProfileStorage}=await import('/code/profiles-indexeddb.js');const storage=await openProfileStorage();
      try {const state=await storage.load();return Object.values(state.profiles.find(p=>p.profileId===state.activeProfileId).cards).reduce((a,b)=>a+b,0);}finally{storage.close();}
    });
    assert.equal(cards,100);
    report.creation={url:page.url(),active:await page.locator('#active-pseudo').textContent(),cards};
    assert.deepEqual(report.pageErrors,[]);report.passed=true;
  } finally {
    fs.writeFileSync(path.join(proof,'resultats-p1c.json'),JSON.stringify(report,null,2)+'\n');
    await context?.close();
  }
});
