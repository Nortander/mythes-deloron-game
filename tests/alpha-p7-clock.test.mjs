import test from 'node:test';
import assert from 'node:assert/strict';
import {createSoloTurnClock,SOLO_TURN_SECONDS} from '../code/solo-turn-clock.js';
const id={matchId:'isolated-clock-match',turnId:1,actor:'human'};
function fixture(seconds=30){let t=0;const expired=[],timers=new Map();let sequence=0;const clock=createSoloTurnClock({now:()=>t,onExpire:x=>expired.push(x),setTimer:(fn,ms)=>{const key=++sequence;timers.set(key,{fn,at:t+ms});return key;},clearTimer:key=>timers.delete(key)});clock.begin({...id,seconds});return{clock,expired,timers,advance(ms){t+=ms;},fire(){for(const[k,v]of [...timers])if(v.at<=t){timers.delete(k);v.fn();}}};}
test('CHR-01/02: all saved Solo durations, including unlimited, use the configured budget',()=>{
 for(const seconds of SOLO_TURN_SECONDS){const f=fixture(seconds);f.advance(90000);assert.equal(f.clock.snapshot().phase,'initializing');f.clock.ready(id);f.advance(1250);const s=f.clock.tick();assert.equal(s.timed,seconds!==0);assert.equal(s.remainingMs,seconds?(seconds*1000-1250):null);assert.equal(s.seconds,seconds?Math.ceil(seconds-1.25):null);if(!seconds){f.advance(1e8);f.fire();assert.equal(f.clock.canAct(id),true);assert.equal(f.expired.length,0);assert.equal(f.timers.size,0);}}
});
test('CHR-04: no time is spent during draw/start effects, even with overlapping blockers',()=>{
 const f=fixture(),a=f.clock.suspend('start-draw',id),b=f.clock.suspend('start-effects',id);f.advance(55000);a();f.clock.ready(id);f.advance(12345);assert.equal(f.clock.tick().remainingMs,30000);b();f.advance(321);assert.equal(f.clock.tick().remainingMs,29679);
});
test('CHR-06/08/29: overlapping blockers preserve the exact fractional budget until the last release',()=>{
 const f=fixture();f.clock.ready(id);f.advance(1234.5);const a=f.clock.suspend('resolution',id),b=f.clock.suspend('choice',id);f.advance(99999);a();f.advance(9876);assert.equal(f.clock.tick().remainingMs,28765.5);assert.equal(f.clock.canAct(id),false);b();assert.equal(b(),false);f.advance(265.5);assert.equal(f.clock.tick().remainingMs,28500);
});
test('CHR-09/10: a minimized/reopened Solo choice stays paused through an entire chained resolution',()=>{
 const f=fixture();f.clock.ready(id);f.advance(400);const resolution=f.clock.suspend('card-resolution',id),choice=f.clock.suspend('functional-choice',id);f.advance(120000);assert.equal(f.clock.tick().remainingMs,29600);choice();const nextChoice=f.clock.suspend('next-functional-choice',id);f.advance(120000);assert.equal(f.clock.tick().remainingMs,29600);nextChoice();assert.equal(f.clock.canAct(id),false);resolution();assert.equal(f.clock.canAct(id),true);
});
test('CHR-07: AI thinking and decorative gestures consume the same ordinary action budget',()=>{
 const f=fixture();f.clock.ready(id);f.advance(2500);assert.equal(f.clock.tick().remainingMs,27500);f.advance(900);assert.equal(f.clock.tick().remainingMs,26600);assert.equal(f.clock.canAct(id),true);
});
test('CHR-18/24: delayed callbacks and a simultaneous end click can accept only one transition',()=>{
 const f=fixture();f.clock.ready(id);f.advance(30500);assert.equal(f.clock.canAct(id),false);assert.equal(f.expired.length,1);assert.equal(f.clock.finishTurn(id),false);assert.equal(f.clock.finishTurn(id,{expired:true}),true);assert.equal(f.clock.finishTurn(id,{expired:true}),false);f.fire();f.clock.tick();assert.equal(f.expired.length,1);assert.equal(f.clock.snapshot().remainingMs,0);
});
test('CHR-23: an accepted voluntary end stops immediately before end effects and the next start',()=>{
 const f=fixture();f.clock.ready(id);f.advance(999);assert.equal(f.clock.finishTurn(id),true);f.advance(1e6);f.fire();assert.equal(f.clock.snapshot().remainingMs,29001);assert.equal(f.expired.length,0);const next={...id,turnId:2,actor:'computer'};f.clock.begin({...next,seconds:45});f.advance(10000);assert.equal(f.clock.tick().remainingMs,45000);f.clock.ready(next);f.advance(1000);assert.equal(f.clock.tick().remainingMs,44000);
});
test('A command accepted just before the deadline completes its blocking choice; a later command is refused',()=>{
 const f=fixture();f.clock.ready(id);f.advance(29999);const action=f.clock.acquireAction(id);assert.ok(action);assert.equal(f.clock.acquireAction(id),null);const choice=f.clock.suspend('command-target',id);f.advance(1e6);assert.equal(f.expired.length,0);assert.equal(f.clock.tick().remainingMs,1);choice();assert.equal(f.clock.finishTurn(id),false);assert.equal(action.release(),true);assert.equal(action.release(),false);f.advance(2);assert.equal(f.clock.acquireAction(id),null);assert.equal(f.expired.length,1);
});
test('Stale turn callbacks, leases and blocker releases cannot change a new match/actor budget',()=>{
 const f=fixture();f.clock.ready(id);const action=f.clock.acquireAction(id),release=f.clock.suspend('old-choice',id);const next={matchId:'new-match',turnId:1,actor:'computer'};f.clock.begin({...next,seconds:60});f.clock.ready(next);f.advance(500);assert.equal(action.release(),false);assert.equal(release(),false);assert.equal(f.clock.ready(id),false);assert.equal(f.clock.finishTurn(id),false);assert.equal(f.clock.canAct(id),false);assert.equal(f.clock.tick().remainingMs,59500);assert.equal(f.clock.canAct(next),true);
});
test('CHR-28: a match ending at the deadline cancels timers without requesting a new turn',()=>{
 const f=fixture();f.clock.ready(id);const late=[...f.timers.values()][0].fn;f.advance(30001);f.clock.stop('victory');late();f.fire();f.advance(1e5);assert.equal(f.clock.tick().phase,'stopped');assert.equal(f.clock.canAct(id),false);assert.equal(f.expired.length,0);assert.equal(f.timers.size,0);
});
test('Malformed identities and unsupported durations are rejected instead of creating a hidden rule',()=>{
 const f=fixture();for(const seconds of [-1,1,29,31,Infinity,NaN])assert.throws(()=>f.clock.begin({...id,seconds}),/INVALID_TURN_CLOCK_INPUT/);assert.throws(()=>f.clock.begin({...id,matchId:'',seconds:30}),/INVALID_TURN_CLOCK_INPUT/);assert.throws(()=>f.clock.suspend('',id),/MISSING_CLOCK_BLOCK_REASON/);
});
