/* P6 causal visuals: one cancellable queue, physical identities, native mutations. */
(()=>{
'use strict';
const rt=AlphaP6Runtime,trace=[],snapshots=new WeakMap(),ghosts=new Set(),masks=new Map();
const durations=Object.freeze({pulse:480,flight:640,enlarge:1050,settle:120,think:650,messageMinimum:2600,messageMaximum:11000,word:245});
let scale=1,action=null,setupDepth=0,autoScope=null;
const queue=AlphaP6PresentationCore.createQueue({sleep:(ms,signal)=>AlphaP6PresentationCore.delay(ms*scale,signal),onEvent:e=>{trace.push(e);if(trace.length>12000)trace.splice(0,2000);}});
const colors={sort:'#b45aff',edn:'#b45aff',edb:'#52df7e',edg:'#7de8ff',hum:'#27c4ec',div:'#dfcd8c'};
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
 const shadow=n.attachShadow({mode:'closed'}),css=document.createElement('style');css.textContent=[...document.querySelectorAll('style')].map(n=>n.textContent).join('\n')+'\n*{pointer-events:none!important}.fc,.hc{margin:0!important}.fc-zoom{opacity:1!important;animation:none!important}';
 shadow.append(css);const holder=document.createElement('div');holder.style.cssText='width:100%;height:100%';holder.innerHTML=html;shadow.append(holder);n.visualContent=holder;document.body.append(n);ghosts.add(n);return n;
}
const remove=n=>{n?.remove();ghosts.delete(n);};
const metadata=(n,extra)=>({instance:n?.dataset?.instance||n?.dataset?.handOccurrence||null,...extra});
function pulse(n,tone='sort',extra={}){
 remember(n);return queue.enqueue('pulse',async ctx=>{
  const live=n?.isConnected?n:null,snapshot=snapshots.get(n);
  if(!live&&!snapshot){ctx.trace('not-represented',{});return;}
  const replacement=live?null:host(snapshot.html,snapshot.box),support=live||replacement;
  if(replacement)replacement.style.borderRadius=snapshot.round;
  const color=colors[tone]?facColor(tone):tone,old=getComputedStyle(support).boxShadow;let animation;
  try{if(!reduced())animation=support.animate([{boxShadow:old},{boxShadow:'0 0 0 3px '+color+',0 0 30px '+color,offset:.45},{boxShadow:old}],{duration:durations.pulse*scale,easing:'ease-in-out'});await ctx.wait(durations.pulse);}
  finally{animation?.cancel();remove(replacement);}
 },metadata(n,{tone,...extra}));
}
const faceHtml=(id,p,source)=>buildCanonicalCardPreview(id,{player:playerState(p),sourceElement:source,sourceType:'p6-presentation'});
function flight({player,cardId,from,to,occurrenceId,hidden=false,onArrival}){
 remember(from);return queue.enqueue('flight',async ctx=>{
  const a=rect(from)||snapshots.get(from)?.box||rect(zone(player,'deckBack')),b=rect(to)||a;
  if(!a||!b){ctx.commit(()=>onArrival?.());ctx.trace('arrival',{represented:false});return;}
  const back=document.getElementById(playerSelectors(playerState(player)).deckImg)?.src||'';
  const html=hidden?'<div style="width:100%;height:100%;border:2px solid #c8a84b;border-radius:8px;background:#100b19 url(\''+back+'\') center/cover"></div>':faceHtml(cardId,player,from);
  const box={left:a.left+a.width/2-60,top:a.top+a.height/2-620*60/342,width:120,height:620*120/342};
  const item=host(html,box),visual=item.visualContent.firstElementChild;
  if(!hidden&&visual)Object.assign(visual.style,{width:'342px',height:'620px',transformOrigin:'top left',transform:'scale('+box.width/342+')'});
  const arrivalScale=Math.max(.25,Math.min(1,b.width/box.width,b.height/box.height));
  ctx.trace('geometry',{width:box.width,height:box.height,contentHeight:visual?.getBoundingClientRect().height||0,arrivalScale});
  let animation;try{if(!reduced())animation=item.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+(b.left+b.width/2-box.left-box.width/2)+'px,'+(b.top+b.height/2-box.top-box.height/2)+'px) scale('+arrivalScale+')',opacity:.8}],{duration:durations.flight*scale,easing:'cubic-bezier(.3,.1,.25,1)',fill:'forwards'});await ctx.wait(durations.flight);ctx.commit(()=>onArrival?.());ctx.trace('arrival',{});await ctx.wait(durations.settle);}
  finally{animation?.cancel();remove(item);}
 },{player:playerKey(player),cardId:hidden?null:cardId,occurrenceId,hidden});
}
function enlarge(p,id,source){
 remember(source);return queue.enqueue('enlarge',async ctx=>{
  const item=host(faceHtml(id,p,source),{left:innerWidth/2-171,top:Math.max(14,(innerHeight-620)/2),width:342,height:620});
  try{ctx.trace('effective-cost',{text:item.visualContent.querySelector('.fc-zoom-cost-z')?.textContent});await ctx.wait(durations.enlarge);}finally{remove(item);}
 },metadata(source,{cardId:id}));
}
function message(text){
 const ms=Math.min(durations.messageMaximum,Math.max(durations.messageMinimum,1000+text.trim().split(/\s+/).length*durations.word));
 return queue.enqueue('message',async ctx=>{
  const n=document.createElement('div');n.className='p6-presentation-message';n.setAttribute('role','status');n.textContent=text;
  n.style.cssText='position:fixed;left:15%;right:15%;top:43%;z-index:26000;padding:24px 30px;border:1px solid #c8a84b;border-radius:14px;background:rgba(15,9,23,.97);color:#f5dc9a;text-align:center;font:20px/1.5 Georgia;box-shadow:0 0 35px #000;pointer-events:none';
  document.body.append(n);ghosts.add(n);try{await ctx.wait(ms);}finally{remove(n);}
 },{text,duration:ms});
}
const close=()=>closeCardPreview('p6-effect-resolution');
 async function createdCard(p,id,source,tone){
  const origin=rect(source)||snapshots.get(source)?.box;if(!origin)return;
  const box={left:origin.left+origin.width/2-60,top:origin.top+origin.height/2-620*60/342,width:120,height:620*120/342};
  const item=host(faceHtml(id,p,null),box),visual=item.visualContent.firstElementChild;
  if(visual)Object.assign(visual.style,{width:'342px',height:'620px',transformOrigin:'top left',transform:'scale('+box.width/342+')'});
  try{await pulse(item,tone,{event:'card-created',cardId:id});}finally{remove(item);}
 }
