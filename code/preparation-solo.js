import {P8E_AI_CASES} from './solo-p8e-review.js';
import {P8D_AI_CASES} from './solo-p8d-review.js';
const p8dQuery=new URLSearchParams(location.search),p8dDeckId=p8dQuery.get('p8dDeck');
function p8dLaunchSeed(active){if(p8dDeckId&&active?.p8dReviewAccess?.active&&active.profileId.startsWith('recette-p8d-')&&p8dQuery.has('p8dSeed')){const seed=Number(p8dQuery.get('p8dSeed'));if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('P8D_INVALID_SEED');return seed;}return crypto.getRandomValues(new Uint32Array(1))[0];}
import {P8C_CASES} from './solo-p8c-review.js';
const p8cRecipe=new URLSearchParams(location.search).get('p8c');
import {uiSuccess,uiRefusal,uiNavigation,simpleButtons} from './ui-sounds.js';
import {P7C_CASES} from './solo-p7c-review.js';
const p7cRecipe=new URLSearchParams(location.search).get('p7c');
import {P7B_AI_CASES} from './solo-p7b-review.js';
const p7bRecipe=new URLSearchParams(location.search).get('p7b');
import {recordSoloLaunchFailure} from './solo-launch-errors.js';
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
import {createSoloSession,availableSoloPools,SOLO_SESSION_KEY} from './solo-session.js';

