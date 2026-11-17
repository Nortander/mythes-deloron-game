import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {firefox} from 'playwright';

const origin='http://127.0.0.1:4173';
const proof=path.resolve(process.env.ALPHA_P2B_PROOF||fs.mkdtempSync('.local/ALPHA-P2B-TEST-'));
fs.mkdirSync(proof,{recursive:true});
const temp=path.join(proof,'tmp');fs.mkdirSync(temp,{recursive:true});
const env={...process.env,TEMP:temp,TMP:temp};
const results={passed:false,layouts:[],auras:[],captures:[],errors:[]};
const natural={width:1672,height:941};

async function screenshot(page,name){
  await page.evaluate(()=>document.fonts.ready);
  await page.locator('#menu-image').evaluate(image=>image.decode());
  const buffer=await page.screenshot({path:path.join(proof,name+'.png'),fullPage:false});
  results.captures.push(name+'.png');return buffer.toString('base64');
}
async function layout(page,label,cover=true){
  const m=await page.evaluate(()=>{
    const box=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
    return {width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scale:visualViewport.scale,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,image:box(document.querySelector('#menu-image')),footer:box(document.querySelector('footer')),controls:[...document.querySelectorAll('.menu-zone')].map(n=>({id:n.id,...box(n)}))};
  });
  results.layouts.push({label,...m});
  assert(m.scrollWidth<=m.width&&m.scrollHeight<=m.height,'Aucun scroll ajouté');
  assert(Math.abs(m.image.width/m.image.height-natural.width/natural.height)<.002,'Image proportionnelle');
  if(cover)assert(m.image.x<=.5&&m.image.y<=.5&&m.image.x+m.image.width>=m.width-.5&&m.image.y+m.image.height>=m.height-.5,'Décor couvre tout le viewport, sans bande réservée');
  // Source-space bounds include the logo/spire and all six stone frames, not just hit centres.
  for(const [x,y] of [[200,125],[1435,125],[200,675],[1435,675]]){
    const px=m.image.x+x*m.image.width/natural.width,py=m.image.y+y*m.image.height/natural.height;
    assert(px>=-1&&px<=m.width+1&&py>=-1&&py<=m.height+1,'Logo et six encadrements non coupés');
  }
  assert(m.footer.y>=0&&m.footer.y+m.footer.height<=m.height,'Notes visibles sur le décor');
  for(const [id,x,y] of [['menu-collection',918.3,535.1],['menu-settings',1327,576.4]]){
    const b=m.controls.find(b=>b.id===id);
    assert(Math.abs(b.x+b.width/2-(m.image.x+x*m.image.width/natural.width))<2,'Abscisse liée au visuel');
    assert(Math.abs(b.y+b.height/2-(m.image.y+y*m.image.height/natural.height))<2,'Ordonnée liée au visuel');
    assert(b.x>=0&&b.y>=0&&b.x+b.width<=m.width&&b.y+b.height<=m.height,'Contrôle entièrement accessible');
  }
  await screenshot(page,label);return m;
}
async function settleEffect(page){await page.waitForTimeout(240);}
async function comparePixels(page,before,after,id){
  return page.evaluate(async({before,after,id})=>{
    const pixels=async encoded=>{const blob=await(await fetch('data:image/png;base64,'+encoded)).blob();const bitmap=await createImageBitmap(blob);const c=new OffscreenCanvas(bitmap.width,bitmap.height);const ctx=c.getContext('2d');ctx.drawImage(bitmap,0,0);return ctx.getImageData(0,0,c.width,c.height);};
    const a=await pixels(before),b=await pixels(after),node=document.getElementById(id);
    const r=node.getBoundingClientRect(),w=node.offsetWidth,h=node.offsetHeight;
    let angle=0;
    for(let ancestor=node;ancestor&&ancestor!==document.body;ancestor=ancestor.parentElement){
      const transform=getComputedStyle(ancestor).transform;
      if(transform!=='none'){const m=new DOMMatrixReadOnly(transform);angle+=Math.atan2(m.b,m.a);}
    }
    const polygon=[[.16,0],[.84,0],[1,.18],[1,.82],[.84,1],[.16,1],[0,.82],[0,.18]].map(([x,y])=>[(x-.5)*w,(y-.5)*h]);
    function inside(x,y){let odd=false;for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){const [xi,yi]=polygon[i],[xj,yj]=polygon[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)odd=!odd;}return odd;}
    const sums=[0,0,0];let count=0,lit=0,centreMax=0;
    for(let y=Math.max(0,Math.floor(r.y-28));y<Math.min(a.height,r.y+r.height+28);y++)for(let x=Math.max(0,Math.floor(r.x-28));x<Math.min(a.width,r.x+r.width+28);x++){
      const dx=x-(r.x+r.width/2),dy=y-(r.y+r.height/2),lx=dx*Math.cos(angle)+dy*Math.sin(angle),ly=-dx*Math.sin(angle)+dy*Math.cos(angle);
      const k=(y*a.width+x)*4,delta=[0,1,2].map(c=>b.data[k+c]-a.data[k+c]);
      if(Math.abs(lx)<w*.2&&Math.abs(ly)<h*.2)centreMax=Math.max(centreMax,...delta.map(Math.abs));
      if(inside(lx,ly))continue;
      let distance=Infinity;
      for(let i=0;i<polygon.length;i++){const p=polygon[i],q=polygon[(i+1)%polygon.length],vx=q[0]-p[0],vy=q[1]-p[1],t=Math.max(0,Math.min(1,((lx-p[0])*vx+(ly-p[1])*vy)/(vx*vx+vy*vy)));distance=Math.min(distance,Math.hypot(lx-p[0]-t*vx,ly-p[1]-t*vy));}
      if(distance>=4&&distance<=17){count++;delta.forEach((d,c)=>sums[c]+=d);if(Math.max(...delta)>5)lit++;}
    }
    return {count,lit,mean:sums.map(n=>n/count),centreMax};
  },{before,after,id});
}

