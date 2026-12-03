import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const sandbox={AbortController,DOMException,setTimeout,clearTimeout,performance};vm.runInNewContext(fs.readFileSync('code/alpha-p6-presentation-core.js','utf8'),sandbox);const{createQueue}=sandbox.AlphaP6PresentationCore;
test('Presentations are serialized and a child scheduled during a callback belongs to drain',async()=>{
 const order=[],trace=[],q=createQueue({sleep:async()=>{},onEvent:e=>trace.push(e)});
 q.enqueue('first',async c=>{order.push('first:start');await c.wait(500);c.commit(()=>order.push('first:commit'));q.enqueue('child',async()=>order.push('child'));});
 q.enqueue('second',async()=>order.push('second'));await q.drain();
 assert.deepEqual(order,['first:start','first:commit','second','child']);assert.equal(q.busy,false);assert.equal(trace.filter(e=>e.phase==='start').length,3);
});
test('Reset cancels pending and running work and prevents a delayed old-game commit',async()=>{
 let release;const gate=new Promise(r=>release=r),commits=[],q=createQueue({sleep:()=>gate});
 const old=q.enqueue('old',async c=>{await c.wait(600);c.commit(()=>commits.push('old'));});await Promise.resolve();q.reset('scenario-changed');
 q.enqueue('new',async c=>c.commit(()=>commits.push('new')));release();await assert.rejects(old,e=>e.name==='AbortError');await q.drain();assert.deepEqual(commits,['new']);assert.equal(q.pending,0);
});
test('A genuine presentation error stays visible and cancels subsequent unsafe commits',async()=>{
 const events=[],commits=[],q=createQueue({onEvent:e=>events.push(e)});const first=q.enqueue('fault',async()=>{throw Error('real failure');});q.enqueue('must-stop',async c=>c.commit(()=>commits.push('bad')));
 await assert.rejects(first,/real failure/);await assert.rejects(q.drain(),/real failure/);assert.deepEqual(commits,[]);assert.equal(events.filter(e=>e.phase==='error').length,1);q.reset();await q.enqueue('recovered',async c=>c.commit(()=>commits.push('new game')));assert.deepEqual(commits,['new game']);
});
