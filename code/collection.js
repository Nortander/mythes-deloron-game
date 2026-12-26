import {backProgressText} from './collection-progress.js';
import {CAMPAIGNS} from './campaign-definitions.js';
import {LOCKED_TOOLTIP_TITLE} from './collection-presentation.js';
import {avatarAssetMedia} from './avatar-assets.v1.js';
import {uiSuccess,uiRefusal,uiNavigation,simpleButtons} from './ui-sounds.js';
import {activeProfile} from './profiles-core.js';
import {openProfileStorage} from './profiles-indexeddb.js';
import {startupDestination} from './profile-navigation.js';
import {settingsView} from './settings-model.js';
import {newDeck,deckSnapshot,deckDirty,normalizeDeckName,cardLimit,validateDeck,createDecksService} from './decks-model.js';
import {cardHtml,detailInfos,esc} from './collection-renderer.js';
import {avatarTileImage,avatarTooltipHtml,updateAvatarColumns,placeAvatarTooltip,installLockedHaloFilter,enableAvatarClicksThroughTips} from './collection-presentation.js';
import {avatarMedia,closeControlMarkup} from './collection-media.js';
import {cursorValue} from './interface-cursor.js';
import {enhanceScrollbars} from './scrollbars.js';
import {installSoloReturn} from './solo-navigation.js';

const $=id=>document.getElementById(id),normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let catalogue,backRules,editorial,storage,service,state,profile,byId,draft=null,original=null,isNew=false,editRevision,selectedId=null,gallery=null,pinned=null,drag=null,detailOrigin=null,busy=false,profileConflict=false,galleryScroll=0;
const filter={possession:'all',avatars:false,types:new Set(['Serviteur','Sort','Approvisionnement']),factions:new Set(),page:1,showAll:false};
const status=text=>{$('deck-status').textContent=text;};
const owned=c=>c.type==='Avatar'?profile.avatars.includes(c.id):(profile.cards[c.id]||0)>0;
const silhouette=id=>avatarAssetMedia[id].silhouette;
const avatarImage=id=>{const c=byId.get(id);return c&&profile.avatars.includes(id)?avatarMedia[id].portrait:silhouette(id);};
const errorText=error=>({STALE_STATE:'Les données ou le profil actif ont changé dans une autre fenêtre. Votre édition est conservée, aucune sauvegarde n’a été remplacée.',WRITE_FAILED:'Écriture impossible. Le deck enregistré reste intact ; votre édition est conservée. Réessayez.',STORAGE_UNAVAILABLE:'Le stockage des profils est indisponible. Aucune donnée n’a été effacée.',FUTURE_SCHEMA:'Cette sauvegarde provient d’une version plus récente. Aucune donnée n’a été modifiée.',FUTURE_DECK_SCHEMA:'Les decks proviennent d’une version plus récente. Aucune donnée n’a été modifiée.',INVALID_DATA:'La sauvegarde des profils est illisible. Aucune donnée n’a été effacée.',INVALID_DECK_DATA:'Les données de decks sont illisibles. Elles sont conservées sans modification.',DECK_LIMIT:'Vous pouvez enregistrer au maximum 13 decks par profil.'}[error.code]||'Impossible de terminer cette opération. Les données et votre édition sont conservées.');

