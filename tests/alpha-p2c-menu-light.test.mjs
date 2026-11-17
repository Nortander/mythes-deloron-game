import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {firefox} from 'playwright';

const origin='http://127.0.0.1:4173';
// Require an isolated existing-profile context; never manufacture a grant or use Daddy's browser.
assert(process.env.ALPHA_P2C_PROFILE&&process.env.ALPHA_P2C_PROOF,'Specify existing isolated profile and proof directory');
const profile=path.resolve(process.env.ALPHA_P2C_PROFILE),proof=path.resolve(process.env.ALPHA_P2C_PROOF);
fs.mkdirSync(proof,{recursive:true});const temp=path.join(proof,'tmp');fs.mkdirSync(temp,{recursive:true});
const env={...process.env,TEMP:temp,TMP:temp};
const report={passed:false,layouts:[],light:[],captures:[],effects:[],errors:[]};
async function settle(page){await page.waitForTimeout(260);}
async function snapshot(page,name){
  await page.locator('#menu-image').evaluate(n=>n.decode());
  report.effects.push({name,state:await page.locator('.gem-aura').evaluateAll(nodes=>nodes.map(n=>({opacity:getComputedStyle(n).opacity,hover:n.parentElement.querySelector('a').matches(':hover'),focus:n.parentElement.querySelector('a').matches(':focus-visible'),background:getComputedStyle(n,'::after').backgroundImage})))});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const b=await page.screenshot({path:path.join(proof,name+'.png'),fullPage:false});report.captures.push(name+'.png');return b.toString('base64');
}
async function geometry(page){return page.evaluate(()=>{
  const box=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
  return {width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scale:visualViewport.scale,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,image:box(document.getElementById('menu-image')),buttons:[...document.querySelectorAll('.menu-zone')].map(n=>({id:n.id,...box(n)}))};
});}
async function profileState(page){return page.evaluate(async()=>{const {openProfileStorage}=await import('/code/profiles-indexeddb.js');const storage=await openProfileStorage();try{return await storage.load();}finally{storage.close();}});}
async function measure(page,before,after,id){return page.evaluate(async({before,after,id})=>{
  const pixels=async data=>{const bitmap=await createImageBitmap(await(await fetch('data:image/png;base64,'+data)).blob());const canvas=new OffscreenCanvas(bitmap.width,bitmap.height),ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0);return ctx.getImageData(0,0,canvas.width,canvas.height);};
  const a=await pixels(before),b=await pixels(after);if(a.width!==b.width||a.height!==b.height)throw Error('Changed capture dimensions');
  const node=document.getElementById(id),r=node.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2,w=node.offsetWidth,h=node.offsetHeight;
  // Fixed scene-space patches, well beyond the rejected 4–17px crown. Floor patches
  // deliberately extend a full gem-height and more below its centre.
  const regions={frame:[-.9,-.58,-.45,.4],wallNear:[-1.22,-.94,-.6,.25],wallUpper:[-.7,.7,-1.08,-.8],floorNear:[-.65,.65,1.0,1.38],floorFar:[-.9,.9,1.55,1.95],centre:[-.18,.18,-.15,.15]};
  const out={};
  for(const [name,[x0,x1,y0,y1]]of Object.entries(regions)){
    const sum=[0,0,0];let count=0,lit=0,max=0,grey=0,grey2=0;
    for(let y=Math.max(0,Math.ceil(cy+y0*h));y<Math.min(a.height,cy+y1*h);y++)for(let x=Math.max(0,Math.ceil(cx+x0*w));x<Math.min(a.width,cx+x1*w);x++){
      const k=(y*a.width+x)*4,d=[0,1,2].map(c=>b.data[k+c]-a.data[k+c]);d.forEach((n,c)=>sum[c]+=n);if(Math.max(...d)>6)lit++;max=Math.max(max,...d.map(Math.abs));const g=(b.data[k]+b.data[k+1]+b.data[k+2])/3;grey+=g;grey2+=g*g;count++;
    }
    out[name]={count,mean:sum.map(n=>n/count),litRatio:lit/count,max,textureStd:Math.sqrt(Math.max(0,grey2/count-(grey/count)**2))};
  }
  return out;
},{before,after,id});}
function checkLight(m,color){
  const dominant=color==='green'?1:0;
  for(const [region,min] of [['frame',8],['wallNear',4],['wallUpper',4],['floorNear',8],['floorFar',3]]){
    assert(m[region].mean[dominant]>min,region+' reçoit une lumière étendue');
    assert(m[region].textureStd>5,region+' conserve sa texture');
  }
  assert(m.floorNear.litRatio>.55&&m.floorFar.litRatio>.3,'Projection large, pas seulement un trait');
  const c=m.floorNear.mean;
  if(color==='green')assert(c[1]>c[0]+3&&c[1]>c[2]+2,'Projection émeraude');
  else assert(c[0]>c[1]+2&&c[1]>c[2]+2,'Projection ambrée');
  assert(m.centre.max<8,'Lettres et facettes centrales conservées');
}

