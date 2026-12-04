import assert from 'node:assert/strict';
import {openP6C} from './alpha-p6c-native.mjs';
function position(img){
 const s=getComputedStyle(img),w=img.clientWidth,h=img.clientHeight,k=Math.max(w/img.naturalWidth,h/img.naturalHeight),parts=s.objectPosition.split(' '),p=parseFloat(parts[1])/100;
 return{width:w,height:h,natural:[img.naturalWidth,img.naturalHeight],objectPosition:s.objectPosition,gem:{x:(500*k+(w-img.naturalWidth*k)*.5)/w,y:(711*k+(h-img.naturalHeight*k)*p)/h}};
}
export async function verifyP6CFraming(game,collection,shot){
 await openP6C(game,'zerbite-choc');
 await game.evaluate(()=>{
  const overlay=document.createElement('div');overlay.id='p6c-crop-comparison';overlay.style.cssText='position:fixed;inset:0;background:#100b18;z-index:200000;display:flex;align-items:center;justify-content:center';
  const shadow=overlay.attachShadow({mode:'closed'}),style=document.createElement('style');style.textContent=[...document.querySelectorAll('style')].map(n=>n.textContent).join('\n')+'\n.canonical-card-preview{position:relative!important;left:auto!important;top:auto!important;transform:none!important;margin:0!important}.fc-zoom{opacity:1!important;animation:none!important}.before .fz-img{object-position:center 50%!important}.comparison-column{display:flex;flex-direction:column;align-items:center;gap:14px;font:20px Georgia}.comparison-column>span{color:#f5dc9a}.crop-guide{position:absolute;inset:0;pointer-events:none;z-index:20;background:linear-gradient(to right,transparent 49.7%,#ff7cf6 49.7%,#ff7cf6 50.3%,transparent 50.3%),linear-gradient(to bottom,transparent 49.7%,#ff7cf6 49.7%,#ff7cf6 50.3%,transparent 50.3%)}';
  const stage=document.createElement('div');stage.style.cssText='display:flex;gap:70px';
  stage.innerHTML='<div class="comparison-column before"><span>P6B — gemme trop haute</span>'+buildCanonicalCardPreview('S000064')+'</div><div class="comparison-column after"><span>P6C — centre de la gemme au repère</span>'+buildCanonicalCardPreview('S000064')+'</div>';
  for(const art of stage.querySelectorAll('.fc-zoom-art')){const guide=document.createElement('div');guide.className='crop-guide';art.style.position='relative';art.append(guide);}
  shadow.append(style,stage);overlay.comparison=stage;document.body.append(overlay);
 });
 await game.evaluate(async()=>{for(const n of document.getElementById('p6c-crop-comparison').comparison.querySelectorAll('img'))await n.decode().catch(()=>{});});
 const native=await game.evaluate(fn=>{const calc=new Function('img','return ('+fn+')(img)'),root=document.getElementById('p6c-crop-comparison').comparison;return{before:calc(root.querySelector('.before .fz-img')),after:calc(root.querySelector('.after .fz-img'))};},position.toString());
 assert(Math.abs(native.after.gem.y-.5)<.05);assert(Math.abs(native.after.gem.x-.5)<.05);assert(Math.abs(native.after.gem.y-.5)<Math.abs(native.before.gem.y-.5));
 await shot(game,'LARME-COMPARAISON-REPERE');
 await game.evaluate(()=>document.getElementById('p6c-crop-comparison').comparison.querySelectorAll('.crop-guide').forEach(n=>n.remove()));
 await shot(game,'LARME-COMPARAISON-SANS-REPERE');await game.evaluate(()=>document.getElementById('p6c-crop-comparison').remove());
 await collection.goto('http://127.0.0.1:4173/code/collection.html',{waitUntil:'load'});await collection.waitForFunction(()=>document.body.dataset.ready==='true');
 await collection.getByRole('button',{name:/Non obtenables/i,exact:true}).click();
 await collection.locator('#search').fill('S000064');
 await collection.locator('#cards-grid .ccard[data-card-id="S000064"]').click();
 await collection.locator('#card-detail .detail-card .ccard-art').evaluate(n=>n.decode());
 const collectionResult=await collection.locator('#card-detail .detail-card .ccard-art').evaluate(position);
 assert(Math.abs(collectionResult.gem.y-.5)<.05);assert.equal(collectionResult.objectPosition,'50% 35%');
 const related=await collection.locator('#detail-related .ccard').first().getAttribute('data-card-id');assert.equal(related,'H000037');
 await shot(collection,'LARME-COLLECTION');
 return{native,collection:collectionResult,firstRelated:related};
}
