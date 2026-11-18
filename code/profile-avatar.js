// IDs and names match the published avatar catalogue; paths are supplied profile PNGs.
export const PROFILE_AVATARS=Object.freeze({
  AV000001:{name:'Rohen Tahir',src:'../assets/avatars-profil/AV000001-PROFIL.png'},
  AV000002:{name:'Le Sombre',src:'../assets/avatars-profil/AV000002-PROFIL.png'},
  AV000003:{name:'Undergast',src:'../assets/avatars-profil/AV000003-PROFIL.png'},
  AV000004:{name:'Shâr des Îles',src:'../assets/avatars-profil/AV000004-PROFIL.png'},
  AV000005:{name:'Yria de la lumière',src:'../assets/avatars-profil/AV000005-PROFIL.png'},
  AV000006:{name:'Gor le Changeforme',src:'../assets/avatars-profil/AV000006-PROFIL.png'},
  AV000007:{name:'Uram le Rouge',src:'../assets/avatars-profil/AV000007-PROFIL.png'},
  AV000008:{name:'Hokhan Ashir',src:'../assets/avatars-profil/AV000008-PROFIL.png'},
  AV000009:{name:'Raith le Noir',src:'../assets/avatars-profil/AV000009-PROFIL.png'},
  AV000010:{name:'Ianna la Chanteuse',src:'../assets/avatars-profil/AV000010-PROFIL.png'},
  AV000011:{name:"Main d'argent, maître des miroirs",src:'../assets/avatars-profil/AV000011-PROFIL.png'},
  AV000012:{name:'Zahaar le Serpent',src:'../assets/avatars-profil/AV000012-PROFIL.png'},
  AV000013:{name:'Isgrimm le Forgeron',src:'../assets/avatars-profil/AV000013-PROFIL.png'},
  AV000014:{name:'Le Joueur de flûte',src:'../assets/avatars-profil/AV000014-PROFIL.png'}
});
export function profileAvatar(profile){
  const id=profile?.lastNonCampaignAvatarId,known=Object.hasOwn(PROFILE_AVATARS,id||'');
  return {avatarId:known?id:'AV000001',...PROFILE_AVATARS[known?id:'AV000001'],reason:!id?'no-history':known?null:'unknown-avatar'};
}
export function renderProfileAvatar(profile){
  const avatar=profileAvatar(profile),image=document.getElementById('profile-portrait'),name=document.getElementById('profile-avatar-name'),note=document.getElementById('avatar-alpha');
  const apply=(item,reason)=>{
    image.alt=item.name;name.textContent=item.name;image.dataset.avatarId=item.avatarId;
    note.hidden=!reason;
    note.textContent=reason==='no-history'?'Aucune partie hors campagne connue pour ce profil. Rohen est le repli provisoire ; le futur lancement de partie alimentera cette référence.':reason?'L’illustration référencée est indisponible. Rohen est affiché provisoirement ; la référence du profil est conservée.':'';
    note.dataset.reason=reason||'';
  };
  image.onerror=()=>{image.onerror=null;apply({avatarId:'AV000001',name:'Rohen Tahir'},'missing-asset');image.src='../assets/profiles/AV000001-PROFIL.png';};
  apply(avatar,avatar.reason);image.src=avatar.src;
}
