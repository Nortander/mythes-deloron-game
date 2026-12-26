import {frameProfileImage} from './avatar-framing.js';
import {avatarAssetMedia} from './avatar-assets.v1.js';
import {uiSuccess,uiRefusal,uiNavigation,simpleButtons} from './ui-sounds.js';
import {createProfilesService, graphemeCount, ProfileError} from './profiles-core.js';
import {openProfileStorage} from './profiles-indexeddb.js';
import {leaveWelcome} from './profile-navigation.js';

const el=id=>document.getElementById(id);
let selectedAvatar='AV000001';
const choices=[...document.querySelectorAll('[data-welcome-avatar]')];
function selectAvatar(id){selectedAvatar=id;for(const n of choices){const active=n.dataset.welcomeAvatar===id;n.setAttribute('aria-checked',String(active));n.tabIndex=active?0:-1;}}
for(const n of choices){const image=n.querySelector('img');image.src=avatarAssetMedia[n.dataset.welcomeAvatar].profile;frameProfileImage(image,n.dataset.welcomeAvatar);n.onclick=()=>selectAvatar(n.dataset.welcomeAvatar);n.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End',' ' ,'Enter'].includes(e.key)){e.preventDefault();const other=selectedAvatar==='AV000001'?'AV000002':'AV000001';selectAvatar(e.key==='Home'?'AV000001':e.key==='End'?'AV000002':e.key.startsWith('Arrow')?other:n.dataset.welcomeAvatar);choices.find(n=>n.dataset.welcomeAvatar===selectedAvatar).focus();}};}
let service, busy=true, firstAlreadyExists=false, pendingRefresh=false;
const messages={
  EMPTY_PSEUDO:'Veuillez renseigner un pseudo.', SPACE_PSEUDO:'Le pseudo ne peut pas être composé uniquement d’espaces.',
  LONG_PSEUDO:'Le pseudo ne peut pas dépasser 50 caractères.', DUPLICATE_PSEUDO:'Un profil porte déjà exactement ce pseudo.',
  FUTURE_SCHEMA:'Ces profils ont été enregistrés par une version plus récente. Ils sont conservés sans modification. Utilisez une version compatible.',
  INVALID_DATA:'Les données des profils ne peuvent pas être lues. Elles sont conservées sans modification.',
  INVALID_INITIAL_COLLECTION:'La collection de départ n’est pas disponible. Aucun profil n’a été créé.',
  STORAGE_BLOCKED:'Une autre fenêtre empêche l’ouverture des profils. Fermez cette fenêtre avant de réessayer.',
  STORAGE_UNAVAILABLE:'Le stockage local est indisponible. Vos données n’ont pas été remplacées.',
  WRITE_FAILED:'L’enregistrement a échoué. Votre saisie est conservée et aucun profil n’a été créé.'
};
function controls(){
  document.body.setAttribute('aria-busy',String(busy));
  el('pseudo').disabled=busy;
  el('pseudo').readOnly=firstAlreadyExists;
  el('create-button').disabled=busy||firstAlreadyExists;
}
function concurrentProfile(){
  firstAlreadyExists=true;
  el('error').textContent='Un premier profil a été créé dans une autre fenêtre. Votre saisie est conservée ici. Continuez pour retrouver les profils enregistrés.';
  el('error').hidden=false;el('continue-profile').hidden=false;
  controls();
}
function showError(error){
  if(!busy)uiRefusal();
  el('error').textContent=messages[error instanceof ProfileError?error.code:'WRITE_FAILED']||messages.WRITE_FAILED;
  el('error').hidden=false;
}
async function checkProfiles(){
  if(!service||firstAlreadyExists)return;
  if(busy){pendingRefresh=true;return;}
  try{
    const state=await service.load();
    if(state.profiles.length){
      if(el('pseudo').value)concurrentProfile();else leaveWelcome();
    }
  }catch(error){busy=true;showError(error);controls();}
}
el('profile-form').addEventListener('submit',async event=>{
  event.preventDefault();
  if(busy||firstAlreadyExists||!service)return;
  busy=true;controls();el('error').hidden=true;el('loading').textContent='Enregistrement de votre profil…';el('loading').hidden=false;
  try{
    await service.createFirstProfile(el('pseudo').value,{avatarId:selectedAvatar});uiNavigation();
    // Navigation only after the profile, grant and active reference have committed together.
    leaveWelcome();
  }catch(error){
    busy=false;el('loading').hidden=true;
    if(error.code==='FIRST_PROFILE_EXISTS')concurrentProfile();else showError(error);
    controls();
    if(pendingRefresh){pendingRefresh=false;checkProfiles();}
  }
});
el('pseudo').addEventListener('input',()=>{
  const count=graphemeCount(el('pseudo').value);el('pseudo-count').textContent=count+'/50 caractères';el('pseudo-count').classList.toggle('too-long',count>50);
});
el('continue-profile').addEventListener('click',()=>{uiNavigation();leaveWelcome();});
addEventListener('focus',()=>checkProfiles());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkProfiles();});
addEventListener('pagehide',()=>{el('welcome-content').hidden=true;service?.close();},{once:true});
addEventListener('pageshow',event=>{if(event.persisted)location.reload();});

try{
  const response=await fetch('./initial-collection.v1.json');
  if(!response.ok)throw new ProfileError('INVALID_INITIAL_COLLECTION');
  const storage=await openProfileStorage();service=createProfilesService(storage,await response.json());
  const state=await service.load();
  if(state.profiles.length){leaveWelcome();}
  else{
    service.subscribe(()=>checkProfiles());busy=false;controls();
    el('loading').hidden=true;el('welcome-content').hidden=false;document.body.dataset.ready='true';
  }
}catch(error){busy=true;el('loading').hidden=true;showError(error);controls();document.body.dataset.ready='error';}
