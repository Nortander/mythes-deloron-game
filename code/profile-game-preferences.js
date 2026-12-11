import {openProfileStorage} from './profiles-indexeddb.js';
import {activeProfile, DEFAULT_MUSIC_VOLUME} from './profiles-core.js';
import {effectiveMusicVolume} from './settings-model.js';

// Apply the saved preference through the published slider's actual input handler.
// The in-match slider remains a session adjustment, not an implicit profile save.
try {
  const store = await openProfileStorage();
  let lastProfileId, lastVolume;
  const apply = async () => {
    const state = await store.load();
    const profile = activeProfile(state);
    const value = profile ? effectiveMusicVolume(profile.settings) : DEFAULT_MUSIC_VOLUME;
    if (lastProfileId === profile?.profileId && lastVolume === value) return;
    lastProfileId = profile?.profileId;
    lastVolume = value;
    window.EloronMusicVolume.remember(value);
    const slider = document.querySelector('#musicVolume');
    if (slider) {
      slider.value = String(value);
      slider.dispatchEvent(new Event('input', {bubbles:true}));
    }
  };
  await apply();
  store.subscribe(() => { apply().catch(error => console.warn('Préférence musicale non rechargée',error)); });
  addEventListener('pagehide', () => store.close(), {once:true});
} catch(error) {
  // Never repair or replace a damaged/future profile store from the match page.
  console.warn('Préférence de profil indisponible ; volume de session conservé',error);
}

finally {window.GamePreferencesResolve?.();}