test('P2C lumière sur pierre et sol, survol/focus/retrait et resize',async()=>{
  let context;
  try{
    context=await firefox.launchPersistentContext(profile,{channel:'moz-system',executablePath:'C:/Program Files (x86)/Mozilla Firefox/firefox.exe',headless:false,viewport:null,locale:'fr-FR',env});report.browser=context.browser()?.version();
    await context.addInitScript(()=>{const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...args){return open.call(this,'recette-alpha-p2b-'+name,...args);};});
    await context.route('**/*',route=>{const u=new URL(route.request().url());return ['http:','https:'].includes(u.protocol)&&u.origin!==origin?route.abort():route.continue();});
    const page=context.pages()[0]||await context.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
    const ready=()=>page.waitForFunction(()=>document.body?.dataset.ready==='true');
    await page.goto(origin+'/code/menu-principal.html');await ready();assert(page.url().endsWith('/menu-principal.html'),'Profil réel déjà existant requis');const initial=await profileState(page);
    const marker='P2C-RECETTE-'+process.pid,title=await page.title();await page.evaluate(t=>{document.title=t;},marker);await page.bringToFront();
    const nativeScript=path.join(proof,'maximise.ps1');
    fs.writeFileSync(nativeScript,String.raw`param([string]$Marker)
Add-Type -AssemblyName System.Windows.Forms
Add-Type @'
using System;using System.Runtime.InteropServices;
public class P2CWindow {
 [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr h,int n);
 [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr h);
}
'@
$target=@(Get-Process firefox | Where-Object {$_.MainWindowTitle -like "$Marker*"})
if($target.Count -ne 1){throw 'Isolated Firefox window not found'}
$handle=$target[0].MainWindowHandle
[P2CWindow]::ShowWindowAsync($handle,3) | Out-Null
[P2CWindow]::SetForegroundWindow($handle) | Out-Null
for($i=0;$i -lt 40 -and -not [P2CWindow]::IsZoomed($handle);$i++){Start-Sleep -Milliseconds 50}
if(-not [P2CWindow]::IsZoomed($handle)){throw 'Firefox not maximised'}
$screen=[System.Windows.Forms.Screen]::FromHandle($handle)
@{maximised=$true;screenWidth=$screen.Bounds.Width;screenHeight=$screen.Bounds.Height;firefoxPid=$target[0].Id} | ConvertTo-Json
`,'utf8');
    report.native=JSON.parse(execFileSync('powershell.exe',['-NoProfile','-File',nativeScript,'-Marker',marker],{env,windowsHide:true,encoding:'utf8'}));
    assert.equal(report.native.screenWidth,1920);assert.equal(report.native.screenHeight,1080);await page.evaluate(t=>{document.title=t;},title);await page.keyboard.press('Control+0');
    for(const size of ['natif','etroit']){
      if(size==='etroit')await page.setViewportSize({width:1100,height:800});
      await page.mouse.move(5,5);await page.locator('body').click({position:{x:5,y:5}});await settle(page);const g=await geometry(page);report.layouts.push({size,...g});assert(g.scrollWidth<=g.width&&g.scrollHeight<=g.height,'Pas de scroll');
      const before=await snapshot(page,size+'-repos');
      for(const [id,color]of [['menu-collection','green'],['menu-settings','amber']]){
        await page.locator('#'+id).hover();await settle(page);const after=await snapshot(page,size+'-'+id+'-hover');assert.deepEqual(await geometry(page),g,'Aucun déplacement de la scène');
        const m=await measure(page,before,after,id);report.light.push({size,id,color,regions:m});checkLight(m,color);
        await page.mouse.move(5,5);await settle(page);const off=await snapshot(page,size+'-'+id+'-retrait');const gone=await measure(page,before,off,id);assert(Object.values(gone).every(r=>r.max<2),'Retour au repos réel');
      }
      if(size==='natif')for(const id of ['menu-collection','menu-settings']){await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),id);assert(await page.locator('#'+id).evaluate(n=>n.matches(':focus-visible')));await settle(page);await snapshot(page,'focus-'+id);}
      await page.locator('body').click({position:{x:5,y:5}});await settle(page);
    }
    for(const id of ['menu-multi','menu-solo','menu-campaign','menu-stats']){assert(await page.locator('#'+id).isDisabled());await page.locator('#'+id).hover();assert(await page.locator('.gem-aura').evaluateAll(nodes=>nodes.every(n=>Number(getComputedStyle(n).opacity)===0)));}
    await page.getByRole('link',{name:'Collection',exact:true}).click();await page.waitForURL('**/code/collection.html?from=menu');await page.getByRole('link',{name:'Menu principal',exact:true}).click();await ready();
    await page.getByRole('link',{name:'Paramètres',exact:true}).click();await ready();await page.getByRole('button',{name:'Menu principal',exact:true}).click();await ready();
    assert.deepEqual(await profileState(page),initial,'Simple recette sans mutation des profils');assert.deepEqual(report.errors,[]);report.passed=true;
  }finally{await context?.close();fs.writeFileSync(path.join(proof,'resultats-p2c.json'),JSON.stringify(report,null,2));}
});
