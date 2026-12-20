import {CAMPAIGNS} from './campaign-definitions.js';
import {settleCampaignSession,saveCampaignRecord,campaignRecord} from './campaign-model.js';
const campaign=CAMPAIGNS[0];
// One source for the Collection wording AND the stable native result condition.
export const AVATAR_UNLOCKS=Object.freeze(Array.from({length:12},(_,i)=>Object.freeze({avatarId:'AV'+String(i+3).padStart(6,'0'),chapterNumber:12+4*i,campaignId:campaign.id,chapterId:campaign.chapters[11+4*i].id})));
export function avatarUnlockText(id){const rule=AVATAR_UNLOCKS.find(r=>r.avatarId===id);return rule?`Terminer le chapitre ${rule.chapterNumber} de la campagne “La guerre de la Convocation”`:null;}
export function settleCampaignProfile({profile,definition,result}){
 const progress=campaignRecord(profile,definition),settled=settleCampaignSession({definition,progress,profileId:profile.profileId,result});
 let next=saveCampaignRecord(profile,definition,settled.progress);
 const source=progress.sessions[result.sessionId],normal=definition.fixture!==true&&source?.configuration?.fixture!==true;
 const rule=normal&&!settled.duplicate&&settled.receipt.firstWin&&settled.receipt.outcome==='win'&&AVATAR_UNLOCKS.find(r=>r.campaignId===definition.id&&r.chapterId===settled.receipt.chapterId);
 const granted=rule&&!next.avatars.includes(rule.avatarId)?rule.avatarId:null;
 if(granted)next={...next,avatars:[...next.avatars,granted]};
 return{...settled,profile:next,granted};
}
