// Presentation uses the flattened, validated Batch15 catalogue, never prototype data.
export const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
// Resolve presentation paths without changing the printed/business faction.
export function factionIcon(card){
  if(card.fico){
    const file=String(card.fico).split('/').pop().split('?')[0];
    const aliases={'FCT00000NAI.png':'FCT00000NAIN.png','FCT00000TRL.png':'FCT00000TRO.png'};
    return '../assets/icones/'+(aliases[file]||file);
  }
  return card.type==='Sort'?'../assets/icones/FCT00000RDM.png':null;
}
// Extracted from the validated Collection decorator: never rewrites the text values.
export function highlightCardNumbers(html){
  const template=document.createElement('template');template.innerHTML=String(html||'');
  const nodes=[],walker=document.createTreeWalker(template.content,NodeFilter.SHOW_TEXT,{
    acceptNode(node){return /\d/.test(node.nodeValue||'')&&!node.parentElement?.closest('.kv,.card-keyword,.card-named-ability,script,style')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}
  });
  while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){const fragment=document.createDocumentFragment();for(const part of String(node.nodeValue||'').split(/([+-]?\d+)/g)){if(/^[+-]?\d+$/.test(part)){const strong=document.createElement('strong');strong.className='kv';strong.textContent=part;fragment.append(strong);}else if(part)fragment.append(document.createTextNode(part));}node.replaceWith(fragment);}
  return template.innerHTML;
}
export function cardHtml(card,profile,{large=false,preview=false}={}){
  const owned=profile.cards[card.id]||0,model=card.model,color=model.theme.factionColor,fc=model.theme.factionClass,fico=factionIcon(card);
  const stat=(value,kind)=>value==null?'':`<div class="ccard-stat-${kind}"><div class="ccard-stat-b"><img src="../assets/icones/IC00000${kind==='atk'?'ATK':'PDV'}.png" alt=""><span>${esc(value)}</span></div></div>`;
  const description=CardRenderingCore.formatPlayerFacingCardText(large?card.render.detailed:card.render.text,model);
  const avatar=card.type==='Avatar',has=avatar?profile.avatars.includes(card.id):owned>0;
  const qty=avatar?'':`<div class="ccard-qty">${card.obtainability==='OBTAINABLE'?`${owned}/${card.maxOwned}`:'Non obtenable'}</div>`;
  const fresh=profile.acquisitions?.[card.id]&&JSON.stringify(profile.collectionSeen?.[card.id])!==JSON.stringify(profile.acquisitions[card.id]);
  return `<article class="ccard ${!has&&!large&&!preview?'missing':''} ${large?'large-card':''} ${fresh?'new-card':''}" data-card-id="${esc(card.id)}" tabindex="0" draggable="${!avatar&&has&&card.obtainability==='OBTAINABLE'}" style="--card-faction-color:${color};--card-kw:${color}" aria-label="${esc(card.name)} — ${esc(card.id)}">${qty}${fresh?'<span class="new-badge">NOUVEAU</span>':''}<div class="ccard-frame ${fc}"><div class="ccard-border"></div><div class="ccard-liseré"></div><div class="ccard-inner"><div class="ccard-art-z"><img class="ccard-art" src="${esc(card.img)}" alt="${esc(card.name)}">${fico?`<img class="ccard-faction-ico" src="${esc(fico)}" alt="">`:''}${['Sort','Approvisionnement'].includes(card.type)?`<div class="ccard-type-badge"><span>${esc(card.displayType||card.type)}</span></div>`:''}${stat(card.atk,'atk')}${stat(card.pdv,'pdv')}</div><div class="ccard-name-b"><span class="ccard-name">${esc(card.name)}</span></div><div class="ccard-desc-z"><div class="ccard-desc-inner"><p>${description}</p></div></div>${avatar?'':`<div class="ccard-resource-footer ccard-cost-z resource-lines-${card.render.resources.lineCount}"><div class="ccard-resource-row collection-cost-flow">${card.render.resources.html}</div></div>`}</div></div><div class="ccard-type">${esc(card.displayType||card.type)}</div></article>`;
}
export function detailInfos(card){
  // Canonical tooltips remain sourced from CardRenderingCore, with the published per-card definitions.
  const tips=CardRenderingCore.buildCanonicalCardTooltips(card.model,'collection');
  return card.render.infos||`${card.render.condition?`<div class="detail-info"><h3>CONDITION D’INVOCATION</h3>${card.render.condition}</div>`:''}${tips.right.filter(t=>t.kind!=='lore').map(t=>`<div class="detail-info"><h3>${esc(t.title)}</h3><p>${CardRenderingCore.formatPlayerFacingCardText(t.body,card.model)}</p></div>`).join('')}`;
}
