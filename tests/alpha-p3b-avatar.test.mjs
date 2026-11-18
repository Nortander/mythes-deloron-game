import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createProfilesService,emptyState,validateState,ProfileError} from '../code/profiles-core.js';
import {PROFILE_AVATARS,profileAvatar} from '../code/profile-avatar.js';
const initial=JSON.parse(fs.readFileSync(new URL('../code/initial-collection.v1.json',import.meta.url)));
test('P3B avatar : départ réussi identifié, campagne/annulation exclues, profil capturé et conservation',async()=>{
 let state=emptyState(),writes=0;const storage={load:async()=>structuredClone(state),update:async(change,revision)=>{if(revision!==state.revision&&revision!==undefined)throw new ProfileError('STALE_STATE');const next=change(structuredClone(state));next.revision=state.revision+1;validateState(next);state=structuredClone(next);writes++;return next;},subscribe(){},close(){}};
 const service=createProfilesService(storage,initial);let s=await service.createFirstProfile('A'),a=s.activeProfileId;s=await service.createProfile('B',s.revision);const b=s.profiles[1].profileId,before=structuredClone(s),beforeWrites=writes;
 assert.equal(profileAvatar(s.profiles[0]).reason,'no-history');assert(!Object.hasOwn(s.profiles[0],'lastNonCampaignAvatarId'));
 for(const e of [{mode:'solo',started:false},{mode:'campaign',started:true},{mode:'test',started:true}]){s=await service.recordStartedNonCampaignMatch({profileId:a,deckId:'fixture-deck-a',avatarId:'AV000002',...e},s.revision);assert.deepEqual(s,before);}
 assert.equal(writes,beforeWrites);
 s=await service.recordStartedNonCampaignMatch({profileId:a,deckId:'fixture-deck-a',avatarId:'AV000002',mode:'solo',started:true},s.revision);assert.equal(s.profiles[0].lastNonCampaignAvatarId,'AV000002');assert.equal(profileAvatar(s.profiles[0]).name,'Le Sombre');
 const recorded=structuredClone(s);await assert.rejects(service.recordStartedNonCampaignMatch({profileId:b,deckId:'b',avatarId:'AV000001',mode:'multiplayer',started:true},s.revision),e=>e.code==='STALE_STATE');assert.deepEqual(await storage.load(),recorded);
 await assert.rejects(service.recordStartedNonCampaignMatch({profileId:a,deckId:'a',avatarId:'AV000001',mode:'solo',started:true},s.revision-1),e=>e.code==='STALE_STATE');
 s=await service.selectProfile(b,s.revision);s=await service.recordStartedNonCampaignMatch({profileId:b,deckId:'fixture-deck-b',avatarId:'AV000001',mode:'multiplayer',started:true},s.revision);
 assert.equal(s.profiles[0].lastNonCampaignAvatarId,'AV000002');assert.equal(s.profiles[1].lastNonCampaignAvatarId,'AV000001');
 for(let i=0;i<2;i++)assert.deepEqual({...s.profiles[i],lastNonCampaignAvatarId:undefined},{...before.profiles[i],lastNonCampaignAvatarId:undefined});
 const unknown={...s.profiles[0],lastNonCampaignAvatarId:'AV999999'},copy=structuredClone(unknown);assert.equal(profileAvatar(unknown).reason,'unknown-avatar');assert.deepEqual(unknown,copy);
 assert.throws(()=>service.recordStartedNonCampaignMatch({profileId:b,deckId:'',avatarId:'AV000001',mode:'solo',started:true},s.revision),e=>e.code==='INVALID_MATCH_REFERENCE');
 for(const [id,avatar]of Object.entries(PROFILE_AVATARS)){assert.match(id,/^AV\d{6}$/);assert(fs.existsSync(new URL(avatar.src,new URL('../code/profile-avatar.js',import.meta.url))));}
 assert.equal(Object.keys(PROFILE_AVATARS).length,14);
});
