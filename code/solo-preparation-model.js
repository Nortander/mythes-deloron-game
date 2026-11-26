import {validateDeck} from './decks-model.js';
import {settingsView} from './settings-model.js';

// Preparation is transient. Decks, rights, preferences and history remain owned by the profile.
export function prepareSolo(profile,catalogue,choice={}){
  const rules=settingsView(profile.settings);
  const opponents=catalogue.cards.filter(c=>c.type==='Avatar').slice().sort((a,b)=>a.id.localeCompare(b.id));
  const decks=(profile.decks||[]).map(deck=>({deck,validation:validateDeck(deck,{...profile,settings:rules},catalogue.cards,catalogue.backs)}));
  const requested=Object.hasOwn(choice,'deckId')?choice.deckId:decks.find(x=>x.validation.valid)?.deck.deckId;
  const selected=decks.find(x=>x.deck.deckId===requested&&x.validation.valid);
  const opponentId=opponents.some(c=>c.id===choice.opponentId)?choice.opponentId:'random';
  return{profileId:profile.profileId,decks,opponents,deckId:selected?.deck.deckId||null,opponentId,
    rules:{difficulty:rules.difficulty,turnSeconds:rules.turnSeconds,turnLimit:rules.turnLimit,favors:rules.favors},
    // An admissible selection is not a running game. There is no launch endpoint in P5.
    selection:{profileId:profile.profileId,deckId:selected?.deck.deckId||null,opponentId,rules:{difficulty:rules.difficulty,turnSeconds:rules.turnSeconds,turnLimit:rules.turnLimit,favors:rules.favors}}};
}

export function readSoloChoice(storage,profileId){try{const value=JSON.parse(storage.getItem('eloron.solo-preparation.v1.'+profileId));return value&&typeof value==='object'?{deckId:typeof value.deckId==='string'?value.deckId:null,opponentId:typeof value.opponentId==='string'?value.opponentId:'random'}:{};}catch{return{};}}
export function saveSoloChoice(storage,model){try{storage.setItem('eloron.solo-preparation.v1.'+model.profileId,JSON.stringify({deckId:model.deckId,opponentId:model.opponentId}));}catch{/* The current page still works when transient browser storage is unavailable. */}}
