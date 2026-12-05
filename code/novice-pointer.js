import {cursorValue} from './interface-cursor.js';
import {DEFAULT_SETTINGS} from './settings-model.js';
// Decorative in-page gesture. Never dispatches input or changes the system cursor.
export function createNovicePointer({onEvent=()=>{},level=()=>DEFAULT_SETTINGS.cursorSize}={}){
 let controller=null,node=null,last=null;
 const cancel=()=>{controller?.abort();node?.remove();node=null;last=null;};
 const fail=()=>new DOMException('Pointer gesture cancelled','AbortError');
 async function gesture(stops,{signal,isCurrent=()=>true,scale=1}={}){
  cancel();controller=new AbortController();const local=controller,abort=()=>local.abort();
  signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
  const check=()=>{if(local.signal.aborted||!isCurrent())throw fail();};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const n=document.createElement('img'),size=16+(level()-1)*4;
  n.src=cursorValue(level()).match(/^url\("([^"]+)"\)/)[1];n.dataset.aiPointer='visual';n.alt='';n.setAttribute('aria-hidden','true');
  Object.assign(n.style,{position:'fixed',width:size+'px',height:Math.round(size*4/3)+'px',zIndex:'30000',pointerEvents:'none',userSelect:'none'});
  node=n;document.body.append(n);const started=performance.now();
  try{
   for(let i=0;i<stops.length;i++){
    const resolve=stops[i],duration=(reduced?80:i?240:120)*scale,begin=performance.now(),from=last;
    onEvent({phase:'pointer-leg-start',time:begin,index:i,reduced,duration});
    await new Promise((ok,reject)=>{
     let raf;const done=error=>{cancelAnimationFrame(raf);local.signal.removeEventListener('abort',aborted);error?reject(error):ok();};
     const aborted=()=>done(fail());
     const frame=()=>{try{check();const el=resolve();if(!el?.isConnected)throw new DOMException('Pointer target disappeared','NotFoundError');const r=el.getBoundingClientRect();if(!r.width||!r.height)throw new DOMException('Pointer target has no visible area','NotFoundError');
      const target={x:r.left+r.width/2,y:r.top+r.height/2},t=duration<=0?1:Math.min(1,(performance.now()-begin)/duration),ease=t*t*(3-2*t);
      const point=!from||reduced?target:{x:from.x+(target.x-from.x)*ease,y:from.y+(target.y-from.y)*ease};
      n.style.left=(point.x-Math.round(size/8))+'px';n.style.top=(point.y-Math.round(size/12))+'px';last=point;
      if(t>=1){onEvent({phase:'pointer-stop',time:performance.now(),index:i,point:{...point},target:target,rect:r.toJSON(),reduced});done();}else raf=requestAnimationFrame(frame);
     }catch(e){done(e);}};
     local.signal.addEventListener('abort',aborted,{once:true});frame();
    });
   }
   check();onEvent({phase:'pointer-complete',time:performance.now(),elapsed:performance.now()-started,reduced});
  }finally{signal?.removeEventListener('abort',abort);if(node===n){n.remove();node=null;}if(controller===local)controller=null;}
 }
 return{gesture,cancel,get active(){return!!node;}};
}
