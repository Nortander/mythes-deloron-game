import {activeProfile} from './profiles-core.js';

const AFTER_WELCOME = new URL('./menu-principal.html',import.meta.url);
const WELCOME = new URL('./bienvenue.html',import.meta.url);
const SETTINGS = new URL('./parametres.html',import.meta.url);

export function leaveWelcome() { window.EloronNavigateReplace(AFTER_WELCOME.href); }
export function openWelcome() { window.EloronNavigateReplace(WELCOME.href); }
export function openMenu() { window.EloronNavigate(AFTER_WELCOME.href); }
export function startupDestination(state) {
  if (!state.profiles.length) return WELCOME.href;
  if (!activeProfile(state)) return SETTINGS.href;
  return AFTER_WELCOME.href;
}
