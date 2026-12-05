// Human card gestures use Pointer Events so Firefox's native drag cursor cannot
// replace the shared charted cursor. Existing drag/drop handlers remain authoritative.
export function enableGameCardDrag(){
 const controller=new AbortController(),options={signal:controller.signal};
 let state=null,ghost=null,lastDrop=null;
 const card=target=>target?.closest?.('.hc[draggable="true"]:not(.native-choice),.fc[draggable="true"]:not(.canonical-card-preview)');
 function send(type,target,event,transfer){
  return target.dispatchEvent(new DragEvent(type,{bubbles:true,cancelable:true,clientX:event.clientX,clientY:event.clientY,button:0,buttons:type==='dragend'?0:1,dataTransfer:transfer}));
 }
 function finish(event,drop=false){
  const current=state;if(!current)return;state=null;ghost?.remove();ghost=null;
  const target=document.elementFromPoint(event.clientX,event.clientY);
  if(current.active){
   if(drop&&target){lastDrop={source:current.source,target,until:performance.now()+250};send('drop',target,event,current.transfer);}
   current.source.classList.remove('dragging');
   send('dragend',current.source.isConnected?current.source:document.documentElement,event,current.transfer);
  }
  if(current.source.hasPointerCapture?.(current.pointerId))current.source.releasePointerCapture(current.pointerId);
 }
 function begin(event){
  const current=state;if(!current||current.active)return;
  current.transfer=new DataTransfer();current.transfer.setData('text/plain',current.source.dataset.id||'');current.transfer.effectAllowed='move';
  if(!send('dragstart',current.source,event,current.transfer)){finish(event);return;}
  current.active=true;current.source.setPointerCapture(current.pointerId);
  const image=current.source.querySelector('.hc-art,.fi');
  if(image?.getAttribute('src')){
   ghost=document.createElement('img');ghost.src=image.src;ghost.alt='';ghost.setAttribute('aria-hidden','true');ghost.className='game-card-drag-preview';document.body.append(ghost);
  }
 }
 document.addEventListener('pointerdown',event=>{
  if(event.button!==0||!event.isPrimary||event.defaultPrevented||event.target.closest('button,input,textarea,select,[contenteditable="true"],.settings-scrollbar'))return;
  const source=card(event.target);if(source)state={source,pointerId:event.pointerId,x:event.clientX,y:event.clientY,active:false};
 },options);
 document.addEventListener('pointermove',event=>{
  if(!state||event.pointerId!==state.pointerId)return;
  if(!state.active&&Math.hypot(event.clientX-state.x,event.clientY-state.y)>=6)begin(event);
  if(!state?.active)return;event.preventDefault();
  if(ghost){ghost.style.left=Math.max(0,Math.min(innerWidth-72,event.clientX+16))+'px';ghost.style.top=Math.max(0,Math.min(innerHeight-96,event.clientY+16))+'px';}
  const target=document.elementFromPoint(event.clientX,event.clientY);if(target)send('dragover',target,event,state.transfer);
 },{...options,passive:false});
 document.addEventListener('pointerup',event=>{if(state?.pointerId===event.pointerId)finish(event,true);},options);
 for(const type of ['pointercancel','lostpointercapture'])document.addEventListener(type,event=>{if(state?.pointerId===event.pointerId)finish(event);},options);
 document.addEventListener('dragstart',event=>{
  if(event.isTrusted&&card(event.target)){event.preventDefault();event.stopImmediatePropagation();}
 },{...options,capture:true});
 document.addEventListener('click',event=>{
  if(event.isTrusted&&lastDrop&&performance.now()<lastDrop.until&&(lastDrop.source.contains(event.target)||lastDrop.target.contains(event.target))){event.preventDefault();event.stopImmediatePropagation();lastDrop=null;}
 },{...options,capture:true});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&state){finish({clientX:state.x,clientY:state.y});event.preventDefault();}},options);
 const cancel=()=>{if(state)finish({clientX:state.x,clientY:state.y});};
 addEventListener('blur',cancel,options);
 const dispose=()=>{cancel();controller.abort();};addEventListener('pagehide',dispose,{...options,once:true});return dispose;
}
