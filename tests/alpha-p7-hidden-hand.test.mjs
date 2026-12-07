import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('code/partie-test-1.html','utf8'),start=html.indexOf('function renderPlayerHand(player,'),end=html.indexOf('\nfunction renderHand(player,',start);
assert.ok(start>0&&end>start);
test('The native hidden-hand projector preserves opaque identities so committing one duplicate removes its exact back',()=>{
 const p={key:'player2',position:'top',back:'../assets/dos/BACK.png',hand:['H000018','H000018','S000004'],batch03HandOccurrences:['match:ai:1','match:ai:2','match:ai:3']};
 const hand={dataset:{},children:[],classList:{toggle(){},add(){}},appendChild(n){this.children.push(n);n.remove=()=>this.children.splice(this.children.indexOf(n),1);},querySelector(selector){const id=selector.match(/data-hand-occurrence="([^"]+)"/)?.[1];return this.children.find(n=>n.dataset.handOccurrence===id)||null;}};
 const route=[];const context=vm.createContext({window:{AlphaP7Solo:{localPlayerKey:'player1'}},currentPlayer:'player2',playerState:x=>x,qs:()=>hand,playerZoneSelector:()=>'.hand',playerHand:x=>x.hand,ensureBatch03HandOccurrences:x=>x.batch03HandOccurrences,batch03HandOccurrenceAt:(x,i)=>x.batch03HandOccurrences[i],batch15AHandVisibility:()=>({all:false,occurrences:new Set()}),getHandCapacityStatus:()=>({full:false}),hideHandCardPreview(){},clearHandProjection:x=>{x.children=[];},document:{createElement:()=>({dataset:{},style:{},classList:{add(){},toggle(){}}})},markCanonicalHandNode:(node,player,token,kind,id)=>{node.dataset.player=player.key;route.push({kind,id});},traceHandMutation(){},setTimeout:f=>f(),applyArc(){},auditHandProjection:()=>({})});
 vm.runInContext('let handProjectionSequence=0;\n'+html.slice(start,end),context);
 context.renderPlayerHand(p,{faceUp:true});
 assert.equal(hand.dataset.handVisibility,'back');assert.deepEqual(hand.children.map(n=>n.dataset.handOccurrence),p.batch03HandOccurrences);
 assert.ok(hand.children.every(n=>n.className==='hc-back'&&!n.dataset.id&&!n.innerHTML.includes('H000018')&&!n.innerHTML.includes('S000004')));
 assert.ok(route.every(r=>r.kind==='back'&&r.id===undefined));
 hand.querySelector('[data-hand-occurrence="match:ai:2"]').remove();
 assert.deepEqual(hand.children.map(n=>n.dataset.handOccurrence),['match:ai:1','match:ai:3']);
});