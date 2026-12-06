import test from 'node:test';
import assert from 'node:assert/strict';
import {sartariusCreationPlan,lordKnightOwnBonus,chooseProducedResource,createOccurrenceBonuses} from '../code/alpha-p7-card-rules.js';
test('Sartarius covers free/full/one-slot hand and board without creating refused cards in any zone',()=>{
 for(const handFree of [0,1,2,12])for(const boardFree of [0,1,2,6])for(const sample of [0,.9]){const plan=sartariusCreationPlan({handFree,boardFree,random:()=>sample});assert.equal(plan.length,2);assert.equal(new Set(plan.map(c=>c.id)).size,2);assert.equal(plan.filter(c=>c.zone==='hand').length,Math.min(2,handFree));assert.equal(plan.filter(c=>c.zone==='board').length,Math.min(Math.max(0,2-handFree),boardFree));assert.ok(plan.every(c=>['hand','board','refused'].includes(c.zone)));}
 assert.equal(sartariusCreationPlan({handFree:1,boardFree:1,random:()=>0})[0].id,'H000042');assert.equal(sartariusCreationPlan({handFree:1,boardFree:1,random:()=>.9})[0].id,'H000043');assert.equal(sartariusCreationPlan({handFree:0,boardFree:1,random:()=>.9})[0].id,'H000043');
});
test('Only the knight own capability caps at 10/10; external aura is not consumed and gains are retained',()=>{
 const raw=20,bonus=lordKnightOwnBonus(raw);assert.deepEqual(bonus,{atk:7,pdvMax:4});assert.equal(3+bonus.atk,10);assert.equal(6+bonus.pdvMax,10);assert.equal(3+bonus.atk+1,11);assert.equal(6+bonus.pdvMax+1,11);assert.equal(raw,20);assert.deepEqual(lordKnightOwnBonus(1),{atk:1,pdvMax:1});
});
test('A multi-resource supply receives one unit in one already produced resource, using game RNG only when needed',()=>{
 const v={aria:2,lenya:1,fer:0};assert.equal(chooseProducedResource(v,()=>0),'aria');assert.equal(chooseProducedResource(v,()=>.9),'lenya');assert.deepEqual(v,{aria:2,lenya:1,fer:0});assert.equal(chooseProducedResource({aria:3},()=>{throw Error('unnecessary random');}),'aria');assert.equal(chooseProducedResource({},()=>{throw Error('unnecessary random');}),null);
});
test('Permanent properties follow one physical occurrence across aliases, never another copy of its card ID',()=>{
 const r=createOccurrenceBonuses(),first=r.ensure('first-hand','H000042'),second=r.ensure('second-hand','H000042');first.atk+=2;first.pdvMax+=4;r.alias('first-board','first-hand');r.alias('first-grave','first-board');assert.equal(r.get('first-grave'),first);assert.equal(second.atk,0);assert.equal(second.pdvMax,0);assert.throws(()=>r.alias('second-hand','first-hand'),/COLLISION/);const snapshot=r.snapshot();snapshot.entries[0].atk=99;assert.equal(first.atk,2);r.reset();assert.equal(r.get('first-hand'),null);assert.equal(r.get('first-board'),null);assert.equal(r.snapshot().generation,1);
});


test('Reserve and Rings remain physical protected occurrences during temporary hand exchange',async()=>{
 await import('../code/alpha-p6-protected-exchange.js');
 const a={hand:['R000032','S000069','H000001'],batch03HandOccurrences:['reserve','ring','human']},b={hand:['H000002'],batch03HandOccurrences:['enemy']},before=structuredClone([a,b]);
 AlphaP6ProtectedExchange.exchange(a,b,{protectedIds:['S000069','R000032']});
 assert.deepEqual(a.hand,['R000032','S000069','H000002']);assert.deepEqual(a.batch03HandOccurrences,['reserve','ring','enemy']);assert.deepEqual(b.hand,['H000001']);
 AlphaP6ProtectedExchange.exchange(a,b,{protectedIds:['S000069','R000032']});assert.deepEqual([a,b],before);
});
