import {conditionedSupplyOpening} from './opening-order.js';

import {prepareSolo} from './solo-preparation-model.js';
import {prepareAiOpening} from './ai-deck-rules.js';
import {seededRandom} from './novice-ai.js';
export const SOLO_SESSION_KEY='eloron.solo-session.v1';
const fail=code=>{throw Object.assign(new Error(code),{code});};
const pick=(length,random)=>{const n=random();if(!length||!Number.isFinite(n)||n<0||n>=1)fail('INVALID_SOLO_RANDOM');return Math.floor(n*length);};
export function availableSoloPools(aiDecks,difficulty,availableDeckIds){const available=new Set(availableDeckIds);return aiDecks.filter(d=>d.status==='usable'&&d.difficulty===difficulty&&available.has(d.deckId)&&d.total===60);}
export function createSoloSession({profile,catalogue,aiDecks,choice,availableDeckIds,sessionId,seed,reviewDeckId=null}){
 const reviewDeck=reviewDeckId&&aiDecks.find(d=>d.deckId===reviewDeckId);
 if(reviewDeckId){if(!profile?.p8dReviewAccess?.active||!profile.profileId.startsWith('recette-p8d-'))fail('P8D_REVIEW_PROFILE_REQUIRED');if(!reviewDeck||reviewDeck.status!=='usable'||!['novice','adept','master'].includes(reviewDeck.difficulty)||!availableDeckIds.includes(reviewDeckId))fail('P8D_REVIEW_DECK_UNAVAILABLE');profile={...profile,settings:{...profile.settings,difficulty:reviewDeck.difficulty}};}
 if(typeof sessionId!=='string'||!sessionId||!Number.isInteger(seed)||seed<0||seed>0xffffffff)fail('INVALID_SOLO_SESSION');
 if(choice?.opponentId&&choice.opponentId!=='random'&&!catalogue.cards.some(c=>c.type==='Avatar'&&c.id===choice.opponentId))fail('SOLO_OPPONENT_UNAVAILABLE');
 const model=prepareSolo(profile,catalogue,choice),selected=model.decks.find(d=>d.deck.deckId===model.deckId);
 if(!selected?.validation.valid)fail('INVALID_SOLO_HUMAN_DECK');
 let rngDraws=0;const generator=seededRandom(seed),random=()=>{rngDraws++;return generator();},available=availableSoloPools(aiDecks,model.rules.difficulty,availableDeckIds),pool=available.filter(d=>(!reviewDeckId||d.deckId===reviewDeckId)&&(model.opponentId==='random'||d.avatarId===model.opponentId));
 if(!pool.length)fail('SOLO_OPPONENT_UNAVAILABLE');
 const ai=pool[pick(pool.length,random)],humanFirst=random()<.5;
 const context={mode:'solo',controller:'computer',difficulty:model.rules.difficulty};
 const opening=prepareAiOpening({deck:ai,context,favors:model.rules.favors,first:!humanFirst,matchId:sessionId,random});
 let sequence=0;const human=Object.entries(selected.deck.cards).flatMap(([id,n])=>Array.from({length:n},()=>({id,occurrenceId:sessionId+':human:'+String(++sequence)})));
 const cardTypes=new Map(catalogue.cards.map(c=>[c.id,c.type])),humanGuarantee=conditionedSupplyOpening(human,{isSupply:c=>cardTypes.get(c.id)==='Approvisionnement',handSize:humanFirst?5:6,random});human.splice(0,human.length,...humanGuarantee.cards);
 const count=humanFirst?5:6,deck=structuredClone(selected.deck);
 return{schemaVersion:1,...(reviewDeckId?{recipe:{version:1,deckId:reviewDeckId}}:{}),sessionId,status:'prepared',profileId:profile.profileId,profileName:profile.pseudo,seed,firstActor:humanFirst?'human':'computer',rules:{...model.rules},human:{deck,hand:human.slice(0,count),drawPile:human.slice(count)},computer:{avatarId:ai.avatarId,deckId:ai.deckId,composition:structuredClone(ai.composition),...opening},audit:{rngDraws,humanOpening:humanGuarantee.audit,opening:opening.audit,policy:'Politique Novice native réutilisée ; difficulté du pool distincte du niveau tactique.'}};
}
export function revalidateSoloSession(session,{profile,catalogue,aiDecks,availableDeckIds}){
 if(!session||session.schemaVersion!==1||session.status!=='prepared'||session.profileId!==profile?.profileId)fail('STALE_SOLO_SESSION');
 // The chosen deck is stable across launch; random selection among a pool was already consumed.
 // Recreate with the chosen singleton to validate all opening occurrences and rules exactly.
 const chosen=aiDecks.filter(d=>d.deckId===session.computer?.deckId);
 const exact=createSoloSession({profile,catalogue,aiDecks:chosen,choice:{deckId:session.human?.deck?.deckId,opponentId:session.computer?.avatarId},availableDeckIds,sessionId:session.sessionId,seed:session.seed,reviewDeckId:session.recipe?.deckId||null});
 if(JSON.stringify({...exact,profileName:session.profileName})!==JSON.stringify(session))fail('STALE_SOLO_INPUTS');
 return structuredClone(session);
}
