// Local enhancement only: the original elements keep all native content scrolling.
export function enhanceScrollbars({selector,container,pageLabel='Collection',observationRoot=container,edgeInset=12,bottomInset=0,includeDialogs=false}={}){
  if(!container||getComputedStyle(document.body).getPropertyValue('--settings-scrollbar-enhancement').trim()!=='1')return()=>{};
  const root=document.scrollingElement;
  const abort=new AbortController(),options={signal:abort.signal},bars=new Map();
  let frame=0,closed=false;
  const schedule=()=>{if(!closed&&!frame)frame=requestAnimationFrame(update);};
  const resize=new ResizeObserver(schedule);
  const parentScroll=node=>{for(let p=node.parentElement;p;p=p.parentElement)if(p.scrollHeight>p.clientHeight&&/auto|scroll/.test(getComputedStyle(p).overflowY))return p;return node===root?null:root;};
  function make(node,index){
    const page=node===root,rail=document.createElement('div'),thumb=document.createElement('div');
    rail.className='settings-scrollbar';thumb.className='settings-scrollbar-thumb';rail.append(thumb);rail.hidden=true;
    rail.setAttribute('role','scrollbar');rail.setAttribute('aria-orientation','vertical');rail.tabIndex=0;
    const oldId=node.id;if(!oldId)node.id='settings-scroll-zone-'+index;
    const title=page?pageLabel:node.querySelector(':scope>h2')?.textContent||node.closest('details')?.querySelector('summary')?.textContent||'Commandes';
    rail.setAttribute('aria-label','Défilement — '+title);rail.setAttribute('aria-controls',node.id);
    const original={padding:node.style.paddingRight,gutter:node.style.getPropertyValue('--settings-native-gutter')};
    const bar={node,rail,thumb,page,original,oldId,drag:null,max:0,travel:0,thumbSize:0,gutter:0,children:new Set()};
    function end(){const drag=bar.drag;bar.drag=null;rail.removeAttribute('data-dragging');if(drag&&rail.hasPointerCapture(drag.id))rail.releasePointerCapture(drag.id);}
    function move(event){if(!bar.drag||event.pointerId!==bar.drag.id)return;const r=rail.getBoundingClientRect();node.scrollTop=Math.max(0,Math.min(bar.max,(event.clientY-r.top-bar.drag.grab)/Math.max(1,bar.travel)*bar.max));schedule();}
    rail.addEventListener('pointerdown',event=>{
      if(event.button!==0||bar.max<=0)return;
      event.preventDefault();rail.focus({preventScroll:true});const r=rail.getBoundingClientRect();
      if(event.target!==thumb){node.scrollTop=Math.max(0,Math.min(bar.max,(event.clientY-r.top-bar.thumbSize/2)/Math.max(1,bar.travel)*bar.max));update();}
      bar.drag={id:event.pointerId,grab:event.target===thumb?event.clientY-thumb.getBoundingClientRect().top:bar.thumbSize/2};
      rail.setPointerCapture(event.pointerId);rail.dataset.dragging='true';
    },options);
    rail.addEventListener('pointermove',move,options);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])rail.addEventListener(type,end,options);
    rail.addEventListener('keydown',event=>{
      const steps={ArrowDown:40,ArrowUp:-40,PageDown:node.clientHeight*.9,PageUp:-node.clientHeight*.9};
      if(event.key==='Escape'){end();return;}
      if(Object.hasOwn(steps,event.key)||['Home','End'].includes(event.key)){
        event.preventDefault();event.stopPropagation();node.scrollTop=event.key==='Home'?0:event.key==='End'?bar.max:node.scrollTop+steps[event.key];schedule();
      }
    },options);
    rail.addEventListener('wheel',event=>{
      let target=node;while(target){const before=target.scrollTop,delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?target.clientHeight:1);target.scrollTop+=delta;if(target.scrollTop!==before){event.preventDefault();break;}target=parentScroll(target);}schedule();
    },{...options,passive:false});
    bar.end=end;(includeDialogs&&node.closest('dialog')||document.body).append(rail);resize.observe(node);node.addEventListener('scroll',schedule,{...options,passive:true});bars.set(node,bar);
  }
  function update(){
    if(closed)return;cancelAnimationFrame(frame);frame=0;
    try{
      let index=bars.size;for(const node of [...document.querySelectorAll(selector),root])if(!bars.has(node))make(node,++index);
      for(const [node,bar]of bars){
        if(!node.isConnected){remove(bar);bars.delete(node);continue;}
        const {rail,thumb,page}=bar,style=getComputedStyle(node),rect=node.getBoundingClientRect();
        const max=Math.max(0,node.scrollHeight-node.clientHeight),shown=page||(!node.closest('details:not([open])')&&node.checkVisibility());
        const active=max>1&&shown&&(page||/auto|scroll/.test(style.overflowY));
        const enhanced=node.classList.contains(page?'settings-scroll-root':'settings-scroll-content');
        if(active&&!enhanced){
          bar.gutter=page?innerWidth-root.clientWidth:Math.max(0,node.offsetWidth-node.clientWidth-parseFloat(style.borderLeftWidth)-parseFloat(style.borderRightWidth));
          node.style.setProperty('--settings-native-gutter',bar.gutter+'px');
          if(!page)node.style.paddingRight=(parseFloat(style.paddingRight)+bar.gutter)+'px';
          node.classList.add(page?'settings-scroll-root':'settings-scroll-content');
        }else if(!active&&enhanced){restore(bar);}
        let top=page?5:rect.top+parseFloat(style.borderTopWidth)+4,bottom=page?innerHeight-5:rect.bottom-parseFloat(style.borderBottomWidth)-4;
        if(!page)for(let p=node.parentElement;p&&p!==document.body;p=p.parentElement)if(/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowY)){const r=p.getBoundingClientRect();top=Math.max(top,r.top);bottom=Math.min(bottom,r.bottom);}
        top=Math.max(0,top);bottom=Math.min(innerHeight-bottomInset,bottom);
        const modal=document.querySelector('dialog[open]');
        const visible=active&&bottom-top>=32&&rect.width>0&&!container.hidden&&(!modal||(includeDialogs&&node.closest('dialog')===modal));
        if(rail.hidden===visible)rail.hidden=!visible;
        if(!visible){bar.end();continue;}
        const height=bottom-top,thumbSize=Math.min(height,Math.max(28,height*node.clientHeight/node.scrollHeight));
        bar.max=Math.max(0,node.scrollHeight-node.clientHeight);bar.thumbSize=thumbSize;bar.travel=height-thumbSize;
        rail.style.top=top+'px';rail.style.height=height+'px';rail.style.left=Math.min(innerWidth-edgeInset,page?innerWidth-12:rect.right-parseFloat(style.borderRightWidth)-12)+'px';
        thumb.style.height=thumbSize+'px';thumb.style.transform='translateY('+(bar.travel*Math.max(0,Math.min(1,node.scrollTop/Math.max(1,bar.max))))+'px)';
        rail.setAttribute('aria-valuemin','0');rail.setAttribute('aria-valuemax',String(Math.round(bar.max)));rail.setAttribute('aria-valuenow',String(Math.round(node.scrollTop)));
        const children=new Set(node.children);for(const child of bar.children)if(!children.has(child))resize.unobserve(child);for(const child of children)if(!bar.children.has(child)&&!child.classList.contains('settings-scrollbar'))resize.observe(child);bar.children=children;
      }
    }catch(error){dispose();console.error('Scrollbar enhancement unavailable; native scrolling retained.',error);}
  }
  function restore(bar){bar.node.classList.remove(bar.page?'settings-scroll-root':'settings-scroll-content');bar.node.style.paddingRight=bar.original.padding;if(bar.original.gutter)bar.node.style.setProperty('--settings-native-gutter',bar.original.gutter);else bar.node.style.removeProperty('--settings-native-gutter');}
  function remove(bar){bar.end();restore(bar);bar.rail.remove();resize.unobserve(bar.node);for(const child of bar.children)resize.unobserve(child);if(!bar.oldId)bar.node.removeAttribute('id');}
  const mutation=new MutationObserver(schedule);mutation.observe(observationRoot,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['open','hidden']});
  function dispose(){if(closed)return;closed=true;cancelAnimationFrame(frame);mutation.disconnect();resize.disconnect();abort.abort();for(const bar of bars.values())remove(bar);bars.clear();}
  addEventListener('resize',schedule,options);document.addEventListener('scroll',schedule,{...options,capture:true,passive:true});
  document.fonts?.ready.then(schedule);addEventListener('pagehide',dispose,{...options,once:true});update();return dispose;
}
