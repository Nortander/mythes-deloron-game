import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('code/partie-test-1.html','utf8');
const start=html.indexOf('async function resolveP8DRampantDamageEffect(');
const source=html.slice(start,html.indexOf('async function resolveBatch06CombatDamageDealtEffects(',start));
function fixture({disease=0,immune=false,active=true}={}){
 const attacker={dataset:{id:'B000018',player:'player1'}},target={isConnected:true,dataset:{player:'player2',...(disease?{batch06Disease:String(disease)}:{})}},events=[],pulses=[];
 const context=vm.createContext({playerState:key=>({key}),canResolveServantAbility:()=>active,canAffectTarget:()=>!immune,syncBatch06DiseaseCounter(){},pulseBatch03Ability:(...args)=>pulses.push(args),targetSummary:fc=>({...fc.dataset}),recordCollectionBatch06Event:(...args)=>events.push(args),batch05VisualDelay:async()=>{}});
 vm.runInContext(source,context);return{attacker,target,events,pulses,apply:extra=>context.resolveP8DRampantDamageEffect(attacker,target,{damageDealt:2,...extra})};
}
test('Rampant starts Pestilence at one on actual damage, then increases an existing infection by one',async()=>{const f=fixture();await f.apply();assert.equal(f.target.dataset.batch06Disease,'1');await f.apply();assert.equal(f.target.dataset.batch06Disease,'2');assert.equal(f.target.dataset.batch06DiseaseSourceCardId,'B000018');assert.equal(f.events.length,2);});
test('Rampant strengthens the current disease damage rather than resetting it',async()=>{const f=fixture({disease:7});await f.apply({phase:'counter'});assert.equal(f.target.dataset.batch06Disease,'8');assert.equal(f.events[0][1].phase,'counter');});
for(const options of[{immune:true},{active:false}])test('Rampant blocked ability creates neither infection nor success pulse: '+JSON.stringify(options),async()=>{const f=fixture(options);await f.apply();assert.equal(f.target.dataset.batch06Disease,undefined);assert.equal(f.pulses.length,0);assert.equal(f.events.length,0);});
test('zero damage, dead or allied target do not acquire Pestilence',async()=>{const f=fixture();await f.apply({damageDealt:0});await f.apply({targetDied:true});f.target.dataset.player='player1';await f.apply();assert.equal(f.events.length,0);});