import {frameProfileImage} from './avatar-framing.js';
import {avatarAssetMedia} from './avatar-assets.v1.js';
export const PROFILE_AVATARS=Object.freeze(Object.fromEntries(Object.entries(avatarAssetMedia).map(([id,m])=>[id,{name:m.name,src:m.profile}])));
export function profileAvatar(profile){
  const id=profile?.lastNonCampaignAvatarId||profile?.welcomeAvatarId,known=Object.hasOwn(PROFILE_AVATARS,id||'');
  return {avatarId:known?id:'AV000001',...PROFILE_AVATARS[known?id:'AV000001'],reason:!profile?.lastNonCampaignAvatarId?'no-history':known?null:'unknown-avatar'};
}
export function renderProfileAvatar(profile){
  const avatar=profileAvatar(profile),image=document.getElementById('profile-portrait'),name=document.getElementById('profile-avatar-name'),note=document.getElementById('avatar-alpha');
  const apply=(item,reason)=>{
    image.alt=item.name;name.textContent=item.name;image.dataset.avatarId=item.avatarId;frameProfileImage(image,item.avatarId);
    note.hidden=!reason;
    note.textContent=reason==='no-history'?`Aucune partie hors campagne connue pour ce profil. ${avatar.name} est affiché avant votre première partie.`:reason?'L’illustration référencée est indisponible. Rohen est affiché provisoirement ; la référence du profil est conservée.':'';
    note.dataset.reason=reason||'';
  };
  image.onerror=()=>{image.onerror=null;apply({avatarId:'AV000001',name:'Rohen Tahir'},'missing-asset');image.src=PROFILE_AVATARS.AV000001.src;};
  apply(avatar,avatar.reason);image.src=avatar.src;
}