function message(title,text,{confirm='Fermer',cancel=null}={}){
  const origin=document.activeElement;closeCard();hideTips();$('message-title').textContent=title;$('message-body').replaceChildren();
  if(Array.isArray(text)){const ul=document.createElement('ul');for(const item of text){const li=document.createElement('li');li.textContent=item;ul.append(li);}$('message-body').append(ul);}else $('message-body').textContent=text;
  $('message-confirm').textContent=confirm;$('message-stay').hidden=!cancel;$('message-stay').textContent=cancel||'';
  return new Promise(resolve=>{const d=$('message-dialog');const done=value=>{d.oncancel=null;d.onclose=null;d.close();if(origin?.isConnected)origin.focus({preventScroll:true});resolve(value);};$('message-confirm').onclick=()=>done(true);$('message-stay').onclick=()=>done(false);d.oncancel=e=>{e.preventDefault();done(false);};d.showModal();(cancel?$('message-stay'):$('message-confirm')).focus();});
}
function dirty(){return !!draft&&deckDirty(draft,original);}
function renderDeckLabels(){if(draft&&$('deck-back').querySelector('span'))$('deck-back').querySelector('span').textContent=draft.name;}
function syncName(){if(draft){draft.name=normalizeDeckName($('deck-name').value,draft.creationNumber);$('deck-name').value=draft.name;renderDeckLabels();}}
async function abandon(){syncName();if(dirty()&&!await message('ABANDONNER LES MODIFICATIONS ?',`Les modifications de « ${draft.name} » ne seront pas enregistrées.`,{confirm:'Abandonner',cancel:'Rester'}))return false;return true;}
function button(parent,label,pressed,handler){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(pressed));b.onclick=()=>{handler();uiSuccess('menu');};parent.append(b);return b;}
function buildFilters(){
  $('possession').replaceChildren();for(const[value,label]of [['all','Toutes'],['owned','Possédées'],['missing','Manquantes'],['unobtainable','Non obtenables']])button($('possession'),label,filter.possession===value,()=>{filter.possession=value;buildFilters();changeFilters();}).dataset.possession=value;
  $('types').replaceChildren();for(const type of ['Serviteur','Sort','Approvisionnement'])button($('types'),type==='Approvisionnement'?'Appro.':type,filter.types.has(type),()=>{toggle(filter.types,type);buildFilters();changeFilters();});
  $('factions').replaceChildren();for(const faction of [...new Set(catalogue.cards.filter(c=>c.type!=='Avatar'&&c.faction&&c.faction!=='/').map(c=>c.faction))].sort((a,b)=>a.localeCompare(b,'fr')))button($('factions'),faction,filter.factions.has(faction),()=>{toggle(filter.factions,faction);buildFilters();changeFilters();});
  $('avatar-mode').setAttribute('aria-pressed',String(filter.avatars));
}
function toggle(set,item){set.has(item)?set.delete(item):set.add(item);}
function changeFilters(){filter.page=1;closeCard();closeGallery();renderCollection();}
function numericCost(c){const n=c.model.baseCost?.total??c.cost;return typeof n==='number'&&Number.isFinite(n)?n:null;}
function filtered(){
  const q=normalize($('search').value.trim()),kw=normalize($('keyword').value.trim()),min=$('cost-min').value===''?null:Number($('cost-min').value),max=$('cost-max').value===''?null:Number($('cost-max').value);
  return catalogue.cards.filter(c=>{
    const av=c.type==='Avatar',obtainable=c.obtainability==='OBTAINABLE';if(filter.avatars!==av)return false;
    if(filter.possession==='owned'&&!owned(c)||filter.possession==='missing'&&(owned(c)||!av&&!obtainable)||filter.possession==='unobtainable'&&(av||obtainable))return false;
    if(!av&&(!filter.types.has(c.type)||(c.faction&&c.faction!=='/'&&!filter.factions.has(c.faction))))return false;
    const cost=numericCost(c);if(!av&&((min!==null&&(cost===null||cost<min))||(max!==null&&(cost===null||cost>max))))return false;
    const avatarText=av?[...editorial[c.id].ability,...editorial[c.id].strategy,...editorial[c.id].story].join(' '):'';const text=normalize(`${c.id} ${c.name} ${c.faction} ${(c.kw||[]).join(' ')} ${av?avatarText:c.model.description} ${av?'':c.model.detailedEffect}`);return(!q||text.includes(q))&&(!kw||text.includes(kw));
  }).sort((a,b)=>filter.avatars?a.id.localeCompare(b.id):($('sort').value==='cost'?((numericCost(a)??Infinity)-(numericCost(b)??Infinity)):$('sort').value==='faction'?String(a.faction).localeCompare(String(b.faction),'fr'):0)||a.name.localeCompare(b.name,'fr')||a.id.localeCompare(b.id));
}
function renderCollection(){
  const obtainable=catalogue.cards.filter(c=>c.type!=='Avatar'&&c.obtainability==='OBTAINABLE');$('collection-count').textContent=`${obtainable.filter(owned).length} / ${obtainable.length} cartes obtenables`;
  const unknown=Object.entries(profile.cards).filter(([id,n])=>n>0&&!byId.has(id));$('collection-note').textContent=unknown.length?'Possessions conservées, temporairement absentes du catalogue : '+unknown.map(([id,n])=>`${id} × ${n}`).join(', '):'';
  const list=filtered(),pages=Math.max(1,Math.ceil(list.length/16));filter.page=Math.max(1,Math.min(filter.page,pages));const items=filter.showAll?list:list.slice((filter.page-1)*16,filter.page*16);
  $('cards-grid').classList.toggle('avatar-results',filter.avatars);updateAvatarColumns($('main-area'));$('cards-grid').replaceChildren();if(!items.length)$('cards-grid').innerHTML='<p class="empty-state">Aucune carte visible avec<br>les filtres actuels.</p>';
  for(const c of items){const node=document.createElement('div');node.className='card-tile';
    if(c.type==='Avatar'){
      node.innerHTML=`<button class="avatar-tile ${owned(c)?'':'locked'}" data-avatar-id="${c.id}">${avatarTileImage(c,owned(c))}</button>`;
      const tile=node.firstElementChild;tile.onclick=()=>openAvatarInformation(c,tile);tile.onpointerenter=tile.onfocus=()=>tooltip(c,tile);tile.onpointerleave=()=>{if(!pinned)$('avatar-tooltips').hidden=true;};
    }
    else{node.innerHTML=cardHtml(c,profile);const card=node.firstElementChild;card.onclick=()=>openCard(c.id);card.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();openCard(c.id);}if(e.key==='+'){e.preventDefault();addCard(c.id);}};
      for(const type of ['pointerenter','focus'])card.addEventListener(type,()=>markSeen(c,card));card.ondragstart=e=>{drag={kind:'card',id:c.id};e.dataTransfer.setData('text/plain',c.id);e.dataTransfer.effectAllowed='copy';};
      if(draft){const add=document.createElement('button');add.className='add-card';add.textContent=`+ Ajouter (${draft.cards[c.id]||0}/${cardLimit(c,profile)})`;add.setAttribute('aria-label',`Ajouter ${c.name}`);add.disabled=cardLimit(c,profile)<=0;add.onclick=()=>addCard(c.id);node.append(add);}
    }$('cards-grid').append(node);
  }
  $('page-count').textContent=filter.showAll?`TOUTES LES CARTES — ${list.length}`:`PAGE ${filter.page} / ${pages}`;$('previous').disabled=filter.showAll||filter.page<=1;$('next').disabled=filter.showAll||filter.page>=pages;$('show-all').textContent=filter.showAll?'Revenir aux pages':'Voir toutes les cartes';
}
async function markSeen(c,node){if(!profile.acquisitions?.[c.id]||JSON.stringify(profile.collectionSeen?.[c.id])===JSON.stringify(profile.acquisitions[c.id])||node.dataset.marking)return;node.dataset.marking='true';try{state=await service.markSeen(profile.profileId,c.id,state.revision);profile=activeProfile(state);node.classList.remove('new-card');node.querySelector('.new-badge')?.remove();if(draft)editRevision=state.revision;}catch(e){status(errorText(e));}finally{delete node.dataset.marking;}}
function renderSlots(){
  $('deck-count').textContent=`Decks possédés : ${(profile.decks||[]).length} / 13`;$('deck-slots').replaceChildren();
  for(const deck of profile.decks||[]){const b=document.createElement('button');b.className='deck-slot';b.dataset.deckId=deck.deckId;const valid=validateDeck(deck,profile,catalogue.cards,catalogue.backs);b.innerHTML=`<img class="back" src="${esc(catalogue.backs.find(x=>x.id===deck.backId)?.img||catalogue.backs[0].img)}" alt="Dos du deck"><img class="avatar" src="${esc(avatarImage(deck.avatarId))}" alt="Avatar"><span class="slot-label"></span>${valid.valid?'':'<span class="incompatible">Deck à vérifier — ouvrir pour voir les motifs</span>'}`;b.querySelector('.slot-label').textContent=deck.name;b.onclick=()=>beginEdit(deck);$('deck-slots').append(b);}
  for(let i=(profile.decks||[]).length;i<13;i++){const b=document.createElement('button');b.className='deck-slot free';b.innerHTML=`<img class="back" src="${catalogue.backs[0].img}" alt=""><span class="free-portrait">+</span><span class="slot-label">Emplacement de deck</span>`;b.setAttribute('aria-label','Créer un nouveau deck');b.onclick=()=>beginEdit();$('deck-slots').append(b);}
}
function beginEdit(deck){uiSuccess();draft=deckSnapshot(deck||newDeck(profile));original=deckSnapshot(draft);isNew=!deck;editRevision=state.revision;profileConflict=false;selectedId=null;closeGallery();closeCard();status('');$('deck-slots').hidden=true;$('editor').hidden=false;$('close-edit').hidden=false;$('delete-deck').hidden=isNew;$('deck-name').value=draft.name;renderEditor();renderCollection();if(deck){const v=validateDeck(deck,profile,catalogue.cards,catalogue.backs);if(!v.valid)status(v.errors.map(x=>x.message).join(' '));}}
function renderEditor(){
  const back=catalogue.backs.find(b=>b.id===draft.backId),av=byId.get(draft.avatarId);
  $('deck-back').innerHTML=back?`<img src="${esc(back.img)}" alt="${esc(back.name)}"><span data-deck-caption></span>`:'Choisissez un dos possédé';$('deck-avatar').innerHTML=av?`<span class="deck-avatar-art"><img src="${esc(avatarImage(av.id))}" alt="${esc(av.name)}"></span><span class="avatar-label">AVATAR :</span><span>${esc(av.name)}</span>`:'Avatar Rohen non possédé — à vérifier';
  renderDeckLabels();$('deck-list').replaceChildren();for(const[id,n]of Object.entries(draft.cards)){const c=byId.get(id),row=document.createElement('div');row.className=`deck-row ${id===selectedId?'selected':''} ${!c||n>cardLimit(c,profile)?'insufficient':''}`;row.dataset.id=id;row.draggable=true;row.tabIndex=0;
    row.innerHTML=`<span class="row-name"></span><span class="row-type">${esc(c?.displayType||c?.type||'Inconnue')}</span><input type="number" step="1" min="0" max="${c?cardLimit(c,profile):0}" value="${esc(n)}" aria-label="Quantité ${esc(c?.name||id)}">`;row.querySelector('.row-name').textContent=c?.name||id;row.title=`${id} • Possédé : ${profile.cards[id]||0} • Dans le deck : ${n} • Maximum : ${c?cardLimit(c,profile):0}`;
    row.onclick=()=>{selectedId=id;document.querySelectorAll('.deck-row').forEach(x=>x.classList.toggle('selected',x.dataset.id===id));};row.onpointerenter=()=>{if(c&&$('gallery').hidden&&$('message-dialog').open===false)openCard(id,true);};row.onpointerleave=()=>{if($('card-layer').classList.contains('preview'))closeCard();};row.onfocus=()=>{selectedId=id;if(c)openCard(id,true);};
    const input=row.querySelector('input');input.onfocus=()=>{selectedId=id;};input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();input.blur();}};input.onchange=()=>setQuantity(id,Number(input.value));input.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();setQuantity(id,(draft.cards[id]||0)+(e.deltaY<0?1:-1));},{passive:false});
    row.ondragstart=e=>{drag={kind:'row',id};e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';closeCard();};$('deck-list').append(row);
  }renderStats();
}
function renderStats(){const result=validateDeck(draft,profile,catalogue.cards,catalogue.backs),s=result.statistics;$('deck-stats').innerHTML=[['Cartes',s.total,60,s.total!==60],['Serviteurs',s.servants,50,s.servants<20||s.servants>50],['Sorts',s.spells,20,s.spells>20],['Appro. (2 min.)',s.supplies,10,s.supplies<2||s.supplies>10]].map(([label,n,max,bad])=>`<div class="stat-cell ${bad?'invalid':''}"><b>${n}/${max}</b><span>${label}</span></div>`).join('');$('save-deck').className=result.valid?'valid':'invalid';$('save-deck').setAttribute('aria-description',result.valid?'Deck valide':'Afficher les motifs empêchant l’enregistrement');}
function setQuantity(id,value){const c=byId.get(id),limit=cardLimit(c,profile);if(!Number.isSafeInteger(value)||value<0||value>limit){uiRefusal();status(`Quantité refusée pour ${c?.name||id} : entier de 0 à ${limit}. Votre composition reste inchangée.`);renderEditor();return;}if(value===0)delete draft.cards[id];else draft.cards[id]=value;closeCard();status('');renderEditor();renderCollection();uiSuccess();}
function addCard(id){if(!draft)return;setQuantity(id,(draft.cards[id]||0)+1);}
function removeLine(id){if(draft&&Object.hasOwn(draft.cards,id)){delete draft.cards[id];closeCard();renderEditor();renderCollection();}}
async function finishEdit(){closeCard();closeGallery();draft=original=null;selectedId=null;$('editor').hidden=true;$('close-edit').hidden=true;$('deck-slots').hidden=false;if(profileConflict){profileConflict=false;await refreshProfile();}renderSlots();renderCollection();}
async function save(){if(busy||!draft)return;syncName();const result=validateDeck(draft,profile,catalogue.cards,catalogue.backs);if(!result.valid){uiRefusal();await message("IMPOSSIBLE D'ENREGISTRER CE DECK",result.errors.map(e=>e.message));return;}busy=true;try{const next=await service.save(draft,editRevision,{isNew});state=next;profile=activeProfile(next);await finishEdit();status('Deck enregistré.');uiSuccess();}catch(error){uiRefusal();status(errorText(error));if(error.code==='STALE_STATE'){profileConflict=true;const retry=await message('SAUVEGARDE INTERROMPUE',errorText(error)+' Vous pouvez relire les droits actuels avant de réessayer.',{confirm:'Relire les droits',cancel:'Garder mon édition'});if(retry){const next=await storage.load(),p=activeProfile(next),saved=p?.decks?.find(d=>d.deckId===draft.deckId);if(p?.profileId===draft.profileId&&(isNew?!saved:JSON.stringify(saved)===JSON.stringify(original))){state=next;profile=p;editRevision=next.revision;profileConflict=false;renderEditor();renderCollection();status('Droits relus. Vérifiez la composition puis cliquez à nouveau sur Enregistrer.');}else status('Le profil actif ou le deck durable a changé. Édition conservée ; aucun remplacement automatique.');}}else await message("IMPOSSIBLE D'ENREGISTRER CE DECK",error.errors?.map(e=>e.message)||errorText(error));}finally{busy=false;}}

