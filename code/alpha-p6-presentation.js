/* P6 causal visuals: one cancellable queue, physical identities, native mutations. */
(()=>{
'use strict';
const rt=AlphaP6Runtime,trace=[],snapshots=new WeakMap(),ghosts=new Set(),masks=new Map();
const durations=Object.freeze({pulse:480,flight:640,enlarge:1050,settle:120,messageMinimum:2600,messageMaximum:11000,word:245});
let scale=1,action=null,setupDepth=0,autoScope=null,resolvingSpell=null;
const queue=AlphaP6PresentationCore.createQueue({sleep:(ms,signal)=>AlphaP6PresentationCore.delay(ms*scale,signal),onEvent:e=>{trace.push(e);if(trace.length>12000)trace.splice(0,2000);}});

const turnTrace=(event)=>trace.push({time:performance.now(),...event});
const turnGates=new Map(),nativeNotices=new Set();
const turnKey=p=>[queue.epoch,turnSequence,playerKey(p)].join(':');
const turns={
 begin(p){const identity={epoch:queue.epoch,turn:turnSequence,player:playerKey(p)},key=turnKey(p);if(identity.player===currentPlayer){for(const [oldKey,gate] of turnGates)if(oldKey!==key&&!gate.snapshot().ready)gate.cancel();}if(!turnGates.has(key)){turnGates.set(key,AlphaP6PresentationCore.createTurnGate(identity,turnTrace));turnTrace({phase:'turn-intent',...identity});}return turnGates.get(key);},
 async announce(p,stage,show){const gate=this.begin(p),identity=gate.snapshot();turnTrace({phase:'announcement-start',stage,...identity});await show();if(identity.epoch!==queue.epoch)throw AlphaP6PresentationCore.cancelled();turnTrace({phase:'announcement-end',stage,...identity});gate.mark(stage);},
 trackNotice(promise,text){const key={epoch:queue.epoch,turn:turnSequence,player:currentPlayer};nativeNotices.add(promise);turnTrace({phase:'native-message-start',text,...key});promise.then(()=>turnTrace({phase:'native-message-end',text,...key})).finally(()=>nativeNotices.delete(promise));},
 async notices(){while(nativeNotices.size)await Promise.all([...nativeNotices]);},
 async complete(p,reason){const gate=this.begin(p),identity=gate.snapshot();if(!identity.draw)gate.mark('draw',{reason:reason||'no-effective-normal-draw'});await batch15fDrainDraws();await queue.drain();await this.notices();if(identity.epoch!==queue.epoch)throw AlphaP6PresentationCore.cancelled();gate.mark('automatic');},
 async wait(p,signal){return this.begin(p).wait(signal);},
 snapshot(p){return this.begin(p).snapshot();},
 reset(){for(const gate of turnGates.values())gate.cancel();turnGates.clear();nativeNotices.clear();}
};
window.AlphaP6Turns=turns;

const colors={sort:'#b45aff',edn:'#b45aff',edb:'#52df7e',edg:'#7de8ff',hum:'#26c4ec',div:'#dfcd8c'};
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const rect=n=>{const r=n?.getBoundingClientRect?.();return r&&r.width&&r.height?{left:r.left,top:r.top,width:r.width,height:r.height}:null;};
function remember(n){if(n){const box=rect(n);if(box)snapshots.set(n,{box,html:n.outerHTML,round:getComputedStyle(n).borderRadius});}return n;}
const zone=(p,name)=>qs(playerSelectors(playerState(p))[name]);
const hand=(p,id)=>{const owner=playerState(p),container=zone(owner,'hand'),index=owner?.batch03HandOccurrences?.indexOf(id);return container?.querySelector('[data-hand-occurrence="'+CSS.escape(id||'')+'"]')||(index>=0?container?.children[index]:null)||container;};
function physical(p,id,where='board'){
 if(where==='hand')return hand(p,id);
 if(where==='deck'||where==='graveyard')return zone(p,where==='deck'?'deckBack':'cemetery');
 return document.querySelector('.fc[data-instance="'+CSS.escape(id||'')+'"],.fc[data-p6-physical-occurrence="'+CSS.escape(id||'')+'"]')||zone(p,'appro');
}
function host(html,box){
 const n=document.createElement('div');n.className='p6-presentation-visual';n.setAttribute('aria-hidden','true');
 Object.assign(n.style,{position:'fixed',left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px',pointerEvents:'none',zIndex:'25000'});
 // Closed shadow prevents global native .fc queries from seeing presentation copies.
 const shadow=n.attachShadow({mode:'closed'}),css=document.createElement('style');css.textContent=[...document.querySelectorAll('style')].map(n=>n.textContent).join('\n')+'\n*{pointer-events:none!important}.fc,.hc{margin:0!important}.fc-zoom{opacity:1!important;animation:none!important}.canonical-card-preview{position:absolute!important;left:0!important;top:0!important;max-height:none!important}';
 shadow.append(css);const holder=document.createElement('div');holder.style.cssText='width:100%;height:100%';holder.innerHTML=html;shadow.append(holder);n.visualContent=holder;document.body.append(n);ghosts.add(n);return n;
}
const remove=n=>{n?.remove();ghosts.delete(n);};
const metadata=(n,extra)=>({instance:n?.dataset?.instance||n?.dataset?.handOccurrence||null,...extra});
function pulse(n,tone='sort',extra={}){
 if(typeof n!=='function')remember(n);return queue.enqueue('pulse',async ctx=>{
  let target=typeof n==='function'?n():n;
  if(extra.event==='tears-in-deck')target=target?.querySelector('.deck-layer:last-child')||target;remember(target);
  const live=target?.isConnected?target:null,snapshot=snapshots.get(target);
  if(!live&&!snapshot){ctx.trace('not-represented',{});return;}
  const replacement=live?null:host(snapshot.html,snapshot.box),support=live||replacement;
  if(replacement)replacement.style.borderRadius=snapshot.round;
  const duration=extra.event==='ring-application'?1050:durations.pulse;
  const color=tone==='sort'?colors.sort:(colors[tone]?facColor(tone):tone),old=getComputedStyle(support).boxShadow;let animation;
  const deckColumn=extra.event==='tears-in-deck'?live?.closest('.dc-j1,.dc-j2'):null,previousZ=deckColumn?.style.zIndex;
  if(deckColumn)deckColumn.style.zIndex='25001';
  ctx.trace('support-geometry',{rect:rect(support),round:getComputedStyle(support).borderRadius,actualDeck:!!deckColumn});
  try{if(!reduced())animation=support.animate([{boxShadow:old},{boxShadow:'0 0 0 3px '+color+',0 0 30px '+color,offset:.45},{boxShadow:old}],{duration:duration*scale,easing:'ease-in-out'});await ctx.wait(duration);}
  finally{animation?.cancel();if(deckColumn)deckColumn.style.zIndex=previousZ;remove(replacement);}
 },metadata(n,{tone,...extra}));
}
const faceHtml=(id,p,source)=>buildCanonicalCardPreview(id,{player:playerState(p),sourceElement:source,sourceType:'p6-presentation'});
const privateProjection=p=>!!window.AlphaP7Solo&&playerKey(p)!==window.AlphaP7Solo.localPlayerKey;
const privateBackHtml=p=>'<div class="p7-private-card-back" style="width:100%;height:100%"><img src="'+escapeHtml(playerState(p).back)+'" alt="" style="width:100%;height:100%;object-fit:contain"></div>';
function flight({player,cardId,from,to,occurrenceId,hidden=false,onArrival,consumeFrom=false}){
 remember(from);return queue.enqueue('flight',async ctx=>{
  const a=rect(from)||snapshots.get(from)?.box||rect(zone(player,'deckBack')),b=rect(to)||a;
  if(!a||!b){ctx.commit(()=>onArrival?.());ctx.trace('arrival',{represented:false});return;}
  const back=document.getElementById(playerSelectors(playerState(player)).deckImg)?.src||'';
  const html=hidden?'<div style="width:100%;height:100%;border:2px solid #c8a84b;border-radius:8px;background:#100b19 url(\''+back+'\') center/cover"></div>':faceHtml(cardId,player,from);
  const box={left:a.left+a.width/2-60,top:a.top+a.height/2-620*60/342,width:120,height:620*120/342};
  const item=host(html,box),visual=item.visualContent.firstElementChild;
  if(consumeFrom&&from)from.style.visibility='hidden';
  if(!hidden&&visual)Object.assign(visual.style,{width:'342px',height:'620px',transformOrigin:'top left',transform:'scale('+box.width/342+')'});
  const arrivalScale=Math.max(.25,Math.min(1,b.width/box.width,b.height/box.height));
  ctx.trace('geometry',{width:box.width,height:box.height,contentHeight:visual?.getBoundingClientRect().height||0,arrivalScale});
  let animation;try{if(!reduced())animation=item.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+(b.left+b.width/2-box.left-box.width/2)+'px,'+(b.top+b.height/2-box.top-box.height/2)+'px) scale('+arrivalScale+')',opacity:.8}],{duration:durations.flight*scale,easing:'cubic-bezier(.3,.1,.25,1)',fill:'forwards'});await ctx.wait(durations.flight);ctx.commit(()=>onArrival?.());ctx.trace('arrival',{});await ctx.wait(durations.settle);}
  finally{animation?.cancel();remove(item);}
 },{player:playerKey(player),cardId:hidden?null:cardId,occurrenceId,hidden,groupTransfer:consumeFrom});
}
function enlarge(p,id,source,{publicCard=false,holdMs=durations.enlarge}={}){
 remember(source);return queue.enqueue('enlarge',async ctx=>{
  const item=host(faceHtml(id,p,source),{left:innerWidth/2-171,top:Math.max(14,(innerHeight-620)/2),width:342,height:620});
  if(publicCard)document.documentElement.append(item); // outside any transformed board/body containing block
  let animation;const visual=item.visualContent.firstElementChild;
  const place=()=>{if(!publicCard)return;const viewport=window.visualViewport,w=viewport?.width||innerWidth,h=viewport?.height||innerHeight,x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0,fit=Math.min(1,(w-48)/342,(h-48)/620);Object.assign(item.style,{left:(x+(w-342*fit)/2)+'px',top:(y+(h-620*fit)/2)+'px',width:342*fit+'px',height:620*fit+'px',zIndex:'27000'});for(const[k,v]of Object.entries({position:'absolute',left:'0',top:'0',width:'342px',height:'620px','max-height':'none',transition:'none',animation:'none',opacity:'1',transform:'scale('+fit+')','transform-origin':'top left'}))visual.style.setProperty(k,v,'important');ctx.trace('public-card-layout',{viewport:{x,y,width:w,height:h},rect:visual.getBoundingClientRect().toJSON()});};
  try{ctx.trace('effective-cost',{text:item.visualContent.querySelector('.fc-zoom-cost-z')?.textContent});if(!publicCard){await ctx.wait(holdMs);return;}place();addEventListener('resize',place);window.visualViewport?.addEventListener('resize',place);ctx.trace('public-card-entry',{duration:180});animation=item.animate([{opacity:0},{opacity:1}],{duration:180*scale,fill:'both'});await ctx.wait(180);ctx.trace('public-card-hold',{duration:holdMs,rect:visual.getBoundingClientRect().toJSON()});await ctx.wait(holdMs);ctx.trace('public-card-exit',{duration:180});animation.cancel();animation=item.animate([{opacity:1},{opacity:0}],{duration:180*scale,fill:'both'});await ctx.wait(180);}finally{removeEventListener('resize',place);window.visualViewport?.removeEventListener('resize',place);animation?.cancel();remove(item);}
 },metadata(source,{cardId:id,publicCard,holdMs}));
}
function message(text,details={}){
 const ms=Math.min(durations.messageMaximum,Math.max(durations.messageMinimum,1000+text.trim().split(/\s+/).length*durations.word));
 return queue.enqueue('message',async ctx=>{
  const n=document.createElement('div');n.className='p6-presentation-message';n.setAttribute('role','status');n.textContent=text;
  n.style.cssText='position:fixed;left:15%;right:15%;top:43%;z-index:26000;white-space:pre-line;padding:24px 30px;border:1px solid #c8a84b;border-radius:14px;background:rgba(15,9,23,.97);color:#f5dc9a;text-align:center;font:20px/1.5 Georgia;box-shadow:0 0 35px #000;pointer-events:none';
  document.body.append(n);ghosts.add(n);try{await ctx.wait(ms);}finally{remove(n);}
 },{text,duration:ms,...details});
}

async function createTears(p,source) {
 const cards=[],w=145,h=620*w/342,step=86,pad=45,gw=w+step*4+pad*2,gh=h+100;
 const left=(innerWidth-gw)/2,top=Math.max(24,(innerHeight-gh)/2),angles=[-8,-4,0,4,8];
 try {
  await queue.enqueue('tear-group',async ctx=>{
   const outlines=[];
   for(let i=0;i<5;i++){
    const x=pad+i*step,y=pad+Math.abs(i-2)*5;
    const item=host(privateProjection(p)?privateBackHtml(p):faceHtml('S000064',p,null),{left:left+x,top:top+y,width:w,height:h});
    const visual=item.visualContent.firstElementChild;
    if(!privateProjection(p))Object.assign(visual.style,{width:'342px',height:'620px',transformOrigin:'top left',transform:'scale('+w/342+')'});
    item.dataset.tearGroupCard=String(i);item.style.transform='rotate('+angles[i]+'deg)';
    cards.push(item);
    outlines.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(18*w/342)+'" transform="rotate('+angles[i]+' '+(x+w/2)+' '+(y+h/2)+')"/>');
   }
   await Promise.all(cards.flatMap(item=>[...item.visualContent.querySelectorAll('img')].map(img=>img.decode().catch(()=>{}))));
   ctx.check();
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 '+gw+' '+gh);svg.dataset.tearGroupHalo='union';
   svg.style.cssText='position:fixed;left:'+left+'px;top:'+top+'px;width:'+gw+'px;height:'+gh+'px;overflow:visible;pointer-events:none;z-index:25001';
   svg.innerHTML='<defs><filter id="tear-union" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="expanded"/><feComposite in="expanded" in2="SourceAlpha" operator="out" result="edge"/><feFlood flood-color="'+colors.sort+'" result="purple"/><feComposite in="purple" in2="edge" operator="in" result="outline"/><feGaussianBlur in="outline" stdDeviation="9" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="outline"/></feMerge></filter></defs><g fill="white" filter="url(#tear-union)">'+outlines.join('')+'</g>';
   document.body.append(svg);ghosts.add(svg);
   let animation;
   try {
    ctx.trace('group-visible',{count:cards.length,silhouette:'union-rounded-cards',sourceInstance:source?.dataset.instance});
    if(!reduced())animation=svg.animate([{opacity:0},{opacity:1,offset:.4},{opacity:0}],{duration:durations.pulse*scale,easing:'ease-in-out'});
    await ctx.wait(durations.pulse);
   }finally{animation?.cancel();remove(svg);}
  },{player:playerKey(p),cardId:'S000064',count:5,tone:'sort'});
  for(let i=0;i<cards.length;i++){
   await flight({player:p,cardId:'S000064',from:cards[i],to:zone(p,'deckBack'),hidden:privateProjection(p),consumeFrom:true,onArrival:()=>{addEntryToRuntimeZone(p,'deck','S000064');updateDeckCount(p);}});
   remove(cards[i]);
  }
 }finally{cards.forEach(remove);}
}
function illuminateTear(p,occurrence) {
 return queue.enqueue('tear-transform',async ctx=>{
  let support=hand(p,occurrence);if(!support||support===zone(p,'hand'))return;
  const light=document.createElement('div');light.dataset.tearLight=occurrence;
  light.style.cssText='position:absolute;inset:0;border-radius:inherit;background:#fff9e6;box-shadow:0 0 30px #fff3bb;z-index:100;pointer-events:none';
  const frame=support.querySelector('.hc-frame')||support;frame.append(light);
  let animation;
  try {
   ctx.trace('light-start',{occurrenceId:occurrence,masked:masks.has(occurrence),surface:'whole-card'});
   if(!reduced())animation=light.animate([{opacity:0},{opacity:1,offset:.35},{opacity:1}],{duration:600*scale,fill:'forwards'});
   await ctx.wait(600);animation?.cancel();light.style.opacity='1';
   // Move the same opaque light to the rebuilt physical card before any paint.
   ctx.commit(()=>{masks.delete(occurrence);refreshHand(p);support=hand(p,occurrence);(support?.querySelector('.hc-frame')||support)?.append(light);});
   ctx.trace('reveal-under-light',{occurrenceId:occurrence,opacity:getComputedStyle(light).opacity});
   if(!reduced())animation=light.animate([{opacity:1},{opacity:0}],{duration:220*scale,fill:'forwards'});
   await ctx.wait(220);
   ctx.trace('revealed',{occurrenceId:occurrence,cardId:p.hand[p.batch03HandOccurrences.indexOf(occurrence)]});
  }finally{animation?.cancel();light.remove();}
 },{player:playerKey(p),occurrenceId:occurrence});
}
const spellNotifications=new Set();
function shouldNotifySpell(id,player,category='resolution') {
 const key=[queue.epoch,turnSequence,playerKey(player),id,category].join(':');
 if(spellNotifications.has(key)){trace.push({phase:'message-suppressed',cardId:id,player:playerKey(player),turn:turnSequence,epoch:queue.epoch,time:performance.now()});return false;}
 spellNotifications.add(key);return true;
}
function spellMessage(id,player,text) {return shouldNotifySpell(id,player)?message(text,{cardId:id,player:playerKey(player),turn:turnSequence,category:'spell-resolution'}):Promise.resolve();}

