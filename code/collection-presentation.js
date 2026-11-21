import {esc,highlightCardNumbers} from './collection-renderer.js';
import {avatarMedia} from './collection-media.js';

export function avatarTileImage(card,have){
  let style='';
  if(!have){const m=avatarMedia[card.id],[x,y,w,h]=m.silhouetteView,[sw,sh]=m.sourceSize,innerW=124,innerH=128*16/9-4,scale=Math.min(innerW/w,innerH/h);style=` style="--silhouette-width:${sw*scale}px;--silhouette-height:${sh*scale}px;--silhouette-left:${(innerW-w*scale)/2-x*scale}px;--silhouette-top:${(innerH-h*scale)/2-y*scale}px"`;}
  return `<span${style} class="avatar-artbox ${have?'owned-art':'locked-art'}"><img src="${esc(have?card.img:`../assets/avatars-silhouettes/${card.id}-SILHOUETTE.png`)}" alt="${esc(card.name)}" draggable="false"></span><span class="avatar-name">${esc(card.name)}</span>`;
}

export function avatarTooltipHtml(card,entry,have){
  const format=text=>CardRenderingCore.formatPlayerFacingCardText(esc(text),card.model);
  const paragraphs=(values,field)=>values.map(text=>`<p class="avatar-official" data-editorial-field="${field}">${field==='ability'?highlightCardNumbers(format(text)):format(text)}</p>`).join('');
  const box=(title,body,story=false)=>`<section class="avatar-tip${story?' avatar-story':''}"><h3>${title}</h3>${body}</section>`;
  if(!have)return box('DÉVERROUILLAGE','<p class="editorial-note">Note alpha : condition de déverrouillage à définir.</p>')+box('CAPACITÉ SPÉCIALE','<p>Inconnue</p>')+box('STRATÉGIE RECOMMANDÉE','<p>Inconnue</p>')+box('HISTOIRE','<p>Inconnue</p>',true);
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
  if(right-r.right>=width+gap){x=r.right+gap;y=Math.max(topBound,Math.min(bottomBound-height,r.top));}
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