function closeCard(){const wasOpen=!$('card-layer').hidden&&!$('card-layer').classList.contains('preview');$('card-layer').hidden=true;$('card-layer').classList.remove('preview');const origin=detailOrigin;detailOrigin=null;if(wasOpen&&origin?.isConnected)origin.focus({preventScroll:true});}
function openCard(id,preview=false){
  if(gallery)return;const c=byId.get(id);if(!c)return;
  if(!preview&&($('card-layer').hidden||$('card-layer').classList.contains('preview')))detailOrigin=document.activeElement;
  hideTips();const root=$('card-detail');root.replaceChildren();
  const related=CardRenderingCore.resolveRelatedCards(c.model,{cardLookup:Object.fromEntries(byId)}).resolvedCards;
  if(!preview&&related.length){
    const col=document.createElement('div');col.id='detail-related';col.className='detail-related';col.innerHTML='<small>CARTES LIÉES</small>';
    for(const rc of related){const b=document.createElement('button');b.setAttribute('aria-label','Détails de '+rc.name);b.innerHTML=cardHtml(rc,profile,{preview:true});b.querySelector('.ccard').tabIndex=-1;b.onclick=()=>openCard(rc.id);col.append(b);}root.append(col);
  }
  const card=document.createElement('div');card.className='detail-card';card.innerHTML=cardHtml(c,profile,{large:true,preview});card.querySelector('.ccard-desc-inner').id='detail-description';root.append(card);
  if(!preview){
    const close=document.createElement('button');close.className='detail-close image-close';close.setAttribute('aria-label','Fermer les détails');close.innerHTML=closeControlMarkup;close.onclick=closeCard;card.append(close);
    const infos=document.createElement('div');infos.id='detail-infos';infos.className='detail-infos';if(c.type==='Serviteur'&&c.model.theme.factionClass==='hum-card')infos.dataset.tooltipFaction='hum';infos.style.setProperty('--card-kw',c.model.theme.factionColor);infos.innerHTML=detailInfos(c);if(infos.children.length)root.append(infos);
  }
  $('card-layer').classList.toggle('preview',preview);$('card-layer').hidden=false;if(!preview)root.querySelector('.detail-close').focus();
}
function syncAvatarStates(){document.querySelectorAll('.avatar-tile,.avatar-choice').forEach(node=>{const id=node.dataset.id||node.dataset.avatarId,have=profile.avatars.includes(id),active=gallery==='avatars'?node.classList.contains('avatar-choice'):!gallery&&node.classList.contains('avatar-tile'),selected=active&&pinned===id;node.classList.toggle('info-pinned',selected);node.classList.toggle('red-focus',selected&&!have);if(node.classList.contains('avatar-tile'))node.classList.toggle('selected',selected&&have);});}
function hideTips(){backInfoGeneration++;pinned=null;syncAvatarStates();$('avatar-tooltips').hidden=true;$('avatar-tooltips').replaceChildren();document.querySelectorAll('.red-focus').forEach(x=>x.classList.remove('red-focus'));}
function tooltip(c,target,{pin=false}={}){
  if(pinned&&pinned!==c.id&&!pin)return;
  const have=profile.avatars.includes(c.id),portal=$('avatar-tooltips');
  if(pin){pinned=c.id;document.querySelectorAll('.gallery-choice,.avatar-tile').forEach(x=>x.classList.toggle('red-focus',(x.dataset.id||x.dataset.avatarId)===c.id&&!have));}
  portal.style.setProperty('--tip-color',c.model.theme.factionColor);portal.className=have?'':'locked-tips';portal.innerHTML=avatarTooltipHtml(c,editorial[c.id],have);
  syncAvatarStates();portal.hidden=false;portal.dataset.avatarId=c.id;portal.setAttribute('aria-label','Informations de l’avatar');delete portal.dataset.backId;placeAvatarTooltip(portal,target,$('main-area'));
}
function reflowPresentation(){
  if(gallery&&$('gallery').scrollLeft)$('gallery').scrollLeft=0;
  updateAvatarColumns($('main-area'));
  if(pinned){const selector=gallery?`#gallery-grid [data-id="${pinned}"]`:`#cards-grid [data-avatar-id="${pinned}"]`;const target=document.querySelector(selector);if(target)placeAvatarTooltip($('avatar-tooltips'),target,$('main-area'));else hideTips();}
}
function openAvatarInformation(c,node){uiSuccess('menu');if(pinned===c.id){hideTips();return;}tooltip(c,node,{pin:true});}

