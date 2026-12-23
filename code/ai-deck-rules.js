import {conditionedSupplyOpening} from './opening-order.js';
// Only declared deck/context bonuses are applied. Difficulty alone grants nothing.
const freeze=o=>{for(const v of Object.values(o))if(v&&typeof v==='object')freeze(v);return Object.freeze(o);};
export const AI_DECK_BONUSES=freeze({DECK_ROHEN_MGC1:{mode:'solo',difficulty:'circle',controller:'computer',source:'ALPHA-P7, arbitrages Daddy du 6 décembre 2026 ; ROHEN TAHIR BY3/CB3',allowedStartingSpecialCards:['R000032'],opening:{reserveId:'R000032',minimumInHand:1},favorsEnabled:{cardId:'PRST000006',excludedFromInitialHand:true,maximumRemainingDrawPosition:20},favorsDisabled:{replaceId:'PRST000006',replacementId:'S000050',quantity:1}}});
export function deckBonuses(deckId,context){const rules=AI_DECK_BONUSES[deckId];return rules&&Object.entries({mode:rules.mode,difficulty:rules.difficulty,controller:rules.controller}).every(([k,v])=>context?.[k]===v)?rules:null;}
export function prepareAiOpening({deck,context,favors,first,matchId,random}){
  if(context?.mode!=='solo'||context.controller!=='computer'||context.difficulty!==deck?.difficulty||typeof favors!=='boolean'||typeof first!=='boolean'||typeof matchId!=='string'||!matchId||typeof random!=='function')throw Error('INVALID_AI_OPENING_CONTEXT');
  const rules=deckBonuses(deck.deckId,context),counts=new Map();
  for(const entry of deck.composition){if(typeof entry.id!=='string'||!Number.isSafeInteger(entry.quantity)||entry.quantity<=0||counts.has(entry.id))throw Error('INVALID_AI_COMPOSITION');counts.set(entry.id,entry.quantity);}
  if([...counts.values()].reduce((a,b)=>a+b,0)!==60)throw Error('INVALID_AI_DECK_SIZE');
  if(counts.has('R000032')&&!rules?.allowedStartingSpecialCards.includes('R000032'))throw Error('SPECIAL_SUPPLY_CONTEXT_FORBIDDEN');
  if(rules&&counts.get(rules.opening.reserveId)!==2)throw Error('INVALID_DECLARED_RESERVE_COUNT');
  const substitutions=[];
  if(rules&&!favors){const change=rules.favorsDisabled;if(counts.get(change.replaceId)!==change.quantity)throw Error('MISSING_EXPECTED_FAVOR_OCCURRENCE');counts.delete(change.replaceId);counts.set(change.replacementId,(counts.get(change.replacementId)||0)+change.quantity);substitutions.push({...change});}
  const pick=length=>{const n=random();if(!Number.isFinite(n)||n<0||n>=1)throw Error('INVALID_GAME_RANDOM');return Math.floor(n*length);};
  let sequence=0;
  const cards=[...counts].flatMap(([id,n])=>Array.from({length:n},()=>({id,occurrenceId:matchId+':ai:'+String(++sequence)})));
  for(let i=cards.length-1;i>0;i--){const j=pick(i+1);[cards[i],cards[j]]=[cards[j],cards[i]];}
  const types=new Map(deck.composition.map(c=>[c.id,c.type])),guarantee=conditionedSupplyOpening(cards,{isSupply:c=>types.get(c.id)==='Approvisionnement',handSize:first?5:6,random});cards.splice(0,cards.length,...guarantee.cards);
  const handSize=first?5:6,positions=()=>cards.map((c,i)=>({id:c.id,occurrenceId:c.occurrenceId,position:i+1}));
  const before=positions();
  if(rules){
    if(!cards.slice(0,handSize).some(c=>c.id===rules.opening.reserveId)){
      const available=cards.flatMap((c,i)=>i>=handSize&&c.id===rules.opening.reserveId?[i]:[]);if(!available.length)throw Error('MISSING_DECLARED_RESERVE');
      const source=available[pick(available.length)],slots=cards.slice(0,handSize).flatMap((c,i)=>c.id!==rules.favorsEnabled.cardId?[i]:[]);const target=slots[pick(slots.length)];[cards[source],cards[target]]=[cards[target],cards[source]];
    }
    if(favors){const favor=cards.findIndex(c=>c.id===rules.favorsEnabled.cardId);if(favor<0||cards.filter(c=>c.id===rules.favorsEnabled.cardId).length!==1)throw Error('MISSING_OR_DUPLICATED_FAVOR');
      if(favor<handSize||favor>=handSize+20){const supplyCount=cards.slice(0,10).filter(c=>types.get(c.id)==='Approvisionnement').length,slots=Array.from({length:20},(_,i)=>handSize+i).filter(i=>!(favor>=10&&i<10&&types.get(cards[i].id)==='Approvisionnement'&&supplyCount<=2));const target=slots[pick(slots.length)];[cards[favor],cards[target]]=[cards[target],cards[favor]];}
    }
  }
  return{hand:cards.slice(0,handSize),drawPile:cards.slice(handSize),audit:{deckId:deck.deckId,context:{...context},first,handSize,substitutions,openingGuarantee:guarantee.audit,bonus:rules?deck.deckId:null,before,after:positions(),favorRemainingPosition:cards.slice(handSize).findIndex(c=>c.id==='PRST000006')+1||null}};
}