const el=id=>document.getElementById(id),difficulty={novice:'Novice',adept:'Adepte',master:'Maître',circle:'Mage du Cercle'};
let aiData,coverage,launching=false;
let storage,catalogue,profile,model,revision=-1,pending=false,closed=false,dispose,refreshPromise,choiceSequence=0;
function fail(error){el('solo-error').textContent=({FUTURE_SCHEMA:'Ces profils proviennent d’une version plus récente. Ils sont conservés sans modification.',INVALID_DATA:'Les profils ne peuvent pas être lus. Aucune donnée n’a été modifiée.',FUTURE_DECK_SCHEMA:'Les decks proviennent d’une version plus récente. Ils sont conservés sans modification.'}[error.code]||'La préparation est indisponible. Vos profils et decks sont conservés.');el('solo-error').hidden=false;el('solo-content').hidden=true;el('loading').hidden=true;document.body.dataset.ready='error';document.body.setAttribute('aria-busy','false');}
function image(src,className){const i=document.createElement('img');i.src=src;i.alt='';if(className)i.className=className;return i;}
async function choose(change){const owner=profile.profileId,sequence=++choiceSequence;await refresh();if(closed||!profile||profile.profileId!==owner||sequence!==choiceSequence)return;const current={deckId:model.deckId,opponentId:model.opponentId,...change};model=prepareSolo(p8dProfile(),catalogue,current);saveSoloChoice(sessionStorage,model);renderSelection();uiSuccess();}
function playablePools(){return availableSoloPools(aiData?.decks||[],model.rules.difficulty,coverage?.launchableDeckIds||[]).filter(d=>!p8dDeckId||profile?.p8dReviewAccess?.active&&profile.profileId.startsWith('recette-p8d-')&&d.deckId===p8dDeckId);}
function p8dProfile(){const deck=p8dDeckId&&aiData?.decks.find(d=>d.deckId===p8dDeckId);return deck&&profile?.p8dReviewAccess?.active?{...profile,settings:{...profile.settings,difficulty:deck.difficulty}}:profile;}
function selectedPool(){return playablePools().filter(d=>model.opponentId==='random'||d.avatarId===model.opponentId);}
function updateLaunch(){const available=selectedPool().length>0,button=el('play-solo');button.disabled=launching||!model.deckId||!available;button.setAttribute('aria-disabled',String(button.disabled));if(model.deckId&&!available){const sources=(aiData?.decks||[]).filter(d=>d.avatarId===model.opponentId&&d.difficulty===model.rules.difficulty);el('selection-note').textContent=sources.length?(sources.some(d=>d.issues?.some(i=>i.code==='P8C_SOURCE_ADDITION_PENDING_NATIVE_REVIEW'))?'Des compositions viennent d’être ajoutées à la source pour cet adversaire. Leur validation en partie reste à effectuer ; la difficulté ne change pas automatiquement.':'Le deck source de cet adversaire attend la validation de ses données ou de ses exceptions. Aucun changement de difficulté n’est appliqué.'):'Aucun deck source admissible n’est fourni pour cet adversaire à cette difficulté. Choisissez un autre adversaire ou une autre difficulté.';}if(p8dDeckId)el('selection-note').textContent=available?'RECETTE P8D — '+p8dDeckId:'Ce deck de recette exige le profil P8D actif et une composition admise à sa difficulté exacte.';for(const b of el('opponents').children){const supported=playablePools().some(d=>d.avatarId===b.dataset.avatarId);b.dataset.available=String(supported);const avatar=model.opponents.find(a=>a.id===b.dataset.avatarId);b.setAttribute('aria-label',(avatar?.name||'Avatar')+(supported?'':' — lancement indisponible'));}}
function renderSelection(){for(const b of el('solo-decks').children)b.setAttribute('aria-pressed',String(model.deckId===b.dataset.deckId));for(const b of el('opponents').children)b.setAttribute('aria-pressed',String(model.opponentId===b.dataset.avatarId));el('random-opponent').setAttribute('aria-pressed',String(model.opponentId==='random'));el('opponent-name').textContent=model.opponents.find(a=>a.id===model.opponentId)?.name||'Adversaire aléatoire';el('selection-note').textContent=model.deckId?'':model.decks.length?'Sélectionnez un deck valide.':'Aucun deck valide sélectionné.';el('play-solo').dataset.selectionValid=String(!!model.deckId);updateLaunch();}
function render(){
  const byId=new Map(catalogue.cards.map(c=>[c.id,c]));document.body.style.setProperty('--ui-cursor',cursorValue(settingsView(profile.settings).cursorSize));document.body.dataset.activeProfileId=profile.profileId;
  el('empty-decks').hidden=!!model.decks.length;el('solo-decks').hidden=!model.decks.length;
  const scroll=el('solo-decks').scrollTop;el('solo-decks').replaceChildren();
  for(const {deck,validation}of model.decks){const b=document.createElement('button');b.className='solo-deck';b.type='button';b.dataset.deckId=deck.deckId;b.setAttribute('aria-pressed',String(model.deckId===deck.deckId));b.setAttribute('aria-disabled',String(!validation.valid));const avatar=byId.get(deck.avatarId),back=catalogue.backs.find(x=>x.id===deck.backId),n=validation.statistics.total;
    const labels=document.createElement('span'),name=document.createElement('span'),summary=document.createElement('span'),avatarName=document.createElement('span');name.className='deck-name';name.textContent=deck.name;summary.className='deck-summary';avatarName.className='deck-avatar-name';avatarName.textContent=avatar?.name||'Avatar indisponible';summary.append(avatarName,document.createTextNode(' - '+n+' cartes'));labels.append(name,summary);b.setAttribute('aria-label',deck.name+' — '+(avatar?.name||'Avatar indisponible')+' — '+n+' cartes'+(!validation.valid?' — non admissible':''));
    if(back)b.append(image(back.img,'deck-back'));else{const missing=document.createElement('span');missing.textContent='Dos indisponible';b.append(missing);}b.append(labels);if(avatar&&avatarMedia[avatar.id])b.append(image(avatarMedia[avatar.id].portrait,'deck-portrait'));
    b.addEventListener('click',()=>{if(!validation.valid){uiRefusal();el('deck-explanation').textContent=validation.errors.map(x=>x.message).join(' ');return;}el('deck-explanation').textContent='';choose({deckId:deck.deckId}).catch(fail);});el('solo-decks').append(b);
  }el('solo-decks').scrollTop=scroll;
  el('opponents').replaceChildren();for(const avatar of model.opponents){const b=document.createElement('button');b.type='button';b.className='opponent';b.dataset.avatarId=avatar.id;b.setAttribute('aria-label',avatar.name);b.setAttribute('aria-pressed',String(model.opponentId===avatar.id));b.append(image(avatarMedia[avatar.id].portrait));b.addEventListener('click',()=>choose({opponentId:avatar.id}).catch(fail));el('opponents').append(b);}
  el('random-opponent').setAttribute('aria-pressed',String(model.opponentId==='random'));el('opponent-name').textContent=model.opponents.find(a=>a.id===model.opponentId)?.name||'Adversaire aléatoire';
  renderProfileCaption(el('rules-profile'),profile.pseudo);el('rule-difficulty').textContent=difficulty[model.rules.difficulty];el('rule-turn').textContent=model.rules.turnSeconds?model.rules.turnSeconds+'\u00a0secondes':'Illimité';el('rule-favors').textContent=model.rules.favors?'Oui':'Non';
  el('selection-note').textContent=model.deckId?'':model.decks.length?'Sélectionnez un deck valide.':'Aucun deck valide sélectionné.';el('play-solo').dataset.selectionValid=String(!!model.deckId);
  document.body.setAttribute('aria-busy','false');el('loading').hidden=true;el('solo-content').hidden=false;document.body.dataset.ready='true';
  renderSelection();
}
function refresh(){if(closed)return Promise.resolve();if(refreshPromise){pending=true;return refreshPromise;}refreshPromise=(async()=>{do{pending=false;const state=await storage.load();if(closed)return;const active=activeProfile(state);if(!active){profile=null;window.EloronNavigateReplace(startupDestination(state));return;}if(revision!==state.revision){profile=active;revision=state.revision;model=prepareSolo(p8dProfile(),catalogue,{...readSoloChoice(sessionStorage,profile.profileId),...(p8dDeckId?{opponentId:aiData.decks.find(d=>d.deckId===p8dDeckId)?.avatarId}:{} )});saveSoloChoice(sessionStorage,model);el('deck-explanation').textContent='';render();}}while(pending&&!closed);})().catch(error=>{if(!closed)fail(error);}).finally(()=>{refreshPromise=null;});return refreshPromise;}
el('random-opponent').addEventListener('click',()=>choose({opponentId:'random'}).catch(fail));
el('play-solo').addEventListener('click',async event=>{event.preventDefault();if(launching||!model)return;const owner=profile.profileId,selection={deckId:model.deckId,opponentId:model.opponentId},sequence=choiceSequence;launching=true;updateLaunch();try{
 await refresh();if(closed||profile?.profileId!==owner||sequence!==choiceSequence)throw Error('STALE_SOLO_SELECTION');
 const state=await storage.load(),active=activeProfile(state);if(active?.profileId!==owner)throw Error('STALE_SOLO_PROFILE');
 const session=createSoloSession({profile:active,catalogue,aiDecks:aiData.decks,choice:selection,availableDeckIds:coverage.launchableDeckIds,sessionId:crypto.randomUUID(),seed:p8dLaunchSeed(active),reviewDeckId:p8dDeckId});
 sessionStorage.setItem(SOLO_SESSION_KEY,JSON.stringify(session));uiNavigation();window.EloronNavigate('./partie-test-1.html?mode=solo&session='+encodeURIComponent(session.sessionId)+(p8dDeckId?'&p8dDeck='+encodeURIComponent(p8dDeckId)+(P8D_AI_CASES.includes(p8dQuery.get('p8dAI'))?'&p8dAI='+encodeURIComponent(p8dQuery.get('p8dAI')):''):'')+(p8dDeckId&&P8E_AI_CASES.includes(p8dQuery.get('p8e'))?'&p8e='+encodeURIComponent(p8dQuery.get('p8e')):'')+(P8C_CASES.includes(p8cRecipe)?'&p8c='+encodeURIComponent(p8cRecipe):'')+(P7B_AI_CASES.includes(p7bRecipe)?'&p7b='+encodeURIComponent(p7bRecipe):'')+(P7C_CASES.includes(p7cRecipe)?'&p7c='+encodeURIComponent(p7cRecipe):''));
 }catch(error){uiRefusal();launching=false;el('deck-explanation').textContent=recordSoloLaunchFailure(error,'preparation').message;updateLaunch();}});
