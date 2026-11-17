import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DEFAULT_SETTINGS,settingsView,effectiveMusicVolume,validStoredSettings} from '../code/settings-model.js';
import {createProfilesService,emptyState,validateState,ProfileError} from '../code/profiles-core.js';
const initial=JSON.parse(fs.readFileSync(new URL('../code/initial-collection.v1.json',import.meta.url)));
function fixture(){let state=emptyState();return {load:async()=>structuredClone(state),update:async(change,rev)=>{if(rev!==undefined&&state.revision!==rev)throw new ProfileError('STALE_STATE');const next=change(structuredClone(state));next.revision=state.revision+1;validateState(next);state=structuredClone(next);return next;},subscribe(){},close(){}};}
test('P3 anciens réglages sans migration, défauts et volume effectif distinct',()=>{
  const old={musicVolume:61,unknownFutureSetting:'conservé'},copy=structuredClone(old);
  assert(validStoredSettings(old));const view=settingsView(old);assert.equal(view.musicVolume,61);assert.deepEqual(old,copy);assert.equal(view.unknownFutureSetting,'conservé');
  assert.equal(effectiveMusicVolume({...view,masterVolume:50}),30.5);assert.equal(effectiveMusicVolume({...view,musicEnabled:false}),0);
  for(const bad of [{musicVolume:35,gamma:101},{musicVolume:35,animationDurationMs:.5},{musicVolume:35,cursorSize:0},{musicVolume:35,turnSeconds:15},{musicVolume:35,musicEnabled:'yes'}])assert(!validStoredSettings(bad));
});
test('P3 sauvegarde/isolation, suppression non active et protection actif/dernier',async()=>{
  const store=fixture(),service=createProfilesService(store,initial);let s=await service.createFirstProfile('A');const a=s.activeProfileId;
  s=await service.createProfile('B',s.revision);const b=s.profiles[1].profileId;assert.equal(s.activeProfileId,a);
  const grant=structuredClone(s.profiles.map(p=>({id:p.profileId,cards:p.cards,avatars:p.avatars,backs:p.backs,grant:p.initialGrant})));
  s=await service.saveSettings(a,{...DEFAULT_SETTINGS,musicVolume:61,masterVolume:50,difficulty:'adept'},s.revision);
  s=await service.selectProfile(b,s.revision);assert.equal(settingsView(s.profiles[1].settings).masterVolume,100);
  await assert.rejects(service.saveSettings(a,DEFAULT_SETTINGS,s.revision),e=>e.code==='STALE_STATE');
  await assert.rejects(service.deleteProfile(b,s.revision),e=>e.code==='PROTECTED_PROFILE');
  const before=await store.load();await assert.rejects(service.deleteProfile(a,s.revision-1),e=>e.code==='STALE_STATE');assert.deepEqual(await store.load(),before);
  assert.deepEqual(s.profiles.map(p=>({id:p.profileId,cards:p.cards,avatars:p.avatars,backs:p.backs,grant:p.initialGrant})),grant);
  s=await service.deleteProfile(a,s.revision);assert.equal(s.profiles.length,1);assert.equal(s.activeProfileId,b);assert.deepEqual(s.profiles[0].cards,initial.cards);
  await assert.rejects(service.deleteProfile(b,s.revision),e=>e.code==='PROTECTED_PROFILE');
});
