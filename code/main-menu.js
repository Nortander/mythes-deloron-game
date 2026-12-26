import {installMenuBackground} from './menu-background.js';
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
  if(document.body.dataset.menuVersion==='P8H'){window.AlphaP8HBackground=installMenuBackground(el('menu-image'));await window.AlphaP8HBackground.ready;}else await el('menu-image').decode();
  await refresh();
} catch(error) { fail(error); }