async function draw(p,sourceCardId,tone){
 p=playerState(p);const result=drawCardFromRuntimeDeck(p,{refresh:false,sourceCardId});
 if(!result.success)return result;
 if(result.p6AutoPlayResolution?.handled){await queue.drain();return result;}
 const occurrence=batch03HandOccurrenceAt(p,p.hand.length-1);
 await flight({player:p,cardId:result.cardId,from:zone(p,'deckBack'),to:zone(p,'hand'),occurrenceId:occurrence,hidden:p.key!==currentPlayer,onArrival:()=>refreshHand(p)});
 await pulse(hand(p,occurrence),tone,{occurrenceId:occurrence,event:'draw-arrival'});return result;
}
async function create(p,id,tone){
 p=playerState(p);const added=addCardToHand(p,id,{refresh:false});if(!added)return false;
 refreshHand(p);const occurrence=batch03HandOccurrenceAt(p,p.hand.length-1);await pulse(hand(p,occurrence),tone,{occurrenceId:occurrence,event:'creation'});return true;
}
function reset(reason){queue.reset(reason);for(const n of ghosts)n.remove();ghosts.clear();masks.clear();autoScope=null;action=null;}
window.AlphaP6Presentation={queue,trace,durations,pulse,flight,enlarge,message,draw,create,createdCard,zone,hand,physical,remember,close,reset,drain:()=>queue.drain(),
 get busy(){return !!action||queue.busy;},get epoch(){return queue.epoch;},get scale(){return scale;},get setupDepth(){return setupDepth;},
 setTestScale(value){if(!Number.isFinite(value)||value<0||value>1)throw Error('Invalid presentation scale');scale=value;}};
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
 reset('new-game');setupDepth++;try{for(const p of [player1,player2]){delete p.p6ZerbiteActive;delete p.p6FullRescue;}return setup(...args);}finally{setupDepth--;}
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
 pulse(zone(p,'avatar')?.querySelector('.av-portrait'),'edb',{event:'avatar-heal',circular:true});return true;
};
const render=renderPlayerHand;renderPlayerHand=function(p,options){if(autoScope===playerState(p))return;return render(p,options);};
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
 flight({player:p,cardId:'S000064',from:zone(p,'deckBack'),to:destination,occurrenceId:occurrence,hidden:p.key!==currentPlayer});
 pulse(destination,'sort',{event:'tear-before-transformation',occurrenceId:occurrence});
 queue.enqueue('tear-transform',ctx=>ctx.commit(()=>{masks.delete(occurrence);refreshHand(p);}),{occurrenceId:occurrence,drawOccurrenceId:options?.drawOrigin?.occurrenceId||null,generatedId:result.generatedId});
 return result;
};
const finalize=batch15AFinalizeDrawArrival;batch15AFinalizeDrawArrival=async function(p,result,sourceCardId,options){
  if(sourceCardId!=='S000067')return finalize(p,result,sourceCardId,options);
  if(!result?.success)return null;
  if(result.p6AutoPlayResolution?.handled){await queue.drain();return result;}
  const occurrence=batch03HandOccurrenceAt(playerState(p),result.handSizeAfter-1);
  await flight({player:p,cardId:result.cardId,from:zone(p,'deckBack'),to:zone(p,'hand'),occurrenceId:occurrence,hidden:playerKey(p)!==currentPlayer,onArrival:()=>refreshHand(p)});
  await pulse(hand(p,occurrence),'sort',{event:'quest-draw',occurrenceId:occurrence});return result;
 };
 const rescue=rt.tryFullRescue;rt.tryFullRescue=function(fc,context){
 const result=rescue(fc,context);if(result){pulse(fc,'sort',{event:'actual-full-rescue'});message("OPÉRATION DE SECOURS RÉUSSIE. LA MORT NE S'EMPARERA PAS TOUT DE SUITE DE CET ÊTRE.");}return result;
};
})();