const close=()=>closeCardPreview('p6-effect-resolution');
 async function createdCard(p,id,source,tone){
  const origin=rect(source)||snapshots.get(source)?.box;if(!origin)return;
  const box={left:origin.left+origin.width/2-60,top:origin.top+origin.height/2-620*60/342,width:120,height:620*120/342};
  const item=host(privateProjection(p)?privateBackHtml(p):faceHtml(id,p,null),box),visual=item.visualContent.firstElementChild;
  if(visual&&!privateProjection(p))Object.assign(visual.style,{width:'342px',height:'620px',transformOrigin:'top left',transform:'scale('+box.width/342+')'});
  try{await pulse(item,tone,{event:'card-created',cardId:id});}finally{remove(item);}
 }
// Represent an already resolved draw through the native queue, bound to its physical hand occurrence.
const arrivalMasks=new Map(),resolvedArrivals=new Set();
function maskArrivals(p){for(const id of arrivalMasks.keys()){const n=hand(p,id);if(n?.dataset?.handOccurrence===id)n.style.visibility='hidden';}}
async function resolvedDraw(p,result,{occurrenceId,tone='#26c4ec',reason='resolved-draw',pulseArrival=true}={}){
 p=playerState(p);const index=p?.batch03HandOccurrences?.indexOf(occurrenceId),id=p?.hand[index],key=[queue.epoch,p?.key,occurrenceId,reason].join(':');
 if(!result?.success||index<0||result.handSizeAfter<=result.handSizeBefore||resolvedArrivals.has(key))return false;
 if(result.p6AutoPlayResolution?.handled||result.evolutionResolution?.handled||result.linkedKeyResolution?.handled||result.prstAutoPlayResolution?.handled)return false;
 resolvedArrivals.add(key);const token={};arrivalMasks.set(occurrenceId,token);const hidden=p.key!==(window.AlphaP7Solo?.localPlayerKey||currentPlayer);
 try{
  await queue.enqueue('resolved-hand-draw',async ctx=>{
   await new Promise(resolve=>renderPlayerHand(p,{preserveLayout:true,onLayoutReady:resolve}));ctx.check();zone(p,'hand').batch15fSettledOccurrences=JSON.stringify(ensureBatch03HandOccurrences(p));
   const node=hand(p,occurrenceId),from=rect(zone(p,'deckBack'));if(!node||!from)throw Error('DRAW_PHYSICAL_SUPPORT_MISSING');
   if(reduced()){ctx.trace('draw-flight-arrival',{hidden,reduced:true,to:rect(node),occurrenceId});if(arrivalMasks.get(occurrenceId)===token){arrivalMasks.delete(occurrenceId);node.style.removeProperty('visibility');}return;}
   const w=node.offsetWidth,h=node.offsetHeight,b=rect(node),item=host(hidden?privateBackHtml(p):node.outerHTML,{left:b.left+b.width/2-w/2,top:b.top+b.height/2-h/2,width:w,height:h}),visual=item.visualContent.firstElementChild;
   if(visual)Object.assign(visual.style,{margin:'0',width:w+'px',height:h+'px',transform:'none',visibility:'visible',transition:'none',animation:'none'});
   let animation,observer;const geometry=()=>{const target=hand(p,occurrenceId);if(!target?.isConnected)throw AlphaP6PresentationCore.cancelled();const r=rect(target),m=new DOMMatrix(getComputedStyle(target).transform),angle=Math.atan2(m.b,m.a)*180/Math.PI,zoom=Math.hypot(m.a,m.b)||1;return{r,angle,zoom};};
   const frames=()=>{const {r,angle,zoom}=geometry();return[{transform:'translate('+(from.left+from.width/2-(b.left+b.width/2))+'px,'+(from.top+from.height/2-(b.top+b.height/2))+'px) scale('+Math.min(from.width/w,from.height/h)+')',opacity:1},{transform:'translate('+(r.left+r.width/2-(b.left+b.width/2))+'px,'+(r.top+r.height/2-(b.top+b.height/2))+'px) rotate('+angle+'deg) scale('+zoom+')',opacity:1}];};
   const duration=reduced()?Math.min(120,durations.flight):durations.flight;
   const retarget=()=>{if(animation)animation.effect.setKeyframes(frames());};
   try{ctx.trace('draw-flight-start',{hidden,from,to:geometry().r,occurrenceId});animation=item.animate(frames(),{duration:duration*scale,easing:'cubic-bezier(.3,.1,.25,1)',fill:'forwards'});observer=new ResizeObserver(retarget);observer.observe(zone(p,'hand'));addEventListener('resize',retarget);await ctx.wait(duration);ctx.trace('draw-flight-arrival',{hidden,to:geometry().r,occurrenceId});}
   finally{removeEventListener('resize',retarget);observer?.disconnect();animation?.cancel();remove(item);if(arrivalMasks.get(occurrenceId)===token){arrivalMasks.delete(occurrenceId);hand(p,occurrenceId)?.style.removeProperty('visibility');}}
  },{player:p.key,cardId:hidden?null:id,occurrenceId,reason,hidden});
  if(pulseArrival)await pulse(()=>hand(p,occurrenceId),tone,{event:'resolved-draw-arrival',occurrenceId,hidden});return true;
 }finally{if(arrivalMasks.get(occurrenceId)===token){arrivalMasks.delete(occurrenceId);hand(p,occurrenceId)?.style.removeProperty('visibility');}}
}
async function draw(p,sourceCardId,tone){
 p=playerState(p);const result=drawCardFromRuntimeDeck(p,{refresh:false,sourceCardId});
 if(!result.success)return result;
 if(result.p6AutoPlayResolution?.handled){await queue.drain();return result;}
 const occurrence=batch03HandOccurrenceAt(p,p.hand.length-1);
 await flight({player:p,cardId:result.cardId,from:zone(p,'deckBack'),to:zone(p,'hand'),occurrenceId:occurrence,hidden:p.key!==(window.AlphaP7Solo?.localPlayerKey||currentPlayer),onArrival:()=>refreshHand(p)});
 await pulse(hand(p,occurrence),tone,{occurrenceId:occurrence,event:'draw-arrival'});return result;
}
async function create(p,id,tone){
 p=playerState(p);const added=addCardToHand(p,id,{refresh:false});if(!added)return false;
 refreshHand(p);const occurrence=batch03HandOccurrenceAt(p,p.hand.length-1);await pulse(hand(p,occurrence),tone,{occurrenceId:occurrence,event:'creation'});return true;
}
function reset(reason){window.AlphaP6Novice?.cancel();turns.reset();clearNativeHealingGlows();queue.reset(reason);for(const n of ghosts)n.remove();ghosts.clear();masks.clear();for(const p of [player1,player2].filter(Boolean))for(const id of arrivalMasks.keys()){const node=hand(p,id);if(node?.dataset.handOccurrence===id)node.style.removeProperty('visibility');}arrivalMasks.clear();resolvedArrivals.clear();spellNotifications.clear();autoScope=null;action=null;}
window.AlphaP6Presentation={queue,trace,durations,pulse,flight,enlarge,message,spellMessage,shouldNotifySpell,createTears,draw,resolvedDraw,create,createdCard,zone,hand,physical,remember,close,reset,drain:()=>queue.drain(),
 get resolutionSpellId(){return resolvingSpell?.id;},
 get resolutionPlayer(){return resolvingSpell?.player;},
 get busy(){return !!action||queue.busy;},get epoch(){return queue.epoch;},get scale(){return scale;},get setupDepth(){return setupDepth;},
 setTestScale(value){if(!Number.isFinite(value)||value<0||value>1)throw Error('Invalid presentation scale');scale=value;}};
