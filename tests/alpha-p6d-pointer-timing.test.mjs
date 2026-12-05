import test from 'node:test';import assert from 'node:assert/strict';import '../code/alpha-p6-presentation-core.js';
const {createCadence}=globalThis.AlphaP6PresentationCore;
test('The decorative gesture shares the cadence window and cannot shorten its strict minimum',async()=>{
 let time=0,finishDelay,finishGesture,ended=false,visualBudget;
 const cadence=createCadence({random:()=>0,now:()=>time,sleep:ms=>new Promise(r=>{assert.equal(ms,1000);finishDelay=r;})});
 const task=cadence.wait(null,{},1,({duration})=>new Promise(r=>{visualBudget=duration;finishGesture=r;})).then(()=>ended=true);
 assert.equal(visualBudget,1000);finishGesture();await Promise.resolve();assert.equal(ended,false);
 time=1000;finishDelay();await task;assert(ended);
});
test('A failed or cancelled gesture cancels the paired cadence task',async()=>{
 let cancelled=false;
 const cadence=createCadence({random:()=>1,sleep:(ms,signal)=>new Promise((resolve,reject)=>{signal.addEventListener('abort',()=>{cancelled=true;reject(new DOMException('cancelled','AbortError'));},{once:true});})});
 await assert.rejects(cadence.wait(null,{},1,async()=>{throw Error('visual failure');}),/visual failure/);assert(cancelled);
 const controller=new AbortController();let gestureCancelled=false;
 const run=createCadence({random:()=>0}).wait(controller.signal,{},1,({signal})=>new Promise((r,reject)=>{signal.addEventListener('abort',()=>{gestureCancelled=true;reject(new DOMException('cancelled','AbortError'));},{once:true});}));
 controller.abort();await assert.rejects(run,{name:'AbortError'});assert(gestureCancelled);
});
