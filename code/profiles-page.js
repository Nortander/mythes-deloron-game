import {activeProfile, createProfilesService, DEFAULT_MUSIC_VOLUME, graphemeCount, ProfileError} from './profiles-core.js';
import {openProfileStorage} from './profiles-indexeddb.js';
import {openWelcome, openMenu} from './profile-navigation.js';

const el = id => document.getElementById(id);
const audio = el('music-preview');
let service, state, draft = DEFAULT_MUSIC_VOLUME, busy = true, stale = false, pendingRefresh = false;
const messages = {
  EMPTY_PSEUDO:'Veuillez renseigner un pseudo.', SPACE_PSEUDO:'Le pseudo ne peut pas être composé uniquement d’espaces.',
  LONG_PSEUDO:'Le pseudo ne peut pas dépasser 50 caractères.', DUPLICATE_PSEUDO:'Un profil porte déjà exactement ce pseudo.',
  FUTURE_SCHEMA:'Ces profils ont été enregistrés par une version plus récente. Ils sont conservés sans modification. Utilisez une version compatible.',
  INVALID_DATA:'Les données des profils ne peuvent pas être lues. Elles sont conservées sans modification.',
  INVALID_INITIAL_COLLECTION:'La collection de départ n’est pas disponible. Aucun profil n’a été créé.',
  STORAGE_BLOCKED:'Une autre fenêtre empêche l’ouverture des profils. Fermez cette fenêtre avant de réessayer.',
  STORAGE_UNAVAILABLE:'Le stockage local est indisponible. Vos données n’ont pas été remplacées.',
  STALE_STATE:'Les profils ont changé dans une autre fenêtre. Actualisez-les avant de poursuivre.',
  MISSING_PROFILE:'Ce profil n’est plus disponible. Actualisez la liste.',
  WRITE_FAILED:'L’enregistrement a échoué. Vos modifications restent ici et les données précédentes sont conservées.'
};
const current = () => state && activeProfile(state);
const dirty = () => !!current() && draft !== current().settings.musicVolume;
function showError(error) {
  el('notice').textContent = '';
  el('error').textContent = messages[error instanceof ProfileError ? error.code : 'WRITE_FAILED'] || messages.WRITE_FAILED;
  el('error').hidden = false;
  if (error.code === 'STALE_STATE') { stale = true; el('stale-warning').hidden = false; }
}
function controls() {
  const locked = busy || stale || !state;
  document.body.setAttribute('aria-busy',String(busy));
  for (const id of ['pseudo','create-button']) el(id).disabled = locked;
  for (const button of el('profile-list').querySelectorAll('button')) button.disabled = locked;
  el('music-volume').disabled = locked || !current();
  el('listen-music').disabled = locked || !current();
  for (const id of ['save-settings','cancel-settings']) el(id).disabled = locked || !dirty();
  el('reload-profiles').disabled = busy;
  el('return-menu').disabled = locked || !current();
  el('draft-label').textContent = !current() ? 'Sélectionnez un profil pour accéder à ses préférences.' : dirty() ? 'Modifications non enregistrées.' : 'Vos préférences sont enregistrées.';
}
function preview() {
  el('music-volume').value = String(draft);
  el('music-value').textContent = draft+'\u00a0%';
  window.EloronMusicVolume.apply(audio,draft);
}
function render(preserveDraft = false) {
  const profile = current();
  if (!preserveDraft) draft = profile?.settings.musicVolume ?? DEFAULT_MUSIC_VOLUME;
  document.body.dataset.activeProfileId = profile?.profileId || '';
  el('active-pseudo').textContent = profile?.pseudo || 'Aucun profil actif';
  el('active-caption').textContent = profile ? 'Profil actif' : 'Bienvenue';
  el('collection-summary').hidden = !profile;
  el('welcome-copy').hidden = !!profile;
  el('profile-guidance').textContent = profile ? 'Chaque profil garde ses propres données.' : 'Choisissez un profil pour continuer.';
  if (profile) {
    el('card-count').textContent = Object.values(profile.cards).reduce((a,b)=>a+b,0);
    el('avatar-count').textContent = profile.avatars.length;
    el('back-count').textContent = profile.backs.length;
  }
  const buttons = state.profiles.map(p => {
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.profileId = p.profileId;
    button.setAttribute('aria-label','Utiliser le profil '+p.pseudo);
    button.setAttribute('aria-pressed',String(p.profileId === profile?.profileId));
    const name = document.createElement('span'); name.textContent = p.pseudo; button.append(name);
    if (p.profileId === profile?.profileId) { const mark = document.createElement('span'); mark.className = 'active-mark'; mark.textContent = 'Profil actif'; button.append(mark); }
    button.addEventListener('click',()=>switchProfile(p.profileId));
    return button;
  });
  el('profile-list').replaceChildren(...buttons);
  if (!profile) {
    el('choose-profile').open = !!state.profiles.length;
  }
  preview(); controls();
}
async function run(operation, preserveDraft = false) {
  if (busy || stale || !service) return false;
  busy = true; el('error').hidden = true; el('notice').textContent = ''; controls();
  try { state = await operation(); render(preserveDraft); return true; }
  catch(error) { showError(error); return false; }
  finally { busy = false; controls(); if (pendingRefresh) { pendingRefresh = false; refresh(); } }
}
function decision(title,copy,actions) {
  const dialog = el('decision-dialog'), previousFocus = document.activeElement;
  el('decision-title').textContent = title; el('decision-copy').textContent = copy;
  return new Promise(resolve => {
    el('decision-actions').replaceChildren(...actions.map(([value,label])=>{
      const button=document.createElement('button');button.type='button';button.textContent=label;
      button.addEventListener('click',()=>dialog.close(value));return button;
    }));
    dialog.returnValue='cancel';
    dialog.addEventListener('close',()=>{ if(previousFocus?.isConnected) previousFocus.focus(); resolve(dialog.returnValue); },{once:true});
    dialog.showModal();
  });
}
async function switchProfile(id) {
  if (busy || stale || id === current()?.profileId) return;
  let action = 'discard';
  if (dirty()) action = await decision('Des modifications n’ont pas été enregistrées','Enregistrez vos préférences actuelles, abandonnez-les ou restez sur ce profil.',[['save','Enregistrer'],['discard','Abandonner'],['cancel','Annuler']]);
  if (action === 'cancel') return;
  await run(async()=>{
    const next=await service.selectProfile(id,state.revision,action==='save'?{musicVolume:draft}:undefined);
    el('notice').textContent='Le profil sélectionné est maintenant actif.';
    return next;
  });
}
async function refresh() {
  if (!service || !state) return;
  if (busy) { pendingRefresh = true; return; }
  try {
    const next = await service.load();
    if (next.revision === state.revision) return;
    if (dirty()) { stale=true;el('stale-warning').hidden=false;controls();return; }
    if (!next.profiles.length) { openWelcome(); return; }
    state=next;render();el('notice').textContent='Les profils ont été actualisés depuis une autre fenêtre.';
  } catch(error) { stale=true;showError(error);controls(); }
}

