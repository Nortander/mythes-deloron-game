export const LOCKED_TOOLTIP_TITLE='DÉVERROUILLAGE';
import {avatarUnlockText} from './avatar-unlocks.js';
import {avatarFraming} from './avatar-framing.v1.js';
import {avatarAssetMedia} from './avatar-assets.v1.js';
import {esc,highlightCardNumbers} from './collection-renderer.js';
import {avatarMedia} from './collection-media.js';

export function avatarTileImage(card,have){
  let style='';
  if(!have){const m=avatarFraming[card.id].silhouette,[x,y,w,h]=m.subject,[sw,sh]=m.size,innerW=140,innerH=128*16/9-4,scale=Math.min(innerW/w,196/h);style=` style="--silhouette-width:${sw*scale}px;--silhouette-height:${sh*scale}px;--silhouette-left:${(innerW-w*scale)/2-x*scale}px;--silhouette-top:${innerH-14-h*scale-y*scale}px"`;}
  return `<span${style} class="avatar-artbox ${have?'owned-art':'locked-art'}"><img src="${esc(have?card.img:avatarAssetMedia[card.id].silhouette)}" alt="${esc(card.name)}" draggable="false"></span><span class="avatar-name">${esc(card.name)}</span>`;
}

export function avatarTooltipHtml(card,entry,have){
  const format=text=>CardRenderingCore.formatPlayerFacingCardText(esc(text),card.model);
  const paragraphs=(values,field)=>values.map(text=>`<p class="avatar-official" data-editorial-field="${field}">${field==='ability'?highlightCardNumbers(format(text)):format(text)}</p>`).join('');
  const box=(title,body,story=false)=>`<section class="avatar-tip${story?' avatar-story':''}"><h3>${title}</h3>${body}</section>`;
  if(!have)return box(LOCKED_TOOLTIP_TITLE,`<p class="editorial-note">${esc(avatarUnlockText(card.id)||'Disponible dans la collection initiale.')}</p>`)+box('CAPACITÉ SPÉCIALE','<p>Inconnue</p>')+box('STRATÉGIE RECOMMANDÉE','<p>Inconnue</p>')+box('HISTOIRE','<p>Inconnue</p>',true);
  const note=entry.mechanicStatus?'<p class="editorial-note">Note alpha : ce nouveau passif attend son raccordement au moteur.</p>':'';
  return box('CAPACITÉ SPÉCIALE',paragraphs(entry.ability,'ability')+note)+box('STRATÉGIE RECOMMANDÉE',paragraphs(entry.strategy,'strategy'))+box('HISTOIRE',paragraphs(entry.story,'story'),true);
}

export function updateAvatarColumns(main){
  const css=getComputedStyle(main),width=main.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
  const columns=Math.max(1,Math.min(7,Math.floor((width+16)/144)));
  main.style.setProperty('--avatar-columns',String(columns));
  return columns;
}

export function placeAvatarTooltip(portal,target,main){
  const area=main.getBoundingClientRect(),r=target.getBoundingClientRect(),left=area.left+12,right=area.right-12;
  const width=Math.min(360,right-left),gap=16,topBound=80,bottomBound=innerHeight-24;
  if(r.bottom<=topBound||r.top>=bottomBound){portal.hidden=true;return;}
  portal.hidden=false;
  portal.style.width=width+'px';portal.style.maxHeight=(bottomBound-topBound)+'px';
  const height=Math.min(portal.scrollHeight,bottomBound-topBound);
  let x,y;
  const tiles=[...target.closest('#gallery-grid,#cards-grid').querySelectorAll('.avatar-artbox,.back-choice img')].map(n=>n.getBoundingClientRect());
  const lastRight=Math.max(...tiles.map(b=>b.right)),firstLeft=Math.min(...tiles.map(b=>b.left));
  if(right-lastRight>=width+gap){x=lastRight+gap;y=Math.max(topBound,Math.min(bottomBound-height,r.top));}
  else if(firstLeft-left>=width+gap){x=firstLeft-width-gap;y=Math.max(topBound,Math.min(bottomBound-height,r.top));}
  else if(right-r.right>=width+gap){x=r.right+gap;y=Math.max(topBound,Math.min(bottomBound-height,r.top));}
  else if(r.left-left>=width+gap){x=r.left-gap-width;y=Math.max(topBound,Math.min(bottomBound-height,r.top));}
  else{
    x=Math.max(left,Math.min(right-width,r.left+(r.width-width)/2));
    const below=bottomBound-r.bottom-gap,above=r.top-topBound-gap;
    if(below>=above){portal.style.maxHeight=Math.max(120,below)+'px';y=r.bottom+gap;}
    else{portal.style.maxHeight=Math.max(120,above)+'px';y=Math.max(topBound,r.top-gap-Math.min(height,Math.max(120,above)));}
  }
  y=Math.max(topBound,Math.min(bottomBound-portal.offsetHeight,y));
  portal.style.left=Math.round(x)+'px';portal.style.top=Math.round(y)+'px';
}

// Recolour only bright halo pixels. The dark character and the original alpha are preserved.
export function installLockedHaloFilter(){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('width','0');svg.setAttribute('height','0');svg.setAttribute('aria-hidden','true');svg.style.position='fixed';svg.style.pointerEvents='none';
  svg.innerHTML=`<defs><filter id="collection-locked-red" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
    <feColorMatrix in="SourceGraphic" result="opaque" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1"/>
    <feColorMatrix in="SourceGraphic" result="haloMask" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 5 0 0 -4"/>
    <feFlood flood-color="#A13A3C" result="red"/>
    <feComposite in="red" in2="haloMask" operator="in" result="redHalo"/>
    <feComposite in="opaque" in2="haloMask" operator="out" result="character"/>
    <feComposite in="character" in2="redHalo" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="recoloured"/>
    <feComposite in="recoloured" in2="SourceAlpha" operator="in"/>
  </filter></defs>`;document.body.append(svg);
}

// A real pointer click may choose an avatar underneath an aid, but never another kind of control.
export function enableAvatarClicksThroughTips(portal,resolveTile){
  let start=null;portal.tabIndex=0;portal.setAttribute('role','region');portal.setAttribute('aria-label',"Informations de l’avatar");
  portal.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY};});
  portal.addEventListener('click',e=>{
    if(e.button!==0||e.detail===0||!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>4||!getSelection().isCollapsed)return;
    const tile=resolveTile(document.elementsFromPoint(e.clientX,e.clientY));
    if(!tile?.isConnected)return;e.preventDefault();e.stopPropagation();tile.click();
  });
}
