import test from 'node:test';
import assert from 'node:assert/strict';
import '../code/alpha-p6-presentation-core.js';
const {createTurnGate,createCadence}=globalThis.AlphaP6PresentationCore;
test('turn gate waits for late draw announcement and automatic effects',async()=>{
 const events=[],gate=createTurnGate({epoch:1,turn:3,player:'p1'},e=>events.push(e));
 let ready=false;const pending=gate.wait().then(()=>ready=true);
 gate.mark('turn');await Promise.resolve();assert.equal(ready,false);
 gate.mark('automatic');await Promise.resolve();assert.equal(ready,false);
 gate.mark('draw');await pending;assert.equal(gate.snapshot().turn,3);assert.equal(gate.snapshot().turnAnnounced,true);assert.equal(ready,true);assert.equal(events.length,3);
});
test('explicit no-draw reason completes without inventing a draw',async()=>{
 const events=[],gate=createTurnGate({turn:1},e=>events.push(e));gate.mark('turn');gate.mark('draw',{reason:'initial-deal-no-normal-draw'});gate.mark('automatic');
 assert.equal((await gate.wait()).ready,true);assert.equal(events[1].reason,'initial-deal-no-normal-draw');
});
test('old turn and cancelled waiters never pass a new turn',async()=>{
 const gate=createTurnGate({turn:1}),controller=new AbortController(),pending=gate.wait(controller.signal);controller.abort();await assert.rejects(pending,{name:'AbortError'});
 const old=gate.wait();gate.cancel();await assert.rejects(old,{name:'AbortError'});
 assert.equal(createTurnGate({turn:2}).snapshot().ready,false);
});
test('normal cadence exact boundaries use independent test clock and RNG',async()=>{
 let time=0,calls=0;const delays=[],events=[];
 const clock=createCadence({random:()=>calls++?1:0,now:()=>time,sleep:async ms=>{delays.push(ms);time+=ms;},onEvent:e=>events.push(e)});
 assert.equal(await clock.wait(),1000);assert.equal(await clock.wait(),2500);
 assert.deepEqual(delays,[1000,2500]);assert.deepEqual(events.filter(e=>e.phase==='cadence-end').map(e=>e.elapsed),delays);
 assert.equal(calls,2);
});
test('cadence sleep is cancellable and test controls do not reuse gameplay RNG',async()=>{
 const controller=new AbortController(),cadence=createCadence({random:()=>.5});
 const pending=cadence.wait(controller.signal);controller.abort();await assert.rejects(pending,{name:'AbortError'});
 let gameCalls=0;const gameRandom=()=>++gameCalls;
 cadence.setTestControls({random:()=>0,sleep:async()=>{}});
 await cadence.wait();assert.equal(gameCalls,0);assert.equal(gameRandom(),1);
});
