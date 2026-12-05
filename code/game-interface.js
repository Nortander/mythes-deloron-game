import {cursorValue} from './interface-cursor.js';
import {DEFAULT_SETTINGS,settingsView} from './settings-model.js';
import {activeProfile} from './profiles-core.js';
import {openProfileStorage} from './profiles-indexeddb.js';
import {enhanceScrollbars} from './scrollbars.js';
import {enableGameCardDrag} from './game-card-drag.js';

// Read preferences only. Match adjustments never save a profile.
const root=document.documentElement;
const apply=level=>{root.style.setProperty('--game-cursor',cursorValue(level));root.dataset.gameCursorSize=String(level);const width=16+(level-1)*4;root.style.setProperty('--game-cursor-clearance',(Math.round(width*4/3)-Math.round(width/12)+4)+'px');};
apply(DEFAULT_SETTINGS.cursorSize);
let store,closed=false;
try{
 store=await openProfileStorage();
 const refresh=async()=>{const state=await store.load();if(!closed)apply(settingsView(activeProfile(state)?.settings||{}).cursorSize);};
 await refresh();store.subscribe(()=>refresh().catch(error=>console.warn('Curseur de profil non rechargé',error)));
}catch(error){console.warn('Curseur de profil indisponible ; taille par défaut conservée',error);}
const disposeDrag=enableGameCardDrag();
const dispose=enhanceScrollbars({selector:'.hc-desc-z,.sort-choice-cards,.assassination-supply-grid,.fz-desc-inner,.card-zoom-description,.test-resource-panel,.hc-tip .tip-cap,.fc-tip .tip-cap,.batch15f-avatar-details',container:document.body,pageLabel:'Partie',includeDialogs:true,edgeInset:64,bottomInset:72});
addEventListener('pagehide',()=>{closed=true;store?.close();dispose();disposeDrag();},{once:true});
