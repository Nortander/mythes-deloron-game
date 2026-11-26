import {activeProfile} from './profiles-core.js';
import {openProfileStorage} from './profiles-indexeddb.js';
import {startupDestination} from './profile-navigation.js';
import {settingsView} from './settings-model.js';
import {prepareSolo,readSoloChoice,saveSoloChoice} from './solo-preparation-model.js';
import {avatarMedia} from './collection-media.js';
import {cursorValue} from './interface-cursor.js';
import {enhanceScrollbars} from './scrollbars.js';
import {productVersion} from './product-version.js';
import {renderProfileCaption} from './solo-typography.js';

const el=id=>document.getElementById(id),difficulty={novice:'Novice',adept:'Adepte',master:'Maître',circle:'Mage du Cercle'};
let storage,catalogue,profile,model,revision=-1,pending=false,closed=false,dispose,refreshPromise,choiceSequence=0;
function fail(error){el('solo-error').textContent=({FUTURE_SCHEMA:'Ces profils proviennent d’une version plus récente. Ils sont conservés sans modification.',INVALID_DATA:'Les profils ne peuvent pas être lus. Aucune donnée n’a été modifiée.',FUTURE_DECK_SCHEMA:'Les decks proviennent d’une version plus récente. Ils sont conservés sans modification.'}[error.code]||'La préparation est indisponible. Vos profils et decks sont conservés.');el('solo-error').hidden=false;el('solo-content').hidden=true;el('loading').hidden=true;document.body.dataset.ready='error';document.body.setAttribute('aria-busy','false');}
function image(src,className){const i=document.createElement('img');i.src=src;i.alt='';if(className)i.className=className;return i;}
async function choose(change){const owner=profile.profileId,sequence=++choiceSequence;await refresh();if(closed||!profile||profile.profileId!==owner||sequence!==choiceSequence)return;const current={deckId:model.deckId,opponentId:model.opponentId,...change};model=prepareSolo(profile,catalogue,current);saveSoloChoice(sessionStorage,model);renderSelection();}
function renderSelection(){for(const b of el('solo-decks').children)b.setAttribute('aria-pressed',String(model.deckId===b.dataset.deckId));for(const b of el('opponents').children)b.setAttribute('aria-pressed',String(model.opponentId===b.dataset.avatarId));el('random-opponent').setAttribute('aria-pressed',String(model.opponentId==='random'));el('opponent-name').textContent=model.opponents.find(a=>a.id===model.opponentId)?.name||'Adversaire aléatoire';el('selection-note').textContent=model.deckId?'':model.decks.length?'Sélectionnez un deck valide.':'Aucun deck valide sélectionné.';el('play-solo').dataset.selectionValid=String(!!model.deckId);}
function render(){
  const byId=new Map(catalogue.cards.map(c=>[c.id,c]));document.body.style.setProperty('--ui-cursor',cursorValue(settingsView(profile.settings).cursorSize));document.body.dataset.activeProfileId=profile.profileId;
  el('empty-decks').hidden=!!model.decks.length;el('solo-decks').hidden=!model.decks.length;
  const scroll=el('solo-decks').scrollTop;el('solo-decks').replaceChildren();
  for(const {deck,validation}of model.decks){const b=document.createElement('button');b.className='solo-deck';b.type='button';b.dataset.deckId=deck.deckId;b.setAttribute('aria-pressed',String(model.deckId===deck.deckId));b.setAttribute('aria-disabled',String(!validation.valid));const avatar=byId.get(deck.avatarId),back=catalogue.backs.find(x=>x.id===deck.backId),n=validation.statistics.total;
    const labels=document.createElement('span'),name=document.createElement('span'),summary=document.createElement('span'),avatarName=document.createElement('span');name.className='deck-name';name.textContent=deck.name;summary.className='deck-summary';avatarName.className='deck-avatar-name';avatarName.textContent=avatar?.name||'Avatar indisponible';summary.append(avatarName,document.createTextNode(' - '+n+' cartes'));labels.append(name,summary);b.setAttribute('aria-label',deck.name+' — '+(avatar?.name||'Avatar indisponible')+' — '+n+' cartes'+(!validation.valid?' — non admissible':''));
    if(back)b.append(image(back.img,'deck-back'));else{const missing=document.createElement('span');missing.textContent='Dos indisponible';b.append(missing);}b.append(labels);if(avatar&&avatarMedia[avatar.id])b.append(image(avatarMedia[avatar.id].portrait,'deck-portrait'));
    b.addEventListener('click',()=>{if(!validation.valid){el('deck-explanation').textContent=validation.errors.map(x=>x.message).join(' ');return;}el('deck-explanation').textContent='';choose({deckId:deck.deckId}).catch(fail);});el('solo-decks').append(b);
  }el('solo-decks').scrollTop=scroll;
  el('opponents').replaceChildren();for(const avatar of model.opponents){const b=document.createElement('button');b.type='button';b.className='opponent';b.dataset.avatarId=avatar.id;b.setAttribute('aria-label',avatar.name);b.setAttribute('aria-pressed',String(model.opponentId===avatar.id));b.append(image(avatarMedia[avatar.id].portrait));b.addEventListener('click',()=>choose({opponentId:avatar.id}).catch(fail));el('opponents').append(b);}
  el('random-opponent').setAttribute('aria-pressed',String(model.opponentId==='random'));el('opponent-name').textContent=model.opponents.find(a=>a.id===model.opponentId)?.name||'Adversaire aléatoire';
  renderProfileCaption(el('rules-profile'),profile.pseudo);el('rule-difficulty').textContent=difficulty[model.rules.difficulty];el('rule-turn').textContent=model.rules.turnSeconds?model.rules.turnSeconds+'\u00a0secondes':'Illimité';el('rule-favors').textContent=model.rules.favors?'Oui':'Non';
  el('selection-note').textContent=model.deckId?'':model.decks.length?'Sélectionnez un deck valide.':'Aucun deck valide sélectionné.';el('play-solo').dataset.selectionValid=String(!!model.deckId);
  document.body.setAttribute('aria-busy','false');el('loading').hidden=true;el('solo-content').hidden=false;document.body.dataset.ready='true';
  renderSelection();
}
function refresh(){if(closed)return Promise.resolve();if(refreshPromise){pending=true;return refreshPromise;}refreshPromise=(async()=>{do{pending=false;const state=await storage.load();if(closed)return;const active=activeProfile(state);if(!active){profile=null;location.replace(startupDestination(state));return;}if(revision!==state.revision){profile=active;revision=state.revision;model=prepareSolo(profile,catalogue,readSoloChoice(sessionStorage,profile.profileId));saveSoloChoice(sessionStorage,model);el('deck-explanation').textContent='';render();}}while(pending&&!closed);})().catch(error=>{if(!closed)fail(error);}).finally(()=>{refreshPromise=null;});return refreshPromise;}
el('random-opponent').addEventListener('click',()=>choose({opponentId:'random'}).catch(fail));
el('play-solo').addEventListener('click',event=>{event.preventDefault();refresh();});
addEventListener('focus',()=>storage&&refresh());document.addEventListener('visibilitychange',()=>{if(!document.hidden&&storage)refresh();});addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
addEventListener('pagehide',()=>{closed=true;dispose?.();storage?.close();},{once:true});
try{const r=await fetch('./collection-catalogue.json');if(!r.ok)throw Error('Catalogue indisponible');catalogue=await r.json();storage=await openProfileStorage();storage.subscribe(refresh);await refresh();if(profile){el('solo-version').textContent=await productVersion().catch(()=>'indisponible');dispose=enhanceScrollbars({selector:'#solo-decks',container:el('solo-content'),observationRoot:el('solo-content'),pageLabel:'Préparation Solo',bottomInset:10});}}catch(e){fail(e);}