addEventListener('focus',()=>storage&&refresh());document.addEventListener('visibilitychange',()=>{if(!document.hidden&&storage)refresh();});addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
addEventListener('pagehide',()=>{closed=true;dispose?.();storage?.close();},{once:true});
try{const r=await fetch('./collection-catalogue.json');if(!r.ok)throw Error('Catalogue indisponible');catalogue=await r.json();const [decksResponse,coverageResponse]=await Promise.all([fetch('./ai-decks.v1.json'),fetch('./alpha-p7-coverage.v1.json')]);if(!decksResponse.ok||!coverageResponse.ok)throw Error('Solo dependencies unavailable');aiData=await decksResponse.json();coverage=await coverageResponse.json();storage=await openProfileStorage();storage.subscribe(refresh);await refresh();if(profile){el('solo-version').textContent=await productVersion().catch(()=>'indisponible');dispose=enhanceScrollbars({selector:'#solo-decks',container:el('solo-content'),observationRoot:el('solo-content'),pageLabel:'Préparation Solo',bottomInset:10});}}catch(e){fail(e);}

if(P7B_AI_CASES.includes(p7bRecipe)){const note=document.createElement('p');note.className='technical';note.style.cssText='position:fixed;bottom:0;left:20%;right:20%;padding:10px;background:#102039;color:#dedfe7;z-index:1000';note.textContent='Recette P7B : '+p7bRecipe+'. Après un lancement validé, seul l’état IA en mémoire sera imposé pour ce témoin. Utilisez le Firefox isolé de recette.';document.body.append(note);}

if(P7C_CASES.includes(p7cRecipe)){const note=document.createElement('p');note.style.cssText='padding:10px;background:#102039;color:#dedfe7';note.textContent='Recette P7C : montage Hallebardier en mémoire après un lancement validé. Aucun inventaire ni deck sauvegardé ne sera modifié.';el('solo-content').append(note);}

for(const a of document.querySelectorAll('a[href]'))a.dataset.uiSound='click';

if(P8C_CASES.includes(p8cRecipe)){const note=document.createElement('p');note.className='interface-alpha-note';note.textContent='Recette P8C : état '+p8cRecipe+' imposé en mémoire seulement après un lancement validé. Utiliser le profil isolé.';el('solo-content').append(note);}

if(p8dDeckId){el('play-solo').title='RECETTE P8D — '+p8dDeckId+' ; difficulté exacte, profil isolé.';}
