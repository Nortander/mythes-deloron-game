import {cursorValue} from './interface-cursor.js';
import {effectiveMusicVolume} from './settings-model.js';
export function previewSettings(settings,audio){
  if(window.EloronMenuBridge)window.EloronMenuBridge.previewPreferences(settings);else window.EloronMusicVolume.apply(audio,effectiveMusicVolume(settings));
  audio.muted=!settings.musicEnabled;
  const exponent=2**((50-settings.gamma)/25);
  for(const node of document.querySelectorAll('#settings-gamma feFuncR,#settings-gamma feFuncG,#settings-gamma feFuncB'))node.setAttribute('exponent',String(exponent));
  for(const id of ['profile-portrait','calibration'])document.getElementById(id).style.filter=`url(#settings-gamma) brightness(${.1+.9*settings.brightness/100})`;
  document.getElementById('interface-sample').style.transform=`scale(${settings.interfaceScale/100})`;
  document.getElementById('text-sample').style.fontSize=(14*settings.textScale/100)+'px';
  document.body.style.setProperty('--preview-cursor',cursorValue(settings.cursorSize));
}