const spell=triggerSort;triggerSort=async function(id,player,...args){const previous=resolvingSpell;resolvingSpell={id,player};try{return await spell(id,player,...args);}finally{resolvingSpell=previous;}};
const play=playCard;playCard=async function(...args){
 if(action||queue.busy)return{success:false,reason:'presentation-busy'};
 const token={epoch:queue.epoch};action=token;
 try{const result=await play(...args);await batch15fDrainDraws();await queue.drain();return result;}
 catch(error){if(error?.name==='AbortError')return{success:false,reason:'presentation-cancelled'};throw error;}
 finally{if(action===token)action=null;}
};
const end=endTurn;endTurn=async function(...args){if(action||queue.busy)return{success:false,reason:'presentation-busy'};const result=await end(...args);await batch15fDrainDraws();await queue.drain();return result;};
const refusal=attackRefusal;attackRefusal=function(fc){return(action||queue.busy)?{reason:'presentation-busy'}:refusal(fc);};
 const over=checkGameOver;checkGameOver=function(...args){const before=gameOver,result=over(...args);if(!before&&gameOver){window.AlphaP6Novice?.cancel();reset('game-finished');}return result;};
 const apply=applySelectedScenario;applySelectedScenario=function(...args){reset('scenario-change');return apply(...args);};
