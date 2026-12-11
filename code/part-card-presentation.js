// Game-only projection of the validated Collection reference. Never mutates the catalogue or engine records.
const unwrapLore=value=>String(value||'').replace(/^\s*<(?:i|em)>([\s\S]*)<\/(?:i|em)>\s*$/i,'$1');
export function effectiveStatClasses({printedAttack,printedHealth,attack,health,maxHealth=health}){
 return {attack:attack<printedAttack?'red':attack>printedAttack?'grn':'',health:health<maxHealth||health<printedHealth?'red':health>printedHealth?'grn':''};
}
export function createPartCardPresentation(catalogue){
 const cards=new Map(catalogue.cards.map(c=>[c.id,c]));
 return Object.freeze({
  supplyLore:card=>cards.get(card?.id)?.type==='Approvisionnement'?unwrapLore(cards.get(card.id).model.lore):null,
  publicRecord(id,record){const card=cards.get(id);if(!card||record.batch10CopiedText||record.batch08MaraborcCopy)return record;const related=[...new Set([...(record.related||[]),...(card.model.relatedCardIds||[])])],lore=unwrapLore(card.model.lore),loreOnly=!!lore&&!card.model.detailedEffect&&!!card.model.loreClassification?.value?.startsWith('lore');
   return card.type==='Approvisionnement'?{...record,id,related,lore,cap:'',partLoreOnly:true}:{...record,id,related,cap:card.render.text,detail:card.render.detailed,lore,partLoreOnly:loreOnly};
  },
  stats(id,data,context={}){const base=cards.get(id),source=context.sourceElement,board=source?.matches?.('.fc[data-instance]');const value=board?{...data,atk:Number(source.dataset.atk),pdv:Number(source.dataset.pdv)}:data;return{data:value,classes:effectiveStatClasses({printedAttack:base?.atk??data.atk,printedHealth:base?.pdv??data.pdv,attack:value.atk,health:value.pdv,maxHealth:board?Number(source.dataset.pdvMax):value.pdv})};}
 });
}
export async function installPartCardPresentation({isPhysicalBonus}){
 const response=await fetch('./collection-catalogue.json');if(!response.ok)throw Error('PART_PRESENTATION_SOURCE_UNAVAILABLE');const view=createPartCardPresentation(await response.json());window.PartCardPresentation=view;
 const style=document.createElement('style');style.textContent=':root{--human-description-accent:#002fa7;--human-tooltip-accent:#26c4ec}.hc.hum[data-card-type="Serviteur"] .hc-desc-text :is(strong.kv,.canonical-keyword-inline,.card-keyword,.card-named-ability,a,a:link,a:visited,a:hover,a:focus),.canonical-card-preview.hum-fc[data-card-type="Serviteur"] .fz-desc-text :is(strong.kv,.canonical-keyword-inline,.card-keyword,.card-named-ability,a,a:link,a:visited,a:hover,a:focus),.fc.hum-fc[data-type="servant"] .fz-desc-text :is(strong.kv,.canonical-keyword-inline,.card-keyword,.card-named-ability,a,a:link,a:visited,a:hover,a:focus){color:var(--human-description-accent)!important}.canonical-keyword-tooltips[data-tooltip-faction="hum"] :is(strong.kv,.card-keyword,.card-named-ability){color:var(--human-tooltip-accent)}.part-effective-stats .fc-pdv-val.red,.part-effective-stats .fc-pdv-val-z.red{color:#ff5040!important}';document.head.append(style);
 const repaint=fc=>{if(!fc?.dataset||!isPhysicalBonus(fc))return;fc.classList.add('part-effective-stats');const {classes}=view.stats(fc.dataset.id,CARDS_DATA[fc.dataset.id],{sourceElement:fc});for(const[k,selector]of [['attack','.fc-atk-val'],['health','.fc-pdv-val']])for(const node of fc.querySelectorAll(selector)){node.classList.toggle('grn',classes[k]==='grn');node.classList.toggle('red',classes[k]==='red');}};
 const set=batch05SetStats;batch05SetStats=function(fc,...args){const result=set(fc,...args);repaint(fc);return result;};
 const update=batch03UpdateStats;batch03UpdateStats=function(fc,...args){const result=update(fc,...args);repaint(fc);return result;};
 const heal=applyHeal;applyHeal=function(fc,...args){const result=heal(fc,...args);repaint(fc);return result;};
 const damage=applyDamage;applyDamage=async function(fc,...args){const result=await damage(fc,...args);repaint(fc);return result;};
 const sync=syncBatch05Passives;syncBatch05Passives=function(...args){const result=sync(...args);for(const p of [player1,player2].filter(Boolean))for(const fc of livingServantCardsForPlayer(p))repaint(fc);return result;};
 return view;
}
