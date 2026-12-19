import {activeProfile} from './profiles-core.js';
import {campaignRecord,saveCampaignRecord} from './campaign-model.js';
// Uses the same atomic revision boundary as every other profile operation.
export function campaignStorage(storage,definition,profileId){return{async load(){const state=await storage.load(),profile=activeProfile(state);if(profile?.profileId!==profileId)throw Error('CAMPAIGN_PROFILE_CHANGED');return campaignRecord(profile,definition);},async update(change){return storage.update(state=>{const profile=activeProfile(state);if(profile?.profileId!==profileId)throw Error('CAMPAIGN_PROFILE_CHANGED');const next=saveCampaignRecord(profile,definition,change(campaignRecord(profile,definition)));state.profiles[state.profiles.indexOf(profile)]=next;return state;});}};}
