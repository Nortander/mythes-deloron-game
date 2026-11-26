// The destination is fixed locally, never taken from an arbitrary URL parameter.
export function installSoloReturn({container,navigate}){
  if(new URL(location.href).searchParams.get('from')!=='solo'||!container)return;
  const a=document.createElement('a');a.className='solo-return-link';a.href=new URL('./preparation-solo.html',import.meta.url).href;a.textContent='Retour à la préparation';
  a.addEventListener('click',event=>{event.preventDefault();navigate(a.href);});container.insertBefore(a,container.querySelector('#return-menu,#collection-count'));
}
