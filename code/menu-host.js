import {createMatchMusic} from './match-music.js';
import {openProfileStorage} from './profiles-indexeddb.js';
import {activeProfile} from './profiles-core.js';
import {settingsView,effectiveMusicVolume} from './settings-model.js';
const MENU_PAGES=new Set(['menu-principal.html','bienvenue.html','parametres.html','collection.html','preparation-solo.html','alpha-p8-review.html','alpha-p8a-review.html','alpha-p8b-review.html','alpha-p8c-review.html','alpha-p8d-review.html','alpha-p8e-review.html','alpha-p8f-review.html','alpha-p8g-review.html','menu-p8f-comparison.html','campagnes.html']);
const frame=document.getElementById('menu-view'),trace=[];
let preferences=settingsView({}),preview=null,duck=false,menuActive=false,cycle=0,current=null,transferFocus=false,store,closed=false;
const inactive=()=>document.hidden||!document.hasFocus();let lastForeground=!inactive();
const settings=()=>preview||preferences;
const applyVolume=audio=>{if(audio)audio.volume=effectiveMusicVolume(settings())/100*(duck ? .65 : 1);};
const media=await fetch('./music-manifest.v1.json?v=alpha-p8c-1').then(r=>{if(!r.ok)throw Error('MENU_MUSIC_MANIFEST');return r.json();});
const track=media.tracks.find(t=>t.id==='MUS000023'&&t.role==='menus');
if(!track)throw Error('MENU_MUSIC_MISSING');
const musicStatus=document.createElement('span');musicStatus.id='menu-music-status';musicStatus.setAttribute('role','status');musicStatus.style.cssText='position:fixed;right:12px;bottom:8px;z-index:5;padding:3px 8px;color:#ddd;background:#101522d9;font:13px Georgia;border-radius:4px;pointer-events:none';musicStatus.hidden=true;document.body.append(musicStatus);
const music=createMatchMusic({tracks:['../'+track.file+'?v='+track.sha256.slice(0,16)],random:()=>0,isHidden:inactive,enabled:()=>menuActive&&effectiveMusicVolume(settings())>0,applyVolume,eventsTarget:document,onEvent:event=>{if(event.type==='play-rejected'&&event.error?.includes('NotAllowedError')){musicStatus.textContent='Musique en attente d’une interaction.';musicStatus.hidden=false;}if(['playing','disposed','user-muted','review-paused'].includes(event.type))musicStatus.hidden=true;trace.push({time:performance.now(),...event});if(trace.length>2000)trace.shift();dispatchEvent(new CustomEvent('eloron:menu-music',{detail:event}));}});
const route=value=>{const u=new URL(value,location.href);if(u.origin!==location.origin||!u.pathname.startsWith('/code/'))throw Error('MENU_ROUTE_OUTSIDE_GAME');return u;};
const isMenu=u=>MENU_PAGES.has(u.pathname.split('/').pop());
const supports=value=>{try{const u=route(value);return isMenu(u)||u.pathname==='/code/partie-test-1.html';}catch{return false;}};
function transition(u){const next=isMenu(u);if(next&&!menuActive){menuActive=true;cycle++;duck=false;void music.start('menus:'+cycle);}else if(!next&&menuActive){menuActive=false;preview=null;duck=false;music.dispose('entered-match');}}
function entered(value){const u=route(value);current=u.href;transition(u);if(location.href!==u.href)history.replaceState({menuHost:true,url:u.href},'',u.href);}
function navigate(value,{replace=false,historyTraversal=false}={}){const u=route(value);if(!supports(u.href)){location.assign(u.href);return;}preview=null;void music.preference();if(!isMenu(u))transition(u);if(!historyTraversal){history[replace?'replaceState':'pushState']({menuHost:true,url:u.href},'',u.href);}current=u.href;if(!inactive()||(historyTraversal&&lastForeground)){transferFocus=true;document.body.tabIndex=-1;document.body.focus({preventScroll:true});}const child=frame.contentWindow;if(child&&child.location.href!=='about:blank')child.location.replace(u.href);else frame.src=u.href;}
let visibilityPending=false;const visible=()=>{if(visibilityPending)return;visibilityPending=true;queueMicrotask(()=>{visibilityPending=false;const background=inactive();lastForeground=!background;void music.visibility(background);try{frame.contentWindow.EloronSounds?.mixer.visibility(background);frame.contentWindow.EloronMatchMusic?.visibility(background);}catch{}});};
window.EloronMenuHost=Object.freeze({owns:child=>child===frame.contentWindow,reconcileVisibility:visible,supports,navigate,entered,inactive,music,trace,get context(){return menuActive?'menus':'match';},get current(){return current;},get cycle(){return cycle;},setDuck(value){duck=!!value;applyVolume(music.audio);},previewPreferences(value){preview=settingsView(value);void music.preference();},clearPreview(){preview=null;void music.preference();},nativeGesture:event=>event.target?.closest?.('#listen-music,#menu-music')?Promise.resolve(false):music.resumeAfterGesture(event),toggle:()=>music.toggle(),pauseForReview:()=>music.pauseForReview(),get preferences(){return {...settings()};}});
try{store=await openProfileStorage();const refresh=async()=>{const state=await store.load();if(closed)return;preferences=settingsView(activeProfile(state)?.settings||{});void music.preference();};await refresh();store.subscribe(()=>refresh().catch(error=>console.warn('Musique des menus : préférences non rechargées',error)));}catch(error){console.warn('Musique des menus : préférences indisponibles',error);}
const first=route(new URL(location.href).searchParams.get('screen')||'./menu-principal.html');history.replaceState({menuHost:true,url:first.href},'',first.href);frame.src=first.href;current=first.href;
frame.addEventListener('load',()=>{try{entered(frame.contentWindow.location.href);document.title=frame.contentDocument.title;if(transferFocus){transferFocus=false;frame.focus({preventScroll:true});}visible();}catch(error){console.warn('Navigation locale des menus indisponible',error);}});
addEventListener('popstate',event=>navigate(event.state?.url||location.href,{historyTraversal:true}));
document.addEventListener('visibilitychange',visible);addEventListener('focus',visible);addEventListener('blur',visible);
addEventListener('pagehide',()=>{closed=true;music.dispose('host-exit');store?.close();},{once:true});
document.body.dataset.ready='true';