let backInfoGeneration=0;
function renderBackInformation(item,target,currentProfile){const rule=backRules.entries[item.id],portal=$('avatar-tooltips');if(!rule||!target?.isConnected)return;portal.className='locked-tips back-tips';portal.style.setProperty('--tip-color','#d64e59');portal.setAttribute('aria-label','Condition de déverrouillage du dos');portal.innerHTML='<section class="avatar-tip"><h3>'+esc(LOCKED_TOOLTIP_TITLE)+'</h3><p class="editorial-note">'+esc(rule.condition+' '+backProgressText(rule,currentProfile,catalogue,CAMPAIGNS))+'</p></section>';portal.dataset.backId=item.id;pinned=item.id;portal.hidden=false;document.querySelectorAll('.back-choice').forEach(n=>n.classList.toggle('red-focus',n.dataset.id===item.id));placeAvatarTooltip(portal,target,$('main-area'));}
async function openBackInformation(item,target){if(pinned===item.id){hideTips();return;}const generation=++backInfoGeneration,fresh=activeProfile(await storage.load());if(generation!==backInfoGeneration||!fresh||!target?.isConnected)return;renderBackInformation(item,target,fresh);}

function openGallery(kind){if(!draft)return;closeCard();hideTips();if(!gallery)galleryScroll=$('main-area').scrollTop;$('main-area').scrollTop=0;gallery=kind;$('cards-grid').inert=true;$('search').inert=true;$('pagination').inert=true;$('gallery').hidden=false;$('gallery-title').textContent=kind==='backs'?'Choisir un dos de carte':'Choisir un avatar';$('gallery-help').textContent='Cliquez sur un élément possédé ou glissez-le vers le contrôle du deck. La sélection reste provisoire jusqu’à l’enregistrement.'+(kind==='backs'?' Cliquer sur un dos verrouillé affiche sa condition et la progression enregistrée.':'');renderGallery();$('gallery').scrollLeft=0;$('close-gallery').focus({preventScroll:true});}
function closeGallery(){const open=!!gallery;gallery=null;$('gallery').hidden=true;$('cards-grid').inert=false;$('search').inert=false;$('pagination').inert=false;if(open)$('main-area').scrollTop=galleryScroll;hideTips();}
function choose(kind,id){if(!draft)return;const allowed=kind==='backs'?profile.backs.includes(id):profile.avatars.includes(id);if(!allowed){uiRefusal();return;}draft[kind==='backs'?'backId':'avatarId']=id;renderEditor();renderGallery();uiSuccess('menu');}
function renderGallery(){const items=gallery==='backs'?catalogue.backs:catalogue.cards.filter(c=>c.type==='Avatar').sort((a,b)=>a.id.localeCompare(b.id));$('gallery-grid').className=gallery==='avatars'?'avatar-gallery':'back-gallery';updateAvatarColumns($('main-area'));$('gallery-grid').replaceChildren();for(const item of items){const have=gallery==='backs'?profile.backs.includes(item.id):profile.avatars.includes(item.id),selected=draft[gallery==='backs'?'backId':'avatarId']===item.id,b=document.createElement('button');b.className=`gallery-choice ${gallery==='backs'?'back-choice':'avatar-choice'} ${have?'':'locked'} ${selected?'selected':''} ${pinned===item.id&&!have?'red-focus':''}`;b.dataset.id=item.id;b.draggable=have;b.setAttribute('aria-pressed',String(selected));b.setAttribute('aria-label',`${item.name} — ${have?'possédé':'verrouillé'}`);b.innerHTML=gallery==='avatars'?avatarTileImage(item,have):`<img src="${esc(item.img)}" alt="${esc(item.name)}"><span>${esc(item.name)}${have?'':' — verrouillé'}</span>`;
    const kind=gallery;b.onclick=()=>{if(kind==='avatars'){if(pinned===item.id){hideTips();uiSuccess('menu');return;}if(have)choose(kind,item.id);else uiSuccess('menu');const current=$('gallery-grid').querySelector(`[data-id="${item.id}"]`);tooltip(item,current,{pin:true});}else if(have)choose(kind,item.id);else {uiRefusal();void openBackInformation(item,$('gallery-grid').querySelector('[data-id="'+item.id+'"]'));}};
    if(kind==='avatars'){b.onpointerenter=b.onfocus=()=>tooltip(item,b);b.onpointerleave=()=>{if(!pinned)$('avatar-tooltips').hidden=true;};}
    b.ondragstart=e=>{drag={kind,id:item.id};e.dataTransfer.setData('text/plain',item.id);e.dataTransfer.effectAllowed='copy';};$('gallery-grid').append(b);
  }}