test('P2B plein cadre, auras extérieures réelles et clics après resize',async()=>{
  let context;
  try{
    context=await firefox.launchPersistentContext(path.join(proof,'firefox-p2b'),{channel:'moz-system',executablePath:'C:/Program Files (x86)/Mozilla Firefox/firefox.exe',headless:false,viewport:null,locale:'fr-FR',env});
    results.browser=context.browser()?.version();
    await context.addInitScript(()=>{const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...args){return open.call(this,'recette-alpha-p2b-'+name,...args);};});
    await context.route('**/*',route=>{const u=new URL(route.request().url());return ['http:','https:'].includes(u.protocol)&&u.origin!==origin?route.abort():route.continue();});
    const page=context.pages()[0]||await context.newPage();page.on('pageerror',e=>results.errors.push(String(e)));
    const ready=()=>page.waitForFunction(()=>document.body?.dataset.ready==='true');
    await page.goto(origin+'/code/menu-principal.html');await ready();
    if(page.url().endsWith('/bienvenue.html')){await page.getByRole('textbox',{name:'Votre pseudo',exact:true}).fill('Revue P2B');await page.getByRole('button',{name:'Créer le profil',exact:true}).click();await page.waitForURL('**/code/menu-principal.html');await ready();}
    const marker='P2B-RECETTE-'+process.pid;
    await page.goto('about:blank');await page.evaluate(t=>{document.title=t;},marker);await page.bringToFront();
    const nativeScript=path.join(proof,'maximise-firefox.ps1');
    fs.writeFileSync(nativeScript,String.raw`param([string]$Marker)
Add-Type -AssemblyName System.Windows.Forms
Add-Type @'
using System;using System.Runtime.InteropServices;
public class P2BWindow {
 [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr h,int n);
 [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr h);
}
'@
$target=@(Get-Process firefox | Where-Object {$_.MainWindowTitle -like "$Marker*"})
if($target.Count -ne 1){throw 'Isolated Firefox window not found'}
$handle=$target[0].MainWindowHandle
[P2BWindow]::ShowWindowAsync($handle,3) | Out-Null
[P2BWindow]::SetForegroundWindow($handle) | Out-Null
for($i=0;$i -lt 40 -and -not [P2BWindow]::IsZoomed($handle);$i++){Start-Sleep -Milliseconds 50}
if(-not [P2BWindow]::IsZoomed($handle)){throw 'Firefox not maximised'}
$screen=[System.Windows.Forms.Screen]::FromHandle($handle)
@{maximised=$true;screenWidth=$screen.Bounds.Width;screenHeight=$screen.Bounds.Height;firefoxPid=$target[0].Id} | ConvertTo-Json
`,'utf8');
    results.native=JSON.parse(execFileSync('powershell.exe',['-NoProfile','-File',nativeScript,'-Marker',marker],{env,windowsHide:true,encoding:'utf8'}));
    assert.equal(results.native.screenWidth,1920);assert.equal(results.native.screenHeight,1080);
    await page.goto(origin+'/code/menu-principal.html');await ready();await page.keyboard.press('Control+0');await page.mouse.move(5,5);
    await layout(page,'menu-natif-repos');
    for(const [id,color] of [['menu-collection','green'],['menu-settings','amber']]){
      await page.mouse.move(5,5);await page.locator('body').click({position:{x:5,y:5}});await settleEffect(page);
      const imageBefore=await page.locator('#menu-image').boundingBox();
      const before=await screenshot(page,id+'-repos');await page.locator('#'+id).hover();await settleEffect(page);const after=await screenshot(page,id+'-survol');
      assert.deepEqual(await page.locator('#menu-image').boundingBox(),imageBefore,'Survol sans défilement programmatique du décor');
      const pixels=await comparePixels(page,before,after,id);results.auras.push({id,color,...pixels});
      assert(pixels.lit>100&&pixels.lit/pixels.count>.3,'Halo visible dans la couronne extérieure');
      if(color==='green')assert(pixels.mean[1]>pixels.mean[0]+3&&pixels.mean[1]>pixels.mean[2]+3,'Aura verte');
      else assert(pixels.mean[0]>pixels.mean[1]+2&&pixels.mean[1]>pixels.mean[2]+2,'Aura ambre');
      assert(pixels.centreMax<8,'Centre et libellé préservés');
      await page.mouse.move(5,5);await settleEffect(page);const returned=await screenshot(page,id+'-retour-repos');const off=await comparePixels(page,before,returned,id);assert(off.mean.every(n=>Math.abs(n)<.1),'Aucun halo persistant');
    }
    await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'menu-collection');assert(await page.locator('#menu-collection').evaluate(n=>n.matches(':focus-visible')));await settleEffect(page);await screenshot(page,'focus-collection');
    await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'menu-settings');await settleEffect(page);await screenshot(page,'focus-parametres');
    await page.locator('body').click({position:{x:5,y:5}});await settleEffect(page);
    await page.setViewportSize({width:1920,height:900});await layout(page,'menu-1920x900');
    await page.setViewportSize({width:1100,height:800});await layout(page,'menu-1100x800');
    await page.getByRole('link',{name:'Collection',exact:true}).click();await page.waitForURL('**/code/collection.html?from=menu');await page.getByRole('link',{name:'Menu principal',exact:true}).click();await ready();
    await page.setViewportSize({width:1920,height:900});await page.getByRole('link',{name:'Paramètres',exact:true}).click();await ready();await page.getByRole('button',{name:'Menu principal',exact:true}).click();await ready();
    for(const id of ['menu-multi','menu-solo','menu-campaign','menu-stats']){assert(await page.locator('#'+id).isDisabled());const b=await page.locator('#'+id).boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2);assert(page.url().endsWith('/menu-principal.html'));}
    await page.mouse.move(5,5);
    await page.setViewportSize({width:1100,height:1200});await layout(page,'repli-1100x1200',false);
    await page.setViewportSize({width:2400,height:600});await layout(page,'repli-2400x600',false);
    assert.deepEqual(results.errors,[]);results.passed=true;
  }finally{await context?.close();fs.writeFileSync(path.join(proof,'resultats-p2b.json'),JSON.stringify(results,null,2));}
});
