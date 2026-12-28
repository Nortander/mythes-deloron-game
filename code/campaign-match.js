import {createStatisticsTracker} from './statistics-runtime.js';
import {isArtificialMatch} from './collection-progress-runtime.js';
import {CAMPAIGNS} from './campaign-definitions.js';
import {CAMPAIGN_SESSION_KEY,configuredCampaignSession} from './campaign-launch.js';
import {campaignRecord,startCampaignSession,settleCampaignSession} from './campaign-model.js';
import {campaignStorage} from './campaign-storage.js';
import {configureNativeSoloSession} from './solo-match.js';
import {installSoloNative} from './solo-native.js';
import {installSoloAvatarPassives} from './solo-avatar.js';
import {installSoloAI} from './solo-ai-controller.js';
import {openProfileStorage} from './profiles-indexeddb.js';
import {activeProfile} from './profiles-core.js';
import {eligibleMatchMusic} from './music-eligibility.js';
if(new URLSearchParams(location.search).get('mode')==='campaign'){
 let storage;try{
 const envelope=JSON.parse(sessionStorage.getItem(CAMPAIGN_SESSION_KEY)||'null'),nonce=new URLSearchParams(location.search).get('session');
 if(!envelope||envelope.launch?.sessionId!==nonce||envelope.status!=='prepared')throw Error('CAMPAIGN_SESSION_MISSING_OR_STALE');
 storage=await openProfileStorage();const profile=activeProfile(await storage.load());if(profile?.profileId!==envelope.launch.profileId)throw Error('CAMPAIGN_PROFILE_CHANGED');
 if(envelope.fixture!==true&&envelope.launch.configuration?.fixture===true||envelope.fixture===true&&envelope.launch.configuration?.fixture!==true)throw Error('INVALID_CAMPAIGN_FIXTURE_CONTEXT');
 const canonical=CAMPAIGNS.find(c=>c.id===envelope.launch.campaignId);if(!canonical?.available)throw Error('CAMPAIGN_UNAVAILABLE');
 const definition=envelope.fixture?{...canonical,chapters:canonical.chapters.map(c=>c.id===envelope.launch.chapterId?{...c,launchConfig:envelope.launch.configuration}:c)}:canonical;
 const chapter=definition.chapters.find(c=>c.id===envelope.launch.chapterId);if(!chapter?.launchConfig||JSON.stringify(chapter.launchConfig)!==JSON.stringify(envelope.launch.configuration))throw Error('STALE_CAMPAIGN_CONFIGURATION');
 const catalogue=await fetch('./collection-catalogue.json').then(r=>r.json()),session=configuredCampaignSession({launch:envelope.launch,profile,catalogue,seed:envelope.seed});
 let progress=envelope.fixture?envelope.progress:await campaignStorage(storage,definition,profile.profileId).load();
 const registered=progress.sessions[nonce];if(!registered||JSON.stringify(registered)!==JSON.stringify(envelope.launch))throw Error('UNREGISTERED_CAMPAIGN_SESSION');
 const options=configureNativeSoloSession(session,catalogue);SCENARIOS.solo.label=envelope.fixture?'RECETTE ISOLÉE — combat de raccordement Campagnes':'Campagne — '+definition.name;
 installSoloAvatarPassives();
 const manifest=await fetch('./music-manifest.v1.json').then(r=>r.json());MUSIC_TRACKS.splice(0,MUSIC_TRACKS.length,...eligibleMatchMusic(manifest.tracks,{mode:'campaign',campaignId:definition.id}).map(t=>'../'+t.file+'?v='+t.sha256.slice(0,16)));
 sessionStorage.setItem(CAMPAIGN_SESSION_KEY,JSON.stringify({...envelope,status:'initializing'}));
 const statistics=createStatisticsTracker({storage,session,catalogue,mode:'campaign',recipe:envelope.fixture||isArtificialMatch(session,location.search)});window.EloronStatisticsTracker=statistics;
 const persist=campaignStorage(storage,definition,profile.profileId),rt=installSoloNative(session,{...options,onStarted:async()=>{if(activeProfile(await storage.load())?.profileId!==profile.profileId)throw Error('CAMPAIGN_PROFILE_CHANGED');progress=startCampaignSession(progress,envelope.launch);if(!envelope.fixture)await persist.update(current=>startCampaignSession(current,envelope.launch));sessionStorage.setItem(CAMPAIGN_SESSION_KEY,JSON.stringify({...envelope,status:'started',progress}));await statistics.start();},onFinished:outcome=>statistics.finish(outcome)});
 installSoloAI(rt,session);document.body.dataset.mode='campaign';
 const style=document.createElement('style');style.textContent='[data-mode="campaign"] .scenario-picker,[data-mode="campaign"] #testResourcePanel,[data-mode="campaign"] [data-ai-review-panel]{display:none!important}';document.head.append(style);
 let resultTask=null;const nativeEnd=showEndScreen;showEndScreen=function(winner){const value=nativeEnd(winner);if(!gameOver||resultTask)return value;resultTask=(async()=>{const fresh=activeProfile(await storage.load());if(fresh?.profileId!==profile.profileId)throw Error('CAMPAIGN_PROFILE_CHANGED');const result={...session.campaignContext,outcome:!winner?'draw':playerKey(winner)==='player1'?'win':'loss'};let settled;if(envelope.fixture)settled=settleCampaignSession({definition,progress,profileId:profile.profileId,result});else settled=await persist.settle(result);progress=settled.progress;sessionStorage.setItem(CAMPAIGN_SESSION_KEY,JSON.stringify({...envelope,status:'finished',progress,receipt:settled.receipt}));window.AlphaP8CCampaignMatch.receipt=settled.receipt;})().catch(error=>{console.error('Résultat Campagnes non enregistré',error);window.AlphaP8CCampaignMatch.resultError=String(error);const note=document.createElement('p');note.setAttribute('role','alert');note.className='interface-alpha-note';note.style.cssText='position:fixed;left:25%;right:25%;top:65%;z-index:31000';note.textContent='Le résultat de campagne n’a pas pu être enregistré. La progression et les possessions existantes sont conservées.';document.body.append(note);});return value;};
 window.AlphaP8CCampaignMatch={session,fixture:envelope.fixture,receipt:null,resultError:null,get resultSettled(){return resultTask||Promise.resolve();}};
 if(envelope.fixture){const note=document.createElement('p');note.className='interface-alpha-note';note.textContent='RECETTE ISOLÉE — configuration artificielle de raccordement. Aucun chapitre canonique déclaré jouable ; aucune progression personnelle.';note.style.cssText='position:fixed;left:25%;right:25%;top:8px;z-index:9500;pointer-events:none';document.body.append(note);}
 addEventListener('pagehide',async()=>{await statistics.leave();storage?.close();},{once:true});window.AlphaP7SoloSetupResolve(true);
 }catch(error){storage?.close();const note=document.createElement('p');note.className='interface-alpha-note';note.style.cssText='position:fixed;inset:30%;z-index:30000';note.textContent='Cette partie de campagne ne peut pas démarrer. '+String(error.message);const back=document.createElement('a');back.href='./campagnes.html';back.textContent='Retour aux campagnes';note.append(document.createElement('br'),back);document.body.append(note);window.AlphaP7SoloSetupResolve(false);}
}
