import {activeProfile,createProfilesService,graphemeCount,ProfileError} from './profiles-core.js';
import {openProfileStorage} from './profiles-indexeddb.js';
import {openWelcome,openMenu} from './profile-navigation.js';
import {DEFAULT_SETTINGS,settingsView,effectiveMusicVolume} from './settings-model.js';
import {previewSettings} from './settings-preview.js';

const el=id=>document.getElementById(id),audio=el('music-preview');
const noviceDescription=el('difficulty-description').textContent;
let service,state,draft={...DEFAULT_SETTINGS},busy=true,stale=false,pendingRefresh=false;
const current=()=>state&&activeProfile(state);
const dirty=()=>!!current()&&JSON.stringify(draft)!==JSON.stringify(settingsView(current().settings));
const messages={EMPTY_PSEUDO:'Veuillez renseigner un pseudo.',SPACE_PSEUDO:'Le pseudo ne peut pas être composé uniquement d’espaces.',LONG_PSEUDO:'Le pseudo ne peut pas dépasser 50 caractères.',DUPLICATE_PSEUDO:'Un profil porte déjà exactement ce pseudo.',FUTURE_SCHEMA:'Ces profils ont été enregistrés par une version plus récente. Ils sont conservés sans modification. Utilisez une version compatible.',INVALID_DATA:'Les données des profils ne peuvent pas être lues. Elles sont conservées sans modification.',INVALID_INITIAL_COLLECTION:'La collection de départ n’est pas disponible. Aucun profil n’a été créé.',STORAGE_BLOCKED:'Une autre fenêtre empêche l’ouverture des profils. Fermez-la avant de réessayer.',STORAGE_UNAVAILABLE:'Le stockage local est indisponible. Vos données n’ont pas été remplacées.',STALE_STATE:'Les profils ont changé dans une autre fenêtre. Actualisez-les avant de poursuivre.',MISSING_PROFILE:'Ce profil n’est plus disponible. Actualisez la liste.',PROTECTED_PROFILE:'Le profil actif et le dernier profil ne peuvent pas être supprimés.',WRITE_FAILED:'L’enregistrement a échoué. Vos modifications restent ici et les données précédentes sont conservées.'};
function showError(error){
  el('notice').textContent='';el('error').textContent=messages[error instanceof ProfileError?error.code:'WRITE_FAILED']||messages.WRITE_FAILED;el('error').hidden=false;
  if(error.code==='STALE_STATE'){stale=true;el('stale-warning').hidden=false;}
}
function controls(){
  const locked=busy||stale||!state,withoutProfile=locked||!current();document.body.setAttribute('aria-busy',String(busy));
  for(const node of document.querySelectorAll('[data-pref]'))node.disabled=withoutProfile;
  for(const id of ['pseudo','create-button'])el(id).disabled=locked;
  for(const node of el('profile-list').querySelectorAll('button'))node.disabled=locked;
  for(const node of el('delete-list').querySelectorAll('button'))node.disabled=withoutProfile;
  for(const id of ['return-menu','default-settings','listen-music'])el(id).disabled=withoutProfile;
  for(const id of ['save-settings','cancel-settings'])el(id).disabled=withoutProfile||!dirty();
  el('reload-profiles').disabled=busy;
  el('draft-label').textContent=!current()?'Choisissez un profil pour accéder à ses réglages.':dirty()?'Modifications non enregistrées.':'Vos paramètres sont enregistrés.';
}
function preview(){
  for(const node of document.querySelectorAll('[data-pref]')){
    const value=draft[node.dataset.pref];
    if(node.type==='radio')node.checked=String(value)===node.value;
    else{node.value=String(value);node.style.setProperty('--fill',100*(Number(value)-Number(node.min))/(Number(node.max)-Number(node.min))+'%');}
  }
  for(const node of document.querySelectorAll('[data-output]')){
    const key=node.dataset.output,input=document.querySelector('input[data-pref="'+key+'"]');node.textContent=draft[key]+(input?.dataset.unit==='%'?' %':input?.dataset.unit||'');
  }
  previewSettings(draft,audio);
  el('difficulty-description').textContent=draft.difficulty==='novice'?noviceDescription:'Ce niveau de difficulté est une préférence préparée pour le futur mode Solo. Son comportement sera disponible avec l’IA.';
  el('music-effective').textContent=draft.musicEnabled?'Volume d’écoute actuel : '+Number(effectiveMusicVolume(draft).toFixed(1))+' %.':'La musique est désactivée.';
}
function render(preserveDraft=false){
  const profile=current();if(!preserveDraft)draft=settingsView(profile?.settings||{musicVolume:DEFAULT_SETTINGS.musicVolume});
  document.body.dataset.activeProfileId=profile?.profileId||'';el('active-pseudo').textContent=profile?.pseudo||'Aucun profil actif';
  el('profile-active-name').textContent=profile?.pseudo||'Aucun profil actif';
  el('collection-summary').hidden=!profile;el('welcome-copy').hidden=!!profile;
  if(profile){el('card-count').textContent=Object.values(profile.cards).reduce((a,b)=>a+b,0);el('avatar-count').textContent=profile.avatars.length;el('back-count').textContent=profile.backs.length;}
  el('profile-list').replaceChildren(...state.profiles.map(p=>{
    const button=document.createElement('button');button.type='button';button.dataset.profileId=p.profileId;button.setAttribute('aria-label','Utiliser le profil '+p.pseudo);button.setAttribute('aria-pressed',String(p.profileId===profile?.profileId));
    const name=document.createElement('span');name.textContent=p.pseudo;button.append(name);
    if(p.profileId===profile?.profileId){const mark=document.createElement('span');mark.className='active-mark';mark.textContent='Profil actif';button.append(mark);}
    button.addEventListener('click',()=>switchProfile(p.profileId));return button;
  }));
  const removable=state.profiles.filter(p=>p.profileId!==state.activeProfileId);
  el('delete-list').replaceChildren(...removable.map(p=>{
    const button=document.createElement('button');button.type='button';button.textContent=p.pseudo+'  ×';button.setAttribute('aria-label','Supprimer le profil '+p.pseudo);button.addEventListener('click',()=>removeProfile(p.profileId));return button;
  }));
  if(!removable.length){const note=document.createElement('p');note.className='help';note.textContent='Aucun profil non actif à supprimer.';el('delete-list').append(note);}
  if(!profile)el('choose-profile').open=true;
  preview();controls();
}
async function run(operation,preserveDraft=false){
  if(busy||stale||!service)return false;busy=true;el('error').hidden=true;el('notice').textContent='';controls();
  try{state=await operation();render(preserveDraft);return true;}catch(error){showError(error);return false;}
  finally{busy=false;controls();if(pendingRefresh){pendingRefresh=false;refresh();}}
}
function decision(title,copy,actions){
  const dialog=el('decision-dialog'),previousFocus=document.activeElement;
  el('decision-title').textContent=title;el('decision-copy').textContent=copy;
  return new Promise(resolve=>{
    el('decision-actions').replaceChildren(...actions.map(([value,label])=>{const button=document.createElement('button');button.type='button';button.textContent=label;button.addEventListener('click',()=>dialog.close(value));return button;}));
    dialog.returnValue='cancel';dialog.addEventListener('close',()=>{if(previousFocus?.isConnected)previousFocus.focus();resolve(dialog.returnValue);},{once:true});dialog.showModal();
  });
}
el('close-decision').addEventListener('click',()=>el('decision-dialog').close('cancel'));
async function confirmDifficulty(){
  if(draft.difficulty!=='circle'||settingsView(current().settings).difficulty==='circle')return true;
  return await decision('Vous avez choisi la difficulté « Mage du Cercle »…','Il est encore temps de reconsidérer ;) Ce choix sera conservé pour le futur mode Solo ; cette IA n’est pas encore disponible.',[['cancel','Revenir au choix de la difficulté'],['save','Enregistrer et souffrir']])==='save';
}
async function save(){
  if(busy||stale||!dirty()||!await confirmDifficulty())return false;
  return run(async()=>{const next=await service.saveSettings(current().profileId,draft,state.revision);el('notice').textContent='Vos paramètres sont enregistrés.';return next;});
}
async function switchProfile(id){
  if(busy||stale||id===current()?.profileId)return;
  let action='discard';if(dirty())action=await decision('Des modifications n’ont pas été enregistrées','Enregistrez les paramètres de ce profil, abandonnez-les ou annulez le changement.',[['save','Enregistrer'],['discard','Abandonner'],['cancel','Annuler']]);
  if(action==='cancel'||action==='save'&&!await confirmDifficulty())return;
  await run(async()=>{const next=await service.selectProfile(id,state.revision,action==='save'?draft:undefined);el('notice').textContent='Le profil sélectionné est maintenant actif.';return next;});
}
async function removeProfile(id){
  const target=state?.profiles.find(p=>p.profileId===id);if(busy||stale||!current()||!target||id===state.activeProfileId)return;
  const action=await decision('Voulez-vous vraiment supprimer ce profil ?','Vous perdrez toute la progression associée au profil « '+target.pseudo+' ». Les autres profils seront conservés.',[['cancel','Annuler'],['delete','Poursuivre la suppression']]);
  if(action!=='delete')return;
  if(await run(async()=>{const next=await service.deleteProfile(id,state.revision);el('notice').textContent='Le profil « '+target.pseudo+' » a été supprimé.';return next;},true))el('delete-profile').querySelector('summary').focus();
}
async function refresh(){
  if(!service||!state)return;if(busy){pendingRefresh=true;return;}
  try{const next=await service.load();if(next.revision===state.revision)return;if(dirty()){stale=true;el('stale-warning').hidden=false;controls();return;}if(!next.profiles.length){openWelcome();return;}state=next;render();el('notice').textContent='Les profils ont été actualisés depuis une autre fenêtre.';}
  catch(error){stale=true;showError(error);controls();}
}
el('preferences-form').addEventListener('submit',event=>event.preventDefault());
el('preferences-form').addEventListener('input',event=>{
  const input=event.target;if(!input.matches('[data-pref]')||busy||stale||!current())return;
  const key=input.dataset.pref,type=typeof DEFAULT_SETTINGS[key];draft[key]=type==='boolean'?input.value==='true':type==='number'?Number(input.value):input.value;preview();controls();
});
el('save-settings').addEventListener('click',()=>save());
el('cancel-settings').addEventListener('click',()=>{draft=settingsView(current().settings);preview();controls();el('notice').textContent='Les dernières valeurs enregistrées sont restaurées.';});
el('default-settings').addEventListener('click',async()=>{
  const action=await decision('Attention','Voulez-vous vraiment réinitialiser les paramètres par défaut sur ce profil ? Vos cartes et votre progression seront conservées.',[['cancel','Annuler'],['defaults','Revenir aux paramètres par défaut']]);
  if(action!=='defaults'||busy||stale||!current())return;draft={...draft,...DEFAULT_SETTINGS};preview();controls();el('notice').textContent='Valeurs par défaut affichées. Enregistrez pour les conserver.';
});
el('return-menu').addEventListener('click',async()=>{
  if(busy||stale||!current())return;
  if(dirty()){
    const action=await decision('Attention','Vous êtes sur le point de quitter sans avoir enregistré les nouveaux paramètres.',[['discard','Abandonner les modifications'],['save','Enregistrer les modifications'],['cancel','Annuler']]);
    if(action==='cancel')return;if(action==='save'){if(!await save())return;}else{draft=settingsView(current().settings);preview();controls();}
  }
  openMenu();
});
el('profile-form').addEventListener('submit',event=>{
  event.preventDefault();const pseudo=el('pseudo').value;
  run(async()=>{const next=await service.createProfile(pseudo,state.revision);el('pseudo').value='';el('pseudo-count').textContent='0 / 50 caractères';el('pseudo-count').classList.remove('too-long');el('notice').textContent='Profil créé. Sélectionnez-le pour l’utiliser.';return next;},true);
});
el('pseudo').addEventListener('input',()=>{const count=graphemeCount(el('pseudo').value);el('pseudo-count').textContent=count+' / 50 caractères';el('pseudo-count').classList.toggle('too-long',count>50);});
el('listen-music').addEventListener('click',async()=>{
  if(audio.paused){try{await audio.play();}catch{el('error').textContent='La musique ne peut pas être lue pour le moment. Vous pouvez réessayer.';el('error').hidden=false;}}
  else audio.pause();
});
audio.addEventListener('play',()=>{el('listen-music').textContent='Mettre la musique en pause';});audio.addEventListener('pause',()=>{el('listen-music').textContent='Écouter la musique';});
el('reload-profiles').addEventListener('click',async()=>{
  if(dirty()&&await decision('Actualiser les profils ?','Abandonner les modifications conservées ici pour relire les paramètres enregistrés ?',[['discard','Abandonner et actualiser'],['cancel','Annuler']])!=='discard')return;
  try{const next=await service.load();if(!next.profiles.length){openWelcome();return;}state=next;stale=false;el('stale-warning').hidden=true;el('error').hidden=true;render();}catch(error){stale=true;showError(error);controls();}
});
addEventListener('focus',()=>refresh());document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
addEventListener('beforeunload',event=>{if(dirty()){event.preventDefault();event.returnValue='';}});
addEventListener('pagehide',()=>{audio.pause();el('settings-content').hidden=true;service?.close();},{once:true});addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
try{
  const response=await fetch('./initial-collection.v1.json');if(!response.ok)throw new ProfileError('INVALID_INITIAL_COLLECTION');
  const storage=await openProfileStorage();service=createProfilesService(storage,await response.json());state=await service.load();
  if(!state.profiles.length)openWelcome();else{service.subscribe(()=>refresh());busy=false;render();el('loading').hidden=true;el('settings-content').hidden=false;document.body.dataset.ready='true';}
}catch(error){busy=false;showError(error);controls();el('loading').hidden=true;el('startup-error').textContent=el('error').textContent;el('startup-error').hidden=false;document.body.dataset.ready='error';}