el('profile-form').addEventListener('submit',event=>{
  event.preventDefault();
  const pseudo=el('pseudo').value;
  run(async()=>{
    const next=await service.createProfile(pseudo,state.revision);
    el('pseudo').value='';el('pseudo-count').textContent='0 / 50 caractères';el('pseudo-count').classList.remove('too-long');
    el('notice').textContent='Profil créé. Sélectionnez-le pour l’utiliser.';
    return next;
  },true);
});
el('pseudo').addEventListener('input',()=>{
  const count=graphemeCount(el('pseudo').value);el('pseudo-count').textContent=count+' / 50 caractères';el('pseudo-count').classList.toggle('too-long',count>50);
});
el('music-volume').addEventListener('input',()=>{draft=Number(el('music-volume').value);preview();controls();});
el('save-settings').addEventListener('click',()=>run(async()=>{
  const next=await service.saveSettings(current().profileId,{musicVolume:draft},state.revision);
  el('notice').textContent='Vos préférences sont enregistrées.';return next;
}));
el('cancel-settings').addEventListener('click',()=>{draft=current().settings.musicVolume;preview();controls();});
el('return-menu').addEventListener('click',async()=>{
  if (busy || stale || !current()) return;
  if (dirty()) {
    const action = await decision('Des modifications n’ont pas été enregistrées','Enregistrez vos préférences, abandonnez-les ou restez dans les Paramètres.',[['save','Enregistrer'],['discard','Abandonner'],['cancel','Annuler']]);
    if (action === 'cancel') return;
    if (action === 'save') {
      if (!await run(()=>service.saveSettings(current().profileId,{musicVolume:draft},state.revision))) return;
    } else { draft=current().settings.musicVolume;preview();controls(); }
  }
  openMenu();
});
el('listen-music').addEventListener('click',async()=>{
  if(audio.paused) { try { await audio.play(); } catch { el('error').textContent='La musique ne peut pas être lue pour le moment. Vous pouvez réessayer.';el('error').hidden=false; } }
  else audio.pause();
});
audio.addEventListener('play',()=>{el('listen-music').textContent='Mettre la musique en pause';});
audio.addEventListener('pause',()=>{el('listen-music').textContent='Écouter la musique';});
el('reload-profiles').addEventListener('click',async()=>{
  if(dirty()) {
    const action=await decision('Actualiser les profils ?','Abandonner les modifications conservées ici pour relire les données enregistrées ?',[['discard','Abandonner et actualiser'],['cancel','Annuler']]);
    if(action!=='discard')return;
  }
  try {state=await service.load();stale=false;el('stale-warning').hidden=true;el('error').hidden=true;render();}
  catch(error){showError(error);}
});
addEventListener('focus',()=>refresh());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
addEventListener('beforeunload',event=>{if(dirty()){event.preventDefault();event.returnValue='';}});
addEventListener('pagehide',()=>{el('settings-content').hidden=true;service?.close();},{once:true});
addEventListener('pageshow',event=>{if(event.persisted)location.reload();});

try {
  const response=await fetch('./initial-collection.v1.json');
  if(!response.ok)throw new ProfileError('INVALID_INITIAL_COLLECTION');
  const initial=await response.json();
  const storage=await openProfileStorage();service=createProfilesService(storage,initial);
  state=await service.load();
  if (!state.profiles.length) { openWelcome(); }
  else {
    service.subscribe(()=>refresh());busy=false;render();
    el('notice').textContent='';el('loading').hidden=true;el('settings-content').hidden=false;
    document.body.dataset.ready='true';
  }
} catch(error) {
  busy=false;showError(error);controls();el('loading').hidden=true;
  el('startup-error').textContent=el('error').textContent;el('startup-error').hidden=false;
  document.body.dataset.ready='error';
}
