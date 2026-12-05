import {cursorValue} from './interface-cursor.js';
import {DEFAULT_SETTINGS} from './settings-model.js';

// Derived data URI only; the shared human resource remains unchanged.
export function pointerAppearance(level=DEFAULT_SETTINGS.cursorSize){
 const value=cursorValue(level),match=value.match(/^url\("([^"]+)"\) (\d+) (\d+),/),size=16+(level-1)*4;
 return{src:match[1].replaceAll('%23fff0ce','%239c2635').replaceAll('%23201809','%23f0aa91').replaceAll('%23c8a84b','%23db6258'),width:size,height:Math.round(size*4/3),hotX:Number(match[2]),hotY:Number(match[3])};
}
// A moved support retargets from the current point, never from an old origin.
export function createPointerLeg(start,target,duration,now){
 let from={...start},goal={...target},point={...start},tick=now,elapsed=0,budget=duration,total=0;
 return function sample(time,nextTarget){
  const dt=Math.max(0,Math.min(40,time-tick));tick=time;total+=dt;
  const moved=Math.hypot(nextTarget.x-goal.x,nextTarget.y-goal.y)>2;
  if(moved){from={...point};elapsed=0;budget=Math.max(Math.min(160,duration),duration-total);}
  else elapsed+=dt;
  goal={...nextTarget};
  const t=budget<=0?1:Math.min(1,elapsed/budget),ease=t*t*(3-2*t);
  point={x:from.x+(goal.x-from.x)*ease,y:from.y+(goal.y-from.y)*ease};
  return{point:{...point},done:t>=1};
 };
}
export function createNovicePointer({onEvent=()=>{},level=()=>DEFAULT_SETTINGS.cursorSize}={}){
 let controller=null,node=null,last=null,generation=0;
 const remove=()=>{node?.remove();node=null;last=null;};
 const cancel=()=>{generation++;controller?.abort();controller=null;remove();};
 const fail=()=>new DOMException('Pointer gesture cancelled','AbortError');
 function support(resolve,appearance){
  const el=resolve();if(!el?.isConnected)throw new DOMException('Pointer target disappeared','NotFoundError');
  const r=el.getBoundingClientRect();let left=Math.max(0,r.left),right=Math.min(innerWidth,r.right),top=Math.max(0,r.top),bottom=Math.min(innerHeight,r.bottom);
  for(let parent=el.parentElement;parent;parent=parent.parentElement){
   const style=getComputedStyle(parent),box=parent.getBoundingClientRect(),sx=box.width/Math.max(1,parent.offsetWidth),sy=box.height/Math.max(1,parent.offsetHeight);
   if(/auto|scroll|hidden|clip/.test(style.overflowX)){left=Math.max(left,box.left+parent.clientLeft*sx);right=Math.min(right,box.left+(parent.clientLeft+parent.clientWidth)*sx);}
   if(/auto|scroll|hidden|clip/.test(style.overflowY)){top=Math.max(top,box.top+parent.clientTop*sy);bottom=Math.min(bottom,box.top+(parent.clientTop+parent.clientHeight)*sy);}
  }
  if(right<=left||bottom<=top)throw new DOMException('Pointer target has no visible area','NotFoundError');
  return{rect:r,point:{x:Math.max(appearance.hotX,Math.min(innerWidth-appearance.width+appearance.hotX,(left+right)/2)),y:Math.max(appearance.hotY,Math.min(innerHeight-appearance.height+appearance.hotY,(top+bottom)/2))}};
 }
 async function gesture(stops,{signal,isCurrent=()=>true,scale=1,retain=false,origin=stops[0]}={}){
  controller?.abort();const ticket=++generation,local=new AbortController();controller=local;
  const abort=()=>local.abort();signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
  const check=()=>{if(local.signal.aborted||ticket!==generation||!isCurrent())throw fail();};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,appearance=pointerAppearance(level()),started=performance.now();
  let completed=false;
  try{
   check();
   if(!node){
    const n=document.createElement('img');n.src=appearance.src;n.dataset.aiPointer='visual';n.alt='';n.setAttribute('aria-hidden','true');
    Object.assign(n.style,{position:'fixed',width:appearance.width+'px',height:appearance.height+'px',zIndex:'120000',pointerEvents:'none',userSelect:'none'});
    await n.decode();check();node=n;last=support(origin,appearance).point;
    n.style.left=(last.x-appearance.hotX)+'px';n.style.top=(last.y-appearance.hotY)+'px';document.body.append(n);
   }
   const n=node;
   for(let i=0;i<stops.length;i++){
    check();const duration=(reduced?80:450)*scale,begin=performance.now(),first=support(stops[i],appearance),leg=createPointerLeg(last,first.point,duration,begin);
    onEvent({phase:'pointer-leg-start',time:begin,index:i,reduced,duration,from:{...last}});
    await new Promise((ok,reject)=>{
     let raf,settled=false;
     const done=error=>{if(settled)return;settled=true;cancelAnimationFrame(raf);local.signal.removeEventListener('abort',aborted);error?reject(error):ok();};
     const aborted=()=>done(fail());
     const frame=()=>{try{
      check();const target=support(stops[i],appearance),now=performance.now();
      const state=reduced?{point:target.point,done:now-begin>=duration}:leg(now,target.point);
      n.style.left=(state.point.x-appearance.hotX)+'px';n.style.top=(state.point.y-appearance.hotY)+'px';last=state.point;
      if(state.done){onEvent({phase:'pointer-stop',time:now,index:i,point:{...last},target:target.point,rect:target.rect.toJSON(),reduced});done();}else raf=requestAnimationFrame(frame);
     }catch(e){done(e);}};
     local.signal.addEventListener('abort',aborted,{once:true});frame();
    });
   }
   check();completed=true;onEvent({phase:'pointer-complete',time:performance.now(),elapsed:performance.now()-started,reduced});
  }finally{
   signal?.removeEventListener('abort',abort);
   if(ticket===generation){controller=null;if(!completed||!retain)remove();}
  }
 }
 return{gesture,cancel,get active(){return!!node;}};
}
