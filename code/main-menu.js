import {uiSuccess,uiRefusal,uiNavigation,simpleButtons} from './ui-sounds.js';
import {activeProfile, ProfileError} from './profiles-core.js';
import {openProfileStorage} from './profiles-indexeddb.js';
import {startupDestination} from './profile-navigation.js';
import {productVersionLabel} from './product-version.js';

const el = id => document.getElementById(id);
for(const a of document.querySelectorAll('#menu-content a[href]'))a.dataset.uiSound='menu';
let storage, reading = false, pending = false, closed = false;
function fail(error) {
  el('menu-content').hidden = true;
  el('menu-loading').hidden = true;
  const messages = {
    FUTURE_SCHEMA:'Ces profils ont été enregistrés par une version plus récente. Ils sont conservés sans modification. Utilisez une version compatible.',
    INVALID_DATA:'Les données des profils ne peuvent pas être lues. Elles sont conservées sans modification.',
    STORAGE_BLOCKED:'Une autre fenêtre empêche l’ouverture des profils. Fermez cette fenêtre avant de réessayer.',
    STORAGE_UNAVAILABLE:'Le stockage local est indisponible. Vos données n’ont pas été remplacées.'
  };
  el('menu-error').textContent = messages[error instanceof ProfileError ? error.code : ''] || 'Le menu ne peut pas être chargé. Vos profils sont conservés. Réessayez en rechargeant cette page.';
  el('menu-error').hidden = false;
  document.body.setAttribute('aria-busy','false');
  document.body.dataset.ready = 'error';
}
async function refresh() {
  if (closed) return;
  if (reading) { pending = true; return; }
  reading = true;
  try {
    const state = await storage.load();
    const destination = startupDestination(state);
    if (destination !== new URL('./menu-principal.html',import.meta.url).href) {
      el('menu-content').hidden = true;
      window.EloronNavigateReplace(destination);
      return;
    }
    const profile = activeProfile(state);
    document.body.dataset.activeProfileId = profile.profileId;
    el('active-pseudo').textContent = profile.pseudo;
    el('menu-error').hidden = true;
    el('menu-loading').hidden = true;
    el('menu-content').hidden = false;
    document.body.setAttribute('aria-busy','false');
    document.body.dataset.ready = 'true';
  } catch(error) { fail(error); }
  finally { reading = false; if (pending) { pending = false; refresh(); } }
}
addEventListener('focus',()=>{ if(storage) refresh(); });
document.addEventListener('visibilitychange',()=>{ if(storage && !document.hidden) refresh(); });
addEventListener('pagehide',()=>{ closed = true; el('menu-content').hidden = true; storage?.close(); },{once:true});
addEventListener('pageshow',event=>{ if(event.persisted) location.reload(); });
try {
  storage = await openProfileStorage();
  storage.subscribe(()=>refresh());
  el('product-version').textContent = await productVersionLabel().catch(()=>'Alpha de développement — version indisponible');
  await el('menu-image').decode();
  await refresh();
} catch(error) { fail(error); }

// A small high-quality browser downsample avoids aliased GPU minification of the original PNGs.
// This changes only the display surface; the source files and their engraved pixels remain intact.
const gemPlane=document.getElementById('menu-gem-images'),gemStage=document.getElementById('menu-stage');
if(gemPlane&&gemStage){const surfaces=[];const paint=()=>{gemPlane.style.transform='scale('+gemStage.clientWidth/1672+')';for(const{source,canvas}of surfaces){const rect=canvas.getBoundingClientRect();if(!(rect.width>0))continue;const width=Math.max(1,Math.min(source.naturalWidth,Math.ceil(rect.width*devicePixelRatio*2))),height=Math.max(1,Math.round(width*source.naturalHeight/source.naturalWidth));if(canvas.width===width&&canvas.height===height)continue;canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(source,0,0,width,height);}};const observer=new ResizeObserver(paint);observer.observe(gemStage);paint();for(const source of gemPlane.querySelectorAll('img')){source.decode().then(()=>{const canvas=document.createElement('canvas');canvas.style.cssText=source.style.cssText;canvas.dataset.gem=source.dataset.gem;canvas.dataset.source=source.getAttribute('src');canvas.setAttribute('aria-hidden','true');source.replaceWith(canvas);surfaces.push({source,canvas});paint();}).catch(error=>console.warn('Gemme du menu non décodée',source.src,error));}addEventListener('pagehide',()=>observer.disconnect(),{once:true});}
