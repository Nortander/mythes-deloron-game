import {createSoundMixer} from './sound-mixer.js';
import {createSoundRules,createUIThrottle,soundId} from './sound-rules.js';
import {openProfileStorage} from './profiles-indexeddb.js';
import {activeProfile} from './profiles-core.js';
import {settingsView} from './settings-model.js';
const manifest=await fetch('./sounds-manifest.v1.json?v=alpha-p8a-1').then(r=>{if(!r.ok)throw Error('SOUND_MANIFEST_HTTP_'+r.status);return r.json();}).catch(error=>{console.warn('Manifeste sonore indisponible : jeu conservé silencieux',error);return {sounds:[]};});
const trace=[],review=/alpha-p8|p8=/.test(location.href);let store,disposed=false;
const mixer=createSoundMixer({sounds:manifest.sounds,onDuck:v=>(window.EloronMenuBridge?.context==='menus'?window.EloronMenuBridge.setDuck(v):window.EloronMusicVolume?.setDuck(v)),stopMusic:()=>window.EloronMatchMusic?.dispose('terminal-sound'),onEvent:e=>{{trace.push(e);if(trace.length>3000)trace.shift();dispatchEvent(new CustomEvent('eloron:sound-trace',{detail:e}));}}});
const local=()=>window.AlphaP7Solo?.localPlayerKey||window.AlphaP8Game?.localOwner?.()||'player1';
const rules=createSoundRules({sounds:manifest.sounds,mixer,localOwner:local});rules.start('page:'+location.pathname+':'+performance.timeOrigin);
const throttle=createUIThrottle({read:()=>Number(sessionStorage.getItem('eloron-ui-sound-last')??-Infinity),write:t=>sessionStorage.setItem('eloron-ui-sound-last',String(t))});
function ui(category='click',detail={}){if(!throttle())return Promise.resolve({status:'filtered',reason:'ui-throttle'});return rules.emit(soundId({refusal:14,menu:18,pagination:22,click:21}[category]),{...detail,owner:local(),group:'ui'});}
const background=()=>window.EloronMenuBridge?.inactive()??(document.hidden||!document.hasFocus());
window.EloronSounds=Object.freeze({background,mixer,rules,ui,manifest,trace,localOwner:local,preview:id=>review?mixer.request({id,group:'review-preview'}):Promise.resolve({status:'filtered',reason:'review-only'})});
const visible=()=>{const inactive=background();mixer.visibility(inactive);window.EloronMatchMusic?.visibility(inactive);};document.addEventListener('visibilitychange',visible);addEventListener('focus',visible);addEventListener('blur',visible);visible();
addEventListener('pagehide',()=>{disposed=true;mixer.dispose();store?.close();document.removeEventListener('visibilitychange',visible);removeEventListener('focus',visible);removeEventListener('blur',visible);},{once:true});
try{store=await openProfileStorage();const apply=async()=>{const state=await store.load();if(!disposed)mixer.preferences(settingsView(activeProfile(state)?.settings));};await apply();if(disposed)store.close();else store.subscribe(()=>apply().catch(e=>console.warn('Préférences sonores non rechargées',e)));}catch(e){console.warn('Préférences sonores indisponibles',e);}
// Page controllers report completed actions; this listener only routes their result.
document.addEventListener('eloron:ui-result',e=>{if(e.detail?.cancelled||!e.detail)return;void ui(e.detail.success===false?'refusal':e.detail.category||'click',e.detail);});