const setup=setupInitialHands;setupInitialHands=function(...args){
 reset('new-game');setupDepth++;try{for(const p of [player1,player2]){delete p.p6ZerbiteActive;delete p.p6FullRescue;}const result=setup(...args);turns.begin(currentPlayer);return result;}finally{setupDepth--;}
};
addEventListener('pagehide',()=>reset('pagehide'),{once:true});
const cemetery=sendToCemetery;sendToCemetery=async function(fc,...args){
 remember(fc);
 if(fc?.dataset.id==='DIV000019'&&Number(fc.dataset.pdv)===0&&playerState(fc.dataset.player)?.hand.length===0)await pulse(fc,'div',{event:'empty-hand-death',pdv:0});
 return cemetery(fc,...args);
};
const protection=AlphaP6HarvestRules.protect;AlphaP6HarvestRules.protect=function(instances,present,wasPresent,turn){
 const zero=instances.filter(i=>Number(i.currentProduction?.nourriture)===0),result=protection(instances,present,wasPresent,turn);
 if(!setupDepth&&present&&!wasPresent)for(const i of zero)if(i.currentProduction.nourriture===1){const p=[player1,player2].find(p=>p.supplies?.includes(i));if(p)pulse(findSupplyInstanceElement(p,i),'edg',{event:'druid-floor',instance:i.instanceId});}
 return result;
};
const avatarPulse=pulseBatch09Avatar;pulseBatch09Avatar=function(p,reason){
 if(reason!=='batch09-avatar-heal')return avatarPulse(p,reason);
 return !!showNativeHealingGlow(zone(p,'avatar')?.querySelector('.av-portrait'));
};
const render=renderPlayerHand;renderPlayerHand=function(p,options){if(autoScope===playerState(p))return;const result=render(p,options);maskArrivals(p);return result;};
const build=buildHC;buildHC=function(id,p,drawAnim){
 const index=buildHC.__handIndex,occurrence=Number.isInteger(index)?batch03HandOccurrenceAt(playerState(p),index):null;
 build.__handIndex=index;try{return build(masks.has(occurrence)?'S000064':id,p,masks.has(occurrence)?false:drawAnim);}finally{delete build.__handIndex;}
};
const automatic=rt.resolveAutomaticDraw;rt.resolveAutomaticDraw=function(p,entry,options){
 p=playerState(p);const old=autoScope;autoScope=p;let result;
 try{result=automatic(p,entry,options);}finally{autoScope=old;}
 const occurrence=result.generated?batch03HandOccurrenceAt(p,p.hand.length-1):null;
 if(occurrence)masks.set(occurrence,true);refreshHand(p);close();
 const destination=occurrence?hand(p,occurrence):zone(p,'hand');
 flight({player:p,cardId:'S000064',from:zone(p,'deckBack'),to:destination,occurrenceId:occurrence,hidden:p.key!==(window.AlphaP7Solo?.localPlayerKey||currentPlayer)});
 if(occurrence){pulse(()=>hand(p,occurrence),'sort',{event:'tear-before-transformation',occurrenceId:occurrence});illuminateTear(p,occurrence);}
 return result;
};
const finalize=batch15AFinalizeDrawArrival;batch15AFinalizeDrawArrival=async function(p,result,sourceCardId,options){
  if(sourceCardId!=='S000067')return finalize(p,result,sourceCardId,options);
  if(!result?.success)return null;
  if(result.p6AutoPlayResolution?.handled){await queue.drain();return result;}
  const occurrence=batch03HandOccurrenceAt(playerState(p),result.handSizeAfter-1);
  await flight({player:p,cardId:result.cardId,from:zone(p,'deckBack'),to:zone(p,'hand'),occurrenceId:occurrence,hidden:playerKey(p)!==(window.AlphaP7Solo?.localPlayerKey||currentPlayer),onArrival:()=>refreshHand(p)});
  await pulse(hand(p,occurrence),'sort',{event:'quest-draw',occurrenceId:occurrence});return result;
 };
 const rescue=rt.tryFullRescue;rt.tryFullRescue=function(fc,context){
 const result=rescue(fc,context);if(result){pulse(fc,'sort',{event:'actual-full-rescue'});message("OPÉRATION DE SECOURS RÉUSSIE. LA MORT NE S'EMPARERA PAS TOUT DE SUITE DE CET ÊTRE.");}return result;
};
})();