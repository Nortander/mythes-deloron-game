// Pure progression + validated result contracts. No DOM, randomness, rewards or storage side effects.
const fail=code=>{throw Object.assign(Error(code),{code});};
const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
const unique=v=>Array.isArray(v)&&new Set(v).size===v.length&&v.every(s=>typeof s==='string'&&s.length>0);
export function validateCampaignStorage(value){
 if(value===undefined)return;
 if(!record(value)||value.version!==1||!record(value.campaigns))fail('INVALID_CAMPAIGN_STORAGE');
 for(const c of Object.values(value.campaigns)){
  if(!record(c)||!unique(c.completed)||!record(c.receipts)||!record(c.sessions)||!record(c.view)||typeof c.view.expanded!=='boolean'||(c.view.selected!==null&&typeof c.view.selected!=='string'))fail('INVALID_CAMPAIGN_STORAGE');
  for(const[id,s]of Object.entries(c.sessions))if(!record(s)||s.sessionId!==id||typeof s.profileId!=='string'||typeof s.campaignId!=='string'||typeof s.chapterId!=='string'||!['prepared','started','finished','abandoned'].includes(s.status))fail('INVALID_CAMPAIGN_STORAGE');
  for(const[id,r]of Object.entries(c.receipts))if(!record(r)||r.sessionId!==id||typeof r.chapterId!=='string'||!['win','loss','draw'].includes(r.outcome)||typeof r.firstWin!=='boolean')fail('INVALID_CAMPAIGN_STORAGE');
 }
}
export function campaignRecord(profile,definition){validateCampaignStorage(profile.campaignProgress);return structuredClone(profile.campaignProgress?.campaigns?.[definition.id]||{completed:[],sessions:{},receipts:{},view:{selected:null,expanded:true}});}
export function chapterState(definition,progress,id){const c=definition.chapters.find(c=>c.id===id);if(!c)return'absent';if(progress.completed.includes(id))return'completed';return c.requires.every(id=>progress.completed.includes(id))?'accessible':'locked';}
export function campaignView(definition,progress){const valid=definition.chapters.filter(c=>chapterState(definition,progress,c.id)!=='locked'),done=definition.chapters.filter(c=>progress.completed.includes(c.id));return{total:definition.chapters.length,count:done.length,selected:valid.some(c=>c.id===progress.view.selected)?progress.view.selected:(valid.find(c=>!progress.completed.includes(c.id))||valid.at(-1))?.id||null,expanded:progress.view.expanded};}
export function saveCampaignRecord(profile,definition,value){validateCampaignStorage({version:1,campaigns:{[definition.id]:value}});return{...profile,campaignProgress:{version:1,campaigns:{...profile.campaignProgress?.campaigns,[definition.id]:structuredClone(value)}}};}
export function selectChapter(definition,progress,id){if(chapterState(definition,progress,id)==='locked'||chapterState(definition,progress,id)==='absent')return progress;return{...progress,view:{...progress.view,selected:id}};}
export function prepareCampaignLaunch({definition,progress,profileId,chapterId,sessionId,validateConfig}){
 if(!definition.available||!profileId||!sessionId)fail('INVALID_CAMPAIGN_LAUNCH');
 if(campaignView(definition,progress).selected!==chapterId||!['accessible','completed'].includes(chapterState(definition,progress,chapterId)))fail('CAMPAIGN_CHAPTER_NOT_ACCESSIBLE');
 const chapter=definition.chapters.find(c=>c.id===chapterId);
 if(!chapter.launchConfig)fail('CAMPAIGN_CONTENT_MISSING');
 if(typeof validateConfig!=='function'||validateConfig(chapter.launchConfig)!==true)fail('INVALID_CAMPAIGN_CONFIGURATION');
 if(progress.sessions[sessionId])fail('DUPLICATE_CAMPAIGN_SESSION');
 const session={mode:'campaign',sessionId,profileId,campaignId:definition.id,chapterId,status:'prepared',configuration:structuredClone(chapter.launchConfig),returnUrl:'./campagnes.html'};
 return{session,progress:{...progress,sessions:{...progress.sessions,[sessionId]:session}}};
}
export function startCampaignSession(progress,reference){const s=progress.sessions[reference.sessionId];if(!s||s.status!=='prepared'||['profileId','campaignId','chapterId'].some(k=>s[k]!==reference[k]))fail('STALE_CAMPAIGN_SESSION');return{...progress,sessions:{...progress.sessions,[s.sessionId]:{...s,status:'started'}}};}
export function settleCampaignSession({definition,progress,profileId,result}){
 const s=progress.sessions[result?.sessionId];
 if(!s||s.profileId!==profileId||s.campaignId!==definition.id||['profileId','campaignId','chapterId'].some(k=>result[k]!==s[k]))fail('STALE_CAMPAIGN_RESULT');
 if(progress.receipts[s.sessionId])return{progress,receipt:progress.receipts[s.sessionId],duplicate:true};
 if(s.status!=='started'||!['win','loss','draw'].includes(result.outcome))fail('INVALID_CAMPAIGN_RESULT');
 const chapter=definition.chapters.find(c=>c.id===s.chapterId);if(!chapter)fail('STALE_CAMPAIGN_RESULT');
 const firstWin=result.outcome==='win'&&!progress.completed.includes(chapter.id),completed=firstWin?[...progress.completed,chapter.id]:[...progress.completed];
 const next=definition.chapters[definition.chapters.indexOf(chapter)+1];
 const receipt={sessionId:s.sessionId,chapterId:chapter.id,outcome:result.outcome,firstWin,rewardReference:result.outcome==='win'?(firstWin?chapter.rewards.first:chapter.rewards.replay):null};
 const updated={...progress,completed,sessions:{...progress.sessions,[s.sessionId]:{...s,status:'finished'}},receipts:{...progress.receipts,[s.sessionId]:receipt},view:{...progress.view,selected:firstWin&&next?next.id:chapter.id}};
 return{progress:updated,receipt,duplicate:false};
}
