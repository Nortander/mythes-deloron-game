/* Shared atomic hand exchange: protected occurrences stay with their controller.
 * The exceptional overflow is intentional (Daddy's explicit P6 ruling).
 * No ordinary draw/generation capacity rule is changed by this operation. */
(() => {
 'use strict';
 function exchange(a,b,{protectedId='S000069',protectedIds=[protectedId]}={}){
  for(const p of [a,b])if(!Array.isArray(p.hand)||!Array.isArray(p.batch03HandOccurrences)||p.hand.length!==p.batch03HandOccurrences.length)throw new Error('Hand identities must be aligned before exchange');
  const split=p=>p.hand.reduce((out,id,i)=>{out[protectedIds.includes(id)?'protected':'movable'].push({id,occurrence:p.batch03HandOccurrences[i],index:i});return out;},{protected:[],movable:[]});
  const left=split(a),right=split(b);
  function assign(p,incoming,retained){const cards=[...incoming];for(const item of retained)cards.splice(Math.min(item.index,cards.length),0,item);p.hand=cards.map(c=>c.id);p.batch03HandOccurrences=cards.map(c=>c.occurrence);}
  assign(a,right.movable,left.protected);assign(b,left.movable,right.protected);
  return{protectedCounts:[left.protected.length,right.protected.length],sizes:[a.hand.length,b.hand.length]};
 }
 globalThis.AlphaP6ProtectedExchange=Object.freeze({exchange});
})();
