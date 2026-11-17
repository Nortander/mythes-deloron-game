// Transitory destination until the next main-menu increment. Never a fake menu or dead link.
const AFTER_WELCOME = new URL('./parametres.html',import.meta.url);
const WELCOME = new URL('./bienvenue.html',import.meta.url);

export function leaveWelcome() { location.replace(AFTER_WELCOME.href); }
export function openWelcome() { location.replace(WELCOME.href); }
