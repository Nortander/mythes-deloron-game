import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepareAiOpening,deckBonuses} from '../code/ai-deck-rules.js';
import {seededRandom} from '../code/novice-ai.js';
const data=JSON.parse(fs.readFileSync(new URL('../code/ai-decks.v1.json',import.meta.url)));
const source=JSON.parse(fs.readFileSync(new URL('../code/alpha-p7-rohen-source.v1.json',import.meta.url)));
const coverage=JSON.parse(fs.readFileSync(new URL('../code/alpha-p7-coverage.v1.json',import.meta.url)));
// P8D adds four local Rohen revisions; the six original source compositions remain exact.
const decks=data.decks.filter(d=>d.avatarId==='AV000001'&&coverage.launchableDeckIds.includes(d.deckId));
const expected={DECK_ROHEN_NOV1:[39,11,10],DECK_ROHEN_NOV2:[40,10,10],DECK_ROHEN_NOV3:[41,9,10],DECK_ROHEN_ADPT1:[40,10,10],DECK_ROHEN_MTR1:[35,15,10],DECK_ROHEN_MGC1:[42,8,10]};
const count=(cards,id)=>cards.filter(c=>c.id===id).length;
function make(deck,options={}){return prepareAiOpening({deck,context:{mode:'solo',controller:'computer',difficulty:deck.difficulty},favors:true,first:true,matchId:'isolated-opening',random:seededRandom(17),...options});}
test('The six original Rohen blocks retain exact source quantities, with four explicitly admitted local P8D revisions',()=>{
 assert.equal(decks.length,10);const originals=decks.filter(d=>Object.hasOwn(expected,d.deckId));assert.equal(originals.length,6);for(const d of originals){assert.deepEqual(Object.values(d.totals),expected[d.deckId]);assert.equal(d.total,60);const col=d.provenance.column-1,rows=source.sheets[0].values;const quantities={};for(const row of rows.slice(4)){const id=row[col],n=[2,3,4].reduce((a,c)=>a+(Number(row[col+c])||0),0);if(typeof id==='string'&&/^[A-Z]+\d{6}$/.test(id)&&n)quantities[id]=n;}assert.deepEqual(Object.fromEntries(d.composition.map(c=>[c.id,c.quantity])),quantities);assert.ok(d.issues.every(i=>i.code==='UNIMPLEMENTED_CARD'),'Unexpected data issue: '+d.deckId);}
 const revisions=decks.filter(d=>!Object.hasOwn(expected,d.deckId));assert.deepEqual(revisions.map(d=>d.deckId).sort(),['DECK_ROHEN_ADP3','DECK_ROHEN_ADPT2','DECK_ROHEN_MTR2','DECK_ROHEN_MTR3']);for(const d of revisions){assert.equal(d.status,'usable');assert.deepEqual(d.issues,[]);assert.equal(d.p8dLocalRevision.sourceDivergence,true);assert.equal(d.p8dLocalRevision.onlineUnchanged,true);assert.equal(d.total,60);}

});
test('Corrected Master/Circle anomalies stay removed; annotated CB3 remains readable source, not a rejected boolean',()=>{
 const m=decks.find(d=>d.deckId==='DECK_ROHEN_MTR1'),c=decks.find(d=>d.deckId==='DECK_ROHEN_MGC1'),q=(d,id)=>d.composition.find(x=>x.id===id)?.quantity||0;assert.equal(q(m,'H000033'),0);assert.equal(q(m,'R000011'),2);assert.equal(q(c,'S000017'),1);assert.equal(q(c,'H000027'),1);assert.equal(c.favors,true);assert.match(c.favorsSource,/^OUI \(/);assert.match(c.favorsSource,/PRST000006/);assert.match(c.favorsSource,/S000050/);assert.equal(c.issues.some(i=>i.code==='UNKNOWN_FAVORS'),false);
});
test('Ordinary openings have 5/6 cards without a bonus; shuffling consumes only the supplied game RNG',()=>{
 for(const deck of decks.filter(d=>d.difficulty!=='circle'))for(const first of [true,false]){const before=structuredClone(deck),a=make(deck,{first}),b=make(deck,{first});assert.deepEqual(deck,before);assert.deepEqual(a,b);assert.equal(a.hand.length,first?5:6);assert.equal(a.hand.length+a.drawPile.length,60);assert.equal(new Set([...a.hand,...a.drawPile].map(c=>c.occurrenceId)).size,60);assert.equal(a.audit.bonus,null);assert.deepEqual(a.audit.before,a.audit.after);assert.deepEqual(a.audit.substitutions,[]);}
});
test('MGC arrangements conserve all physical occurrences and guarantee Reserve plus a Favor in the first 20 remaining draws',()=>{
 const deck=decks.find(d=>d.deckId==='DECK_ROHEN_MGC1');for(const first of [true,false])for(let seed=1;seed<=100;seed++){const opening=make(deck,{first,random:seededRandom(seed)}),all=[...opening.hand,...opening.drawPile];assert.ok(count(opening.hand,'R000032')>=1);assert.equal(count(all,'R000032'),2);assert.equal(count(opening.hand,'PRST000006'),0);assert.equal(count(all,'PRST000006'),1);assert.ok(opening.audit.favorRemainingPosition>=1&&opening.audit.favorRemainingPosition<=20);assert.equal(new Set(all.map(c=>c.occurrenceId)).size,60);assert.deepEqual([...opening.audit.before.map(c=>c.occurrenceId)].sort(),[...all.map(c=>c.occurrenceId)].sort());assert.equal(opening.hand.length,first?5:6);}
});
test('Favors-off substitutes exactly one existing composition entry before distribution, keeps 60 and drops only the favor-order rule',()=>{
 const deck=decks.find(d=>d.deckId==='DECK_ROHEN_MGC1'),before=structuredClone(deck);for(const first of [true,false])for(let seed=1;seed<=50;seed++){const a=make(deck,{favors:false,first,random:seededRandom(seed)}),all=[...a.hand,...a.drawPile];assert.equal(all.length,60);assert.equal(count(all,'PRST000006'),0);assert.equal(count(all,'S000050'),1);assert.equal(count(all,'R000032'),2);assert.ok(count(a.hand,'R000032')>=1);assert.equal(a.audit.favorRemainingPosition,null);assert.deepEqual(a.audit.substitutions,[{replaceId:'PRST000006',replacementId:'S000050',quantity:1}]);}assert.deepEqual(deck,before);
});
test('No bonus leaks to a human, another difficulty/deck or an unspecified Campaign context',()=>{
 const deck=decks.find(d=>d.deckId==='DECK_ROHEN_MGC1');for(const context of [{mode:'solo',difficulty:'circle',controller:'human'},{mode:'solo',difficulty:'master',controller:'computer'},{mode:'campaign',difficulty:'circle',controller:'computer'}]){assert.equal(deckBonuses(deck.deckId,context),null);assert.throws(()=>make(deck,{context}));}assert.equal(deckBonuses('FUTURE_CIRCLE_DECK',{mode:'solo',difficulty:'circle',controller:'computer'}),null);
 const other={...deck,deckId:'FUTURE_CIRCLE_DECK'};assert.throws(()=>make(other),/SPECIAL_SUPPLY_CONTEXT_FORBIDDEN/);
});
