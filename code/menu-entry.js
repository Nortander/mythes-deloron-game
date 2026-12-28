// A direct menu URL initializes one persistent host in this same window.
(()=>{
 const menus=new Set(['menu-principal.html','bienvenue.html','parametres.html','collection.html','preparation-solo.html','alpha-p8-review.html','alpha-p8a-review.html','alpha-p8b-review.html','alpha-p8c-review.html','alpha-p8d-review.html','alpha-p8e-review.html','alpha-p8f-review.html','alpha-p8g-review.html','menu-p8f-comparison.html','campagnes.html','statistiques.html']);
 const filename=location.pathname.split('/').pop();
 const parentHost=()=>{try{return parent!==window&&parent.EloronMenuHost?.owns(window)?parent.EloronMenuHost:null;}catch{return null;}};
 window.EloronNavigate=(url)=>{const host=parentHost();if(host)return host.navigate(new URL(url,location.href).href);location.assign(url);};
 window.EloronNavigateReplace=(url)=>{const host=parentHost();if(host)return host.navigate(new URL(url,location.href).href,{replace:true});location.replace(url);};
 const host=parentHost();
 if(!host&&menus.has(filename)){const shell=new URL('./menu-hote.html',location.href);shell.searchParams.set('screen',location.pathname+location.search+location.hash);document.documentElement.style.visibility='hidden';location.replace(shell.href);return;}
 if(!host)return;
 window.EloronMenuBridge=host;host.entered(location.href);const reconcile=()=>host.reconcileVisibility();addEventListener('focus',reconcile);addEventListener('blur',reconcile);document.addEventListener('visibilitychange',reconcile);
 document.addEventListener('click',event=>{const a=event.target.closest?.('a[href]');if(!a||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||a.download||a.target&&a.target!=='_self')return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||!host.supports(u.href)||u.pathname===location.pathname&&u.search===location.search&&u.hash)return;if(a.dataset.uiSound)sessionStorage.setItem('eloron-ui-navigation',JSON.stringify({category:a.dataset.uiSound,at:Date.now()}));event.preventDefault();host.navigate(u.href);});
 for(const name of ['pointerdown','keydown','touchstart'])document.addEventListener(name,event=>host.nativeGesture(event),{capture:true,passive:true});
 addEventListener('pagehide',()=>host.clearPreview(),{once:true});
})();
