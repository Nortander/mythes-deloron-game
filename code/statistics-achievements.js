import {STATISTICS_REWARDS} from './statistics-rewards.js';
import {unlockStatisticsReward} from './statistics-model.js';
import {obtainableCards,factionName,FACTIONS,campaignStatistics,bestStreak,sumCounter} from './statistics-model.js';
const max=(a,f)=>Math.max(0,...a.map(f));
const values=o=>Object.values(o||{});
export function achievementProgress(profile,catalogue,definitions,context={}){
 const s=profile.statistics,a=values(s?.matches).sort((a,b)=>a.startedAt.localeCompare(b.startedAt)||a.id.localeCompare(b.id)),classic=a.filter(m=>m.mode!=='campaign'),solo=a.filter(m=>m.mode==='solo'),wins=classic.filter(m=>m.outcome==='win'),cards=obtainableCards(catalogue),campaigns=campaignStatistics(profile,context.campaigns),base=Array.from({length:14},(_,i)=>'AV'+String(i+1).padStart(6,'0'));
 const factionOrder=[0,1,2,3,4,5,6,7,8,9,10],indices=[12,13,14,15,16,17,18,19,20,26,27];
 const campaignIds=['guerre-de-la-convocation','souffle-de-l-hiver','ombre-du-phenix'];
 const progress=new Map(),set=(i,n,target=1)=>progress.set(i,{n,target});
 for(let i=0;i<3;i++){const c=campaigns.find(c=>c.definition.id===campaignIds[i]);set(i+1,c?.completed.length||0,c?.definition.chapters.length||1);}
 set(4,new Set(profile.backs).size,10);set(5,new Set(profile.avatars).size,5);set(6,base.filter(id=>profile.avatars.includes(id)).length,14);set(7,new Set(profile.avatars).size,20);
 set(8,max(a,m=>Math.max(0,...values(m.runes))),5);set(9,sumCounter(a,'serv'),1000);set(10,sumCounter(a,'spell'),500);set(11,sumCounter(a,'sup'),150);
 indices.forEach((i,j)=>{const cs=cards.filter(c=>c.type==='Serviteur'&&factionName(c.faction)===FACTIONS[factionOrder[j]]);set(i,cs.filter(c=>(profile.cards[c.id]||0)>0).length,cs.length||1);});
 set(21,cards.filter(c=>(profile.cards[c.id]||0)>0).length,cards.length||1);set(22,sumCounter(classic,'kills'),1000);set(23,wins.some(m=>m.finalHp===1)?1:0);set(24,classic.some(m=>m.outcome==='draw')?1:0);set(25,sumCounter(a,'avatarChanges')?1:0);
 ['novice','adept','master','circle'].forEach((d,i)=>set(28+i,solo.filter(m=>m.outcome==='win'&&m.difficulty===d).length,10));
 set(32,new Set(solo.filter(m=>m.outcome==='win'&&m.difficulty==='circle'&&base.slice(1).includes(m.opponentAvatar)).map(m=>m.opponentAvatar)).size,13);
 set(33,bestStreak(classic.filter(m=>m.mode==='multiplayer'||m.difficulty==='circle')),10);set(34,max(a,m=>Math.max(0,...values(m.clones))),10);set(35,sumCounter(classic,'gate')?1:0);set(36,sumCounter(a,'druidUndead'),100);set(37,max(a,m=>m.altar),15);set(38,max(a,m=>Object.keys(m.dawn).length),7);set(39,max(a,m=>m.cold),50);
 const echo=a.find(m=>(m.counters.echoGenerated||0)>=100&&(m.counters.echoConsumed||0)>=100);set(40,echo?1:0);set(41,max(a,m=>m.healed),100);set(42,sumCounter(a,'betrayals'),10);set(43,sumCounter(a,'trollBuffs'),50);set(44,sumCounter(a,'drawn'),5000);set(45,a.some(m=>values(m.gabar).some(v=>v===4))?1:0);set(46,wins.length+(s?.legacyClassicWins||0),250);set(47,wins.length+(s?.legacyClassicWins||0),500);set(48,bestStreak(solo,'loss'),5);set(49,sumCounter(solo,'winter')?1:0);set(50,values(s?.rewards).some(r=>r.kind==='coloring')?1:0);
 return definitions.map(d=>{const i=Number(d.id.slice(2))-1,p=progress.get(i+1)||{n:0,target:1},acquired=s?.achieved?.[d.id],available=!progress.has(i+1)?false:i===1||i===2?!!campaigns.find(c=>c.definition.id===campaignIds[i])?.definition.available:i===6?catalogue.cards.filter(c=>c.type==='Avatar').length>=20:i===49?(context.coloringAvailable??STATISTICS_REWARDS.some(r=>r.kind==='coloring'))||!!p.n:true;return{...d,title:d.title.toLocaleUpperCase('fr-FR'),n:acquired?Math.max(p.n,acquired.progress?.n||p.target):p.n,target:p.target,acquired:!!acquired,available,evidence:i===39&&echo?{matchId:echo.id,generated:echo.counters.echoGenerated,consumed:echo.counters.echoConsumed}:null,pair:i===39&&acquired?acquired.pair||[{label:'Générés',n:echo?.counters.echoGenerated||100,max:100},{label:'Consommés',n:echo?.counters.echoConsumed||100,max:100}]:null};});
}
// Called inside the same transaction as a fact/possession change, never by a renderer.
export function evaluateAchievements(profile,catalogue,definitions,context={},at=new Date().toISOString()){
 if(!profile.statistics)return;for(const a of achievementProgress(profile,catalogue,definitions,context)){if(a.available&&a.n>=a.target&&!a.acquired)profile.statistics.achieved[a.id]={at,...(a.evidence?{evidence:a.evidence}:{}),progress:{n:a.n,target:a.target},...(a.id==='HF000040'?{pair:[{label:'Générés',n:100,max:100},{label:'Consommés',n:100,max:100}]}:{})};}
 for(const r of STATISTICS_REWARDS)if(profile.statistics.achieved[r.achievementId])unlockStatisticsReward(profile,{id:r.id,kind:r.kind,at,reference:r.file});
 if(Object.values(profile.statistics.rewards).some(r=>r.kind==='coloring')&&!profile.statistics.achieved.HF000050)profile.statistics.achieved.HF000050={at,progress:{n:1,target:1}};
}
export function publicAchievement(a){if(a.secret&&!a.acquired)return{id:a.id,title:a.title,description:'Succès masqué jusqu’à sa découverte',n:0,target:1,acquired:false,secret:true,available:a.available,pair:null};return{...a,n:a.secret?1:Math.min(a.n,a.target),target:a.secret?1:a.target};}
