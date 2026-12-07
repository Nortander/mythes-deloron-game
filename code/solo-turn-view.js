
// The view projects a snapshot from the match clock; it never decrements time.
export function installSoloTurnView(button,{assetsBase='../assets/icones/',requestEndTurn}){
 const blue=assetsBase+'IC00000FDT.png',ruby=assetsBase+'IC00000TOURADVERSE.png';
 for(const src of [blue,ruby]){const image=new Image();image.src=src;}
 const style=document.createElement('style');style.textContent=
 '[data-mode="solo"] #btnEndTurn{overflow:visible;animation:none;transition:opacity .2s;cursor:var(--game-cursor,default)}'+
 '[data-mode="solo"] #btnEndTurn:disabled{opacity:1;filter:drop-shadow(0 4px 12px #000b);transform:translateY(-50%)}'+
 '[data-mode="solo"] #btnEndTurn:hover{transform:translateY(-50%)}'+
 '.solo-turn-energy{position:absolute;inset:-4.8px;width:calc(100% + 9.6px);height:calc(100% + 9.6px);overflow:visible;pointer-events:none;filter:drop-shadow(0 0 3px var(--energy))}'+
 '@keyframes solo-energy-imminent{0%,100%{opacity:1}50%{opacity:.72}}.solo-turn-energy.is-imminent{animation:solo-energy-imminent 1.2s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.solo-turn-energy.is-imminent{animation:none}}'+
 '.solo-turn-seconds{position:absolute;top:calc(100% + 9px);left:-20px;right:-20px;text-align:center;color:#e3ddcf;font:600 16px "Crimson Pro",serif;pointer-events:none;text-shadow:0 2px 3px #000}';document.head.append(style);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','-6 -6 112 112');svg.classList.add('solo-turn-energy');svg.setAttribute('aria-hidden','true');
 const contour=document.createElementNS(svg.namespaceURI,'path');contour.setAttribute('d','M50 -4 L24 -4 L3 18 L3 80 L24 104 L76 104 L98 80 L98 18 L76 -4 Z');contour.setAttribute('fill','none');contour.setAttribute('stroke','var(--energy)');contour.setAttribute('stroke-width','1.2');contour.setAttribute('stroke-linejoin','round');contour.setAttribute('vector-effect','non-scaling-stroke');contour.setAttribute('pathLength','1');svg.append(contour);
 const seconds=document.createElement('span');seconds.className='solo-turn-seconds';seconds.setAttribute('aria-hidden','true');button.append(svg,seconds);
 let humanTurn=true;
 const click=event=>{event.preventDefault();event.stopImmediatePropagation();if(humanTurn&&!button.disabled)requestEndTurn();};button.addEventListener('click',click,{capture:true});
 function update(snapshot,{human,canEnd}){humanTurn=human;const image=button.querySelector('img');if(image){const src=human?blue:ruby;if(image.getAttribute('src')!==src)image.setAttribute('src',src);image.alt='';}button.disabled=!human||!canEnd;button.title=human?'Fin de tour':'Tour adverse';button.setAttribute('aria-label',(human?'Fin de tour':'Tour adverse')+(snapshot.timed?' — '+snapshot.seconds+' secondes restantes':''));button.setAttribute('aria-disabled',String(button.disabled));button.style.setProperty('--energy',human?'#d9fbff':'#ff6682');svg.classList.toggle('is-imminent',snapshot.timed&&snapshot.running&&snapshot.remainingMs>0&&snapshot.remainingMs<=10000);svg.hidden=!snapshot.timed;svg.style.display=snapshot.timed?'':'none';seconds.hidden=!snapshot.timed;seconds.textContent=snapshot.timed?snapshot.seconds+' s':'';
  if(snapshot.timed){const remaining=Math.max(0,Math.min(1,snapshot.fraction));contour.style.strokeDasharray=remaining+' 1';contour.style.strokeDashoffset=String(-(1-remaining));}
 }
 return Object.freeze({update,destroy(){button.removeEventListener('click',click,{capture:true});svg.remove();seconds.remove();style.remove();}});
}
