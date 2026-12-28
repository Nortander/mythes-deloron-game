import {createStatisticsTracker} from './statistics-runtime.js';
import {createMatchProgressTracker,isArtificialMatch} from './collection-progress-runtime.js';
import {soloAvatarDefinition,installSoloAvatarPassives} from './solo-avatar.js';
import {recordSoloLaunchFailure} from './solo-launch-errors.js';

import './alpha-p7-scenarios.js';
import {installSoloNative} from './solo-native.js';
import {installSoloAI} from './solo-ai-controller.js';
import {SOLO_SESSION_KEY,revalidateSoloSession} from './solo-session.js';
import {openProfileStorage} from './profiles-indexeddb.js';
import {activeProfile,createProfilesService} from './profiles-core.js';
const read=async file=>{const response=await fetch(file);if(!response.ok)throw Error('SOLO_SOURCE_UNAVAILABLE');return response.json();};
export function configureNativeSoloSession(session,catalogue){
 const definition=id=>soloAvatarDefinition(id,CHARACTER_DEFS,catalogue);
 const human=definition(session.human.deck.avatarId),computer=definition(session.computer.avatarId);if(!human||!computer)throw Error('SOLO_AVATAR_RUNTIME_UNAVAILABLE');
 const humanIds=Object.entries(session.human.deck.cards).flatMap(([id,n])=>Array(n).fill(id)),computerIds=session.computer.composition.flatMap(c=>Array(c.quantity).fill(c.id));
 CHARACTER_DEFS.soloHuman={...human,deck:humanIds,startOui:session.human.hand.map(c=>c.id),startMaybe:[]};CHARACTER_DEFS.soloComputer={...computer,deck:computerIds,startOui:session.computer.hand.map(c=>c.id),startMaybe:[]};
 SCENARIOS.solo={label:'Partie contre l’ordinateur',participants:['soloHuman','soloComputer'],fixedFirstParticipant:0,showTestResourcePanel:false};
 return{humanBack:catalogue.backs.find(b=>b.id===session.human.deck.backId)?.img||BACKS.player1,computerBack:BACKS.player2};
}
if(new URLSearchParams(location.search).get('mode')==='solo'){
 let storage,stage='session-read';try{
  const nonce=new URLSearchParams(location.search).get('session'),raw=sessionStorage.getItem(SOLO_SESSION_KEY),candidate=raw?JSON.parse(raw):null;
  if(!candidate||candidate.sessionId!==nonce)throw Error('SOLO_SESSION_NOT_FOUND');
  const[catalogue,aiData,coverage,initial]=await Promise.all([read('./collection-catalogue.json'),read('./ai-decks.v1.json'),read('./alpha-p7-coverage.v1.json'),read('./initial-collection.v1.json')]);
  stage='profile-validation';storage=await openProfileStorage();const state=await storage.load(),profile=activeProfile(state),session=revalidateSoloSession(candidate,{profile,catalogue,aiDecks:aiData.decks,availableDeckIds:coverage.launchableDeckIds||[]});
  sessionStorage.setItem(SOLO_SESSION_KEY,JSON.stringify({...session,status:'initializing'}));
  stage='avatar-configuration';const options=configureNativeSoloSession(session,catalogue);installSoloAvatarPassives();const service=createProfilesService(storage,initial);
  const tracker=createMatchProgressTracker({storage,session,recipe:isArtificialMatch(session,location.search)});window.AlphaP8GProgress=tracker;
  const statistics=createStatisticsTracker({storage,session,catalogue,recipe:isArtificialMatch(session,location.search)});window.EloronStatisticsTracker=statistics;
  const rt=installSoloNative(session,{...options,onStarted:async()=>{
   const fresh=await storage.load(),active=activeProfile(fresh);if(active?.profileId!==session.profileId)throw Error('SOLO_PROFILE_CHANGED_DURING_START');
   if(!active.decks?.some(d=>d.deckId===session.human.deck.deckId&&d.avatarId===session.human.deck.avatarId))throw Error('SOLO_DECK_CHANGED_DURING_START');
   revalidateSoloSession({...session,status:'prepared'},{profile:active,catalogue,aiDecks:aiData.decks,availableDeckIds:coverage.launchableDeckIds||[]});
   await service.recordStartedNonCampaignMatch({profileId:session.profileId,deckId:session.human.deck.deckId,avatarId:session.human.deck.avatarId,mode:'solo',started:true},fresh.revision);
   await tracker.start();await statistics.start();
   sessionStorage.setItem(SOLO_SESSION_KEY,JSON.stringify({...session,status:'started'}));
  },onFinished:async outcome=>{const completion=statistics.finish(outcome);await tracker.finish(outcome);await completion;}});installSoloAI(rt,session);window.AlphaP7SoloSetupResolve(true);
  addEventListener('pagehide',async()=>{await Promise.all([statistics.leave(),tracker.pending]);storage?.close();},{once:true});
 }catch(error){storage?.close();const panel=document.createElement('section');panel.style.cssText='position:fixed;inset:30% 20%;z-index:30000;background:#160e20;border:1px solid #c8a84b;padding:30px;color:#ead9ab;font:20px Georgia';const text=document.createElement('p');text.textContent=recordSoloLaunchFailure(error,stage).message;panel.dataset.soloLaunchError='true';const back=document.createElement('a');back.href='./preparation-solo.html';back.textContent='Retour à la préparation';back.style.color='#d9ecff';panel.append(text,back);document.body.append(panel);window.AlphaP7SoloSetupResolve(false);}
}