function wire(){
  installLockedHaloFilter();
  enableAvatarClicksThroughTips($('avatar-tooltips'),stack=>{
    const root=gallery==='avatars'?$('gallery-grid'):!gallery&&filter.avatars?$('cards-grid'):null;if(!root)return null;
    for(const node of stack){const tile=node.closest('.avatar-choice,.avatar-tile');if(!tile||!root.contains(tile))continue;const id=tile.dataset.id||tile.dataset.avatarId;if(byId.get(id)?.type==='Avatar')return tile;}return null;
  });
  for(const id of ['close-gallery','close-edit']){$(id).classList.add('image-close');$(id).innerHTML=closeControlMarkup;}
  $('card-layer').addEventListener('click',event=>{
    if(event.button!==0||$('card-layer').hidden||$('card-layer').classList.contains('preview'))return;
    if(event.target.closest('.detail-card,.detail-infos,.detail-related'))return;
    event.preventDefault();event.stopPropagation();closeCard();
  });
  const layoutObserver=new ResizeObserver(reflowPresentation);layoutObserver.observe($('main-area'));addEventListener('pagehide',()=>layoutObserver.disconnect(),{once:true});
  for(const id of ['main-area','gallery'])$(id).addEventListener('scroll',reflowPresentation,{passive:true});
  for(const id of ['search','keyword','cost-min','cost-max'])$(id).addEventListener('input',changeFilters);$('sort').onchange=changeFilters;
  $('avatar-mode').onclick=()=>{filter.avatars=!filter.avatars;buildFilters();changeFilters();};$('reset').onclick=()=>{filter.possession='all';filter.avatars=false;filter.types=new Set(['Serviteur','Sort','Approvisionnement']);filter.factions=new Set(catalogue.cards.filter(c=>c.faction&&c.faction!=='/').map(c=>c.faction));for(const id of ['search','keyword','cost-min','cost-max'])$(id).value='';$('sort').value='name';buildFilters();changeFilters();};$('deselect').onclick=()=>{filter.types.clear();filter.factions.clear();filter.avatars=false;buildFilters();changeFilters();};
  $('previous').onclick=()=>{filter.page--;renderCollection();$('main-area').scrollTop=0;uiSuccess('pagination');};$('next').onclick=()=>{filter.page++;renderCollection();$('main-area').scrollTop=0;uiSuccess('pagination');};$('show-all').onclick=()=>{filter.showAll=!filter.showAll;renderCollection();};
  $('toggle-decks').onclick=()=>{const hidden=!$('deck-panel').hidden;$('deck-panel').hidden=hidden;$('collection-content').classList.toggle('decks-hidden',hidden);$('toggle-decks').setAttribute('aria-expanded',String(!hidden));$('toggle-decks').textContent=hidden?'◂ Voir mes decks':'Réduire ▸';closeCard();closeGallery();};
  $('deck-name').oninput=()=>{if(draft){draft.name=$('deck-name').value;renderDeckLabels();}};$('deck-name').onblur=syncName;$('deck-name').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();syncName();e.currentTarget.blur();}};
  $('deck-back').onclick=()=>openGallery('backs');$('deck-avatar').onclick=()=>openGallery('avatars');$('close-gallery').onclick=closeGallery;$('close-edit').onclick=async()=>{if(await abandon()){await finishEdit();status('Édition abandonnée.');}};$('save-deck').onclick=save;
  const leave=async href=>{if(await abandon()){draft=null;uiNavigation();window.EloronNavigate(href);}};
  $('return-menu').classList.add('gem-button','gem-menu');
  $('return-menu').onclick=async e=>{e.preventDefault();await leave(e.currentTarget.href);};
  installSoloReturn({container:document.querySelector('.collection-header'),navigate:leave});
  $('delete-deck').onclick=async()=>{
    if(busy||isNew||!draft)return;
    const target={profileId:profile.profileId,deckId:draft.deckId,revision:editRevision};
    if(!await message('VOULEZ-VOUS RÉELLEMENT SUPPRIMER CE DECK ?',"Cette action est irréversible. Votre collection n'en sera toutefois pas diminuée.",{confirm:'POURSUIVRE LA SUPPRESSION',cancel:'ANNULER'}))return;
    busy=true;try{state=await service.remove(target.profileId,target.deckId,target.revision);profile=activeProfile(state);await finishEdit();status('Deck supprimé.');uiSuccess();$('deck-slots').querySelector('.deck-slot')?.focus({preventScroll:true});}catch(e){uiRefusal();status(errorText(e));}finally{busy=false;}
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('message-dialog').open){if(!$('card-layer').hidden){e.preventDefault();closeCard();}else if(pinned){hideTips();}else if(gallery)closeGallery();}if(e.key==='Delete'&&draft&&selectedId&&!e.target.closest('input,textarea,[contenteditable=true]')&&!$('message-dialog').open){e.preventDefault();removeLine(selectedId);}});
  document.addEventListener('dragover',e=>{if(drag&&draft)e.preventDefault();});document.addEventListener('drop',e=>{if(!drag||!draft)return;e.preventDefault();const item=drag;drag=null;if(item.kind==='card'&&e.target.closest('#deck-list,#deck-panel'))addCard(item.id);else if(item.kind==='row'&&!e.target.closest('#deck-panel'))removeLine(item.id);else if(item.kind==='backs'&&e.target.closest('#deck-back'))choose('backs',item.id);else if(item.kind==='avatars'&&e.target.closest('#deck-avatar'))choose('avatars',item.id);});document.addEventListener('dragend',()=>{drag=null;});
  addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue='';}});addEventListener('resize',reflowPresentation);
  storage.subscribe(refreshProfile);addEventListener('focus',refreshProfile);addEventListener('pagehide',()=>storage.close(),{once:true});
}
async function refreshProfile(){try{const next=await storage.load();if(next.revision===state.revision)return;if(draft){profileConflict=true;status('Les données ont changé dans une autre fenêtre. Votre édition est conservée ; ses droits seront revérifiés à l’enregistrement.');const fresh=activeProfile(next);if(pinned?.startsWith('DDC')&&fresh){const item=catalogue.backs.find(b=>b.id===pinned),target=$('gallery-grid').querySelector('[data-id="'+pinned+'"]');if(item)renderBackInformation(item,target,fresh);}return;}const current=activeProfile(next);if(!current){window.EloronNavigateReplace(startupDestination(next));return;}state=next;profile=current;applyCursor();renderSlots();renderCollection();}catch(e){status(errorText(e));}}
function applyCursor(){document.body.style.setProperty('--ui-cursor',cursorValue(settingsView(profile.settings).cursorSize));}
try{
  const response=await fetch('./collection-catalogue.json');if(!response.ok)throw Error('Catalogue indisponible');catalogue=await response.json();backRules=await fetch('./card-back-unlocks.v1.json').then(r=>{if(!r.ok)throw Error('Conditions des dos indisponibles');return r.json();});const editorialResponse=await fetch('./avatar-editorial.v1.json');if(!editorialResponse.ok)throw Error('Fiches éditoriales indisponibles');editorial=(await editorialResponse.json()).avatars;byId=new Map(catalogue.cards.map(c=>[c.id,c]));storage=await openProfileStorage();state=await storage.load();profile=activeProfile(state);
  if(!profile)window.EloronNavigateReplace(startupDestination(state));else{service=createDecksService(storage,catalogue);filter.factions=new Set(catalogue.cards.filter(c=>c.faction&&c.faction!=='/').map(c=>c.faction));applyCursor();buildFilters();wire();renderCollection();renderSlots();$('loading').hidden=true;$('collection-content').hidden=false;reflowPresentation();enhanceScrollbars({selector:'.collection-filters,#card-layer,#main-area,#deck-panel,#deck-list,#gallery,.detail-infos,.detail-related,.ccard-desc-inner,#avatar-tooltips,#message-body',container:$('collection-content'),observationRoot:document.body,pageLabel:'Collection',edgeInset:58,bottomInset:72,includeDialogs:true});document.body.dataset.ready='true';}
}catch(error){$('loading').hidden=true;$('fatal').hidden=false;$('fatal').textContent=errorText(error);console.error(error);}

simpleButtons(['avatar-mode','reset','deselect'],'menu');simpleButtons(['show-all','toggle-decks','deck-back','deck-avatar','close-gallery']);
