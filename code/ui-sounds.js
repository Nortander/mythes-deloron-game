import './sounds.js';
export const uiSuccess=(category='click')=>window.EloronSounds.ui(category);
export const uiRefusal=()=>window.EloronSounds.ui('refusal');
export function uiNavigation(category='click'){sessionStorage.setItem('eloron-ui-navigation',JSON.stringify({category,at:Date.now()}));}
export function simpleButtons(ids,category='click'){for(const id of ids){const node=document.getElementById(id);if(node)node.dataset.uiSound=category;}}
const saved=sessionStorage.getItem('eloron-ui-navigation');sessionStorage.removeItem('eloron-ui-navigation');if(saved){try{const p=JSON.parse(saved);if(Date.now()-p.at<5000)uiSuccess(p.category);}catch{}}
// Only declared synchronous actions reach this path. Async/refusing actions report their own outcome.
document.addEventListener('click',e=>{const node=e.target.closest?.('[data-ui-sound]');if(!node||node.disabled||node.getAttribute('aria-disabled')==='true')return;if(node.tagName==='A'){if(!e.defaultPrevented)uiNavigation(node.dataset.uiSound);}else uiSuccess(node.dataset.uiSound);});
