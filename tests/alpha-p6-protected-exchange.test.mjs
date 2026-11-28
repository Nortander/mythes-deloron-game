import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../code/alpha-p6-protected-exchange.js';
const hand=(cards,prefix)=>({hand:[...cards],batch03HandOccurrences:cards.map((_,i)=>prefix+i)});
test('protected Rings keep physical identity through exchange and exact restoration, including overflow',()=>{
 const a=hand(['S000069','S000069','H000001'],'a'),b=hand(Array(10).fill('H000002'),'b'),before=structuredClone([a,b]);
 const result=AlphaP6ProtectedExchange.exchange(a,b);assert.deepEqual(result.sizes,[12,1]);assert.deepEqual(a.batch03HandOccurrences.slice(0,2),['a0','a1']);assert(!b.hand.includes('S000069'));
 AlphaP6ProtectedExchange.exchange(a,b);assert.deepEqual([a,b],before);
});
test('a Ring acquired during exchange stays with its new owner at restoration',()=>{
 const a=hand(['S000069','H000001'],'a'),b=hand(['H000002'],'b');AlphaP6ProtectedExchange.exchange(a,b);
 b.hand.push('S000069');b.batch03HandOccurrences.push('gift');AlphaP6ProtectedExchange.exchange(a,b);
 assert.deepEqual(a.hand,['S000069','H000001']);assert.deepEqual(b.hand,['H000002','S000069']);assert.equal(b.batch03HandOccurrences.at(-1),'gift');
});
test('ordinary hands exchange unchanged; invalid identity alignment rejects before mutation',()=>{
 const a=hand(['H000001'],'a'),b=hand(['H000002','H000003'],'b');AlphaP6ProtectedExchange.exchange(a,b);assert.deepEqual(a.hand,['H000002','H000003']);assert.deepEqual(b.hand,['H000001']);
 const before=structuredClone([a,b]);b.batch03HandOccurrences=[];assert.throws(()=>AlphaP6ProtectedExchange.exchange(a,b));assert.deepEqual(a,before[0]);
});
