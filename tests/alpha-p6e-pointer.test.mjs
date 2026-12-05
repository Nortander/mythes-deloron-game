import test from 'node:test';
import assert from 'node:assert/strict';
import {createPointerLeg,pointerAppearance} from '../code/novice-pointer.js';
import {cursorValue} from '../code/interface-cursor.js';
test('Pointer travels through visible intermediate coordinates and arrives at its real support',()=>{
 const leg=createPointerLeg({x:0,y:0},{x:900,y:450},450,0),samples=[];
 for(let t=0;t<=460;t+=20)samples.push(leg(t,{x:900,y:450}));
 assert(samples.filter(s=>s.point.x>0&&s.point.x<900).length>=15);
 assert.equal(samples.at(-1).done,true);assert.deepEqual(samples.at(-1).point,{x:900,y:450});
});
test('A moved target retargets from the actual current point without a resize jump',()=>{
 const leg=createPointerLeg({x:100,y:100},{x:900,y:600},450,0);
 let current;for(let t=0;t<=200;t+=20)current=leg(t,{x:900,y:600});
 const moved=leg(220,{x:600,y:300});assert.deepEqual(moved.point,current.point);
 let end;for(let t=240;t<=800;t+=20)end=leg(t,{x:600,y:300});
 assert(end.done);assert.deepEqual(end.point,{x:600,y:300});
});
test('A suspended frame cannot teleport across the complete trajectory',()=>{
 const leg=createPointerLeg({x:0,y:0},{x:1000,y:0},450,0);
 assert(leg(5000,{x:1000,y:0}).point.x<30);
});
test('AI recoloring preserves the native shared geometry and exact hotspot at both sizes',()=>{
 for(const level of [5,10]){
  const a=pointerAppearance(level),original=decodeURIComponent(cursorValue(level).match(/^url\("([^"]+)"\)/)[1]),derived=decodeURIComponent(a.src);
  assert(original.includes('#fff0ce'));assert(derived.includes('#9c2635'));assert(!derived.includes('#fff0ce'));
  assert.equal(derived.replaceAll('#9c2635','#fff0ce').replaceAll('#f0aa91','#201809').replaceAll('#db6258','#c8a84b'),original);
  assert.equal(a.width,16+(level-1)*4);assert.equal(a.height,Math.round(a.width*4/3));assert.equal(a.hotX,Math.round(a.width/8));assert.equal(a.hotY,Math.round(a.width/12));
 }
});
