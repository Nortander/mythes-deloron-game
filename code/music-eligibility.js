// Explicit context; no URL/title inference and no future campaign screen.
export const CONVOCATION_CAMPAIGN='guerre-de-la-convocation';
export function eligibleMatchMusic(tracks,{mode='solo',campaignId=null}={}){return tracks.filter(track=>track.role==='match'||track.role==='campaign'&&mode==='campaign'&&campaignId===CONVOCATION_CAMPAIGN&&track.campaignId===campaignId);}
