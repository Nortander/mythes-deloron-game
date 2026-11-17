import {effectiveMusicVolume} from './settings-model.js';
export function previewSettings(settings,audio){
  window.EloronMusicVolume.apply(audio,effectiveMusicVolume(settings));
  audio.muted=!settings.musicEnabled;
  const exponent=2**((50-settings.gamma)/25);
  for(const node of document.querySelectorAll('#settings-gamma feFuncR,#settings-gamma feFuncG,#settings-gamma feFuncB'))node.setAttribute('exponent',String(exponent));
  for(const id of ['profile-portrait','calibration'])document.getElementById(id).style.filter=`url(#settings-gamma) brightness(${.1+.9*settings.brightness/100})`;
  document.getElementById('interface-sample').style.transform=`scale(${settings.interfaceScale/100})`;
  document.getElementById('text-sample').style.fontSize=(14*settings.textScale/100)+'px';
  const size=16+(settings.cursorSize-1)*4;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${Math.round(size*4/3)}" viewBox="0 0 24 32"><path d="M3 2V26L9 21L15 31L19 29L13 19H23Z" fill="#fff0ce" stroke="#201809" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 9V20L10 17H16Z" fill="#c8a84b"/></svg>`;
  document.body.style.setProperty('--preview-cursor',`url("data:image/svg+xml,${encodeURIComponent(svg)}") ${Math.round(size/8)} ${Math.round(size/12)}, auto`);
}
