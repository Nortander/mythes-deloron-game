import {enhanceScrollbars} from './scrollbars.js';
export function enhanceSettingsScrollbars(){
  if(!document.body.classList.contains('settings-page'))return()=>{};
  return enhanceScrollbars({selector:'.settings-column,.profiles-panel,.profile-scroll,.shortcut-list',container:document.getElementById('settings-content'),pageLabel:'Paramètres'});
}
enhanceSettingsScrollbars();
