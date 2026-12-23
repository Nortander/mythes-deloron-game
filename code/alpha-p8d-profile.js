import {activeProfile} from './profiles-core.js';
import {AVATAR_UNLOCKS} from './avatar-unlocks.js';
const avatarIds=Array.from({length:14},(_,i)=>'AV'+String(i+1).padStart(6,'0'));
export function activateP8DReviewProfile(state,{id=crypto.randomUUID()}={}){
 const source=activeProfile(state);if(!source)throw Error('P8D_ACTIVE_PROFILE_REQUIRED');
 const existing=state.profiles.find(p=>p.p8dReviewAccess?.sourceProfileId===source.profileId||p.profileId===source.profileId&&p.p8dReviewAccess);
 if(existing){existing.avatars=[...new Set([...existing.avatars,...avatarIds])];existing.p8dReviewAccess.active=true;if(existing.p8eReviewCards)for(const[id,n]of Object.entries(existing.p8eReviewCards))existing.cards[id]=Math.max(existing.cards[id]||0,n);state.activeProfileId=existing.profileId;return state;}
 const profile=structuredClone(source);profile.profileId='recette-p8d-'+id;profile.pseudo='RECETTE P8D — avatars humains';
 if(state.profiles.some(p=>p.pseudo===profile.pseudo))profile.pseudo+=' '+String(state.profiles.length);
 profile.p8dReviewAccess={version:1,active:true,sourceProfileId:source.profileId,originalAvatarIds:[...source.avatars]};profile.avatars=[...avatarIds];
 for(const deck of profile.decks||[]){const oldId=deck.deckId;deck.profileId=profile.profileId;deck.deckId=profile.profileId+':'+oldId;if(profile.lastNonCampaignDeckId===oldId)profile.lastNonCampaignDeckId=deck.deckId;}
 state.profiles.push(profile);state.activeProfileId=profile.profileId;return state;
}
export function revokeP8DReviewAccess(state){const profile=activeProfile(state),access=profile?.p8dReviewAccess;if(!access)throw Error('P8D_REVIEW_PROFILE_REQUIRED');
 const earned=AVATAR_UNLOCKS.filter(rule=>{const progress=profile.campaignProgress?.campaigns?.[rule.campaignId];return Object.values(progress?.receipts||{}).some(receipt=>receipt.firstWin&&receipt.outcome==='win'&&receipt.chapterId===rule.chapterId&&progress.sessions[receipt.sessionId]?.configuration?.fixture!==true);}).map(r=>r.avatarId);
 profile.avatars=[...new Set([...access.originalAvatarIds,...earned])];access.active=false;return state;
}
