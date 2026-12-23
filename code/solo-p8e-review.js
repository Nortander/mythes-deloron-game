import {prepareP8DFixture} from './solo-p8d-review.js';
export const P8E_AI_CASES=['heal-full','heal-minor','heal-wounded','heal-cleanse','heal-lifesaving','heal-options','heal-buffed','heal-sequence','ashawe','fire','mirror'];
export async function prepareP8EFixture(kind,rt){
 if(!P8E_AI_CASES.includes(kind))throw Error('P8E_UNKNOWN_FIXTURE');await prepareP8DFixture('sacrifice-unhelpful',rt);
 for(const p of[player1,player2]){qs(playerZoneSelector(p,'servants')).innerHTML=Array.from({length:6},()=>'<div class="slot"></div>').join('');while(p.hand.length)removeHandCardAt(p,p.hand.length-1);}
 const put=(p,id,{atk=4,max=10,hp=max}={})=>{const slot=qs(playerZoneSelector(p,'servants')).querySelector('.slot');slot.outerHTML=buildFC(id,p.key);const fc=livingServantCardsForPlayer(p).at(-1);fc.dataset.atk=fc.dataset.batch05BaseAtk=String(atk);fc.dataset.pdvMax=fc.dataset.batch05BasePdvMax=String(max);fc.dataset.pdv=String(hp);fc.querySelector('.fc-atk-val').textContent=String(atk);fc.querySelector('.fc-pdv-val').textContent=String(hp);delete fc.dataset.new;delete fc.dataset.exhausted;fc.classList.remove('fc-summoning-sick','fc-exhausted');fc.querySelectorAll('.fc-new-badge,[data-prepares]').forEach(n=>n.remove());return fc;};
 const hand=id=>addCardToHand(player2,id,{refresh:false});
 if(kind.startsWith('heal-')){
  const target=put(player2,'H000019',{atk:7,max:kind==='heal-buffed'?16:10,hp:kind==='heal-full'||kind==='heal-cleanse'||kind==='heal-buffed'?10:kind==='heal-minor'||kind==='heal-lifesaving'?9:2});
  if(kind==='heal-cleanse')applyBatch04Hypnosis(target,{turns:3,sourceCardId:'S000002'});
  if(kind==='heal-lifesaving')put(player1,'H000018',{atk:9,max:30,hp:30});else put(player1,'H000005',{atk:0,max:30,hp:30});
  hand(kind==='heal-minor'||kind==='heal-cleanse'||kind==='heal-wounded'?'S000070':'S000010');if(kind==='heal-options'||kind==='heal-sequence')hand('S000070');
  if(kind==='heal-sequence')put(player2,'H000018',{atk:2,max:6,hp:2});
 }else if(kind==='mirror'){player2.characterId='mainArgent';hand('H000018');hand('S000010');put(player1,'H000018',{atk:3,max:30});put(player1,'H000018',{atk:9,max:30});}
 else{hand(kind==='ashawe'?'EDB000017':'EN000016');if(kind==='ashawe'){put(player2,'H000018',{atk:3,max:5});put(player1,'B000018',{atk:0,max:20});}}
 const slot=qs(playerZoneSelector(player2,'appro')).querySelector('.slot-appro');slot.outerHTML=buildFC('R000020',player2.key);const fc=qs(playerZoneSelector(player2,'appro')).querySelector('.fc'),instance=registerSupplyInstance(player2,fc);for(const resource of RESOURCE_KEYS)instance.currentProduction[resource]=10;projectSupplyInstanceToDom(player2,instance,fc);recomputeClassicalResources(player2);
 renderAllHands();updateDeckCount(player1);updateDeckCount(player2);document.getElementById('p8d-review-state')?.remove();const banner=document.createElement('p');banner.id='p8e-ai-fixture';banner.style.cssText='position:fixed;left:25%;right:25%;top:8px;z-index:8000;background:#14202c;color:#d9edf8;border-left:3px solid #80a5bd;padding:8px 12px;font:14px/1.4 Georgia;pointer-events:none';banner.textContent='RECETTE P8E — état artificiel en mémoire : '+kind+'. FIN DE TOUR laisse agir l’IA native. Aucun deck, profil ou résultat durable modifié.';document.body.append(banner);
 window.P8EReviewFixture={kind,artificial:true,turn:turnSequence,initialOwn:livingServantCardsForPlayer(player2).map(targetSummary),hand:[...player2.hand]};return P8EReviewFixture;
}
export function attachP8EReview(rt){const kind=new URLSearchParams(location.search).get('p8e');if(!P8E_AI_CASES.includes(kind)||rt.session.recipe?.version!==1||!rt.session.profileId.startsWith('recette-p8d-'))return;const timer=setInterval(()=>{if(!rt.isLive()){clearInterval(timer);return;}if(rt.snapshot().started&&currentPlayer==='player1'&&rt.canCommand()&&!rt.ai.running){clearInterval(timer);prepareP8EFixture(kind,rt).catch(error=>rt.fail(error));}},120);addEventListener('pagehide',()=>clearInterval(timer),{once:true});}
