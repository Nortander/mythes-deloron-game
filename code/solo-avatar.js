// The Sombre checks only servants still in the draw pile (Daddy, P7A).
export function sombreDeckBonus(drawPile,cards,faction){
 const factions=new Set(drawPile.map(entry=>cards[typeof entry==='string'?entry:entry.id||entry.cardId]).filter(c=>c?.type==='Serviteur').map(c=>c.fac));
 return factions.has('hum')&&factions.has('orc')?{atk:faction==='hum'?2:0,pdvMax:faction==='orc'?2:0}:{atk:0,pdvMax:0};
}
export function soloAvatarDefinition(id,definitions,catalogue){
 const portrait='AVP'+id.slice(2)+'.png',known=Object.entries(definitions).find(([key,value])=>value.portrait===portrait&&key===value.characterId)?.[1];if(known)return known;
 if(id!=='AV000002')throw Object.assign(Error('SOLO_AVATAR_RUNTIME_UNAVAILABLE'),{code:'SOLO_AVATAR_RUNTIME_UNAVAILABLE'});
 const source=catalogue.cards.find(c=>c.id===id);if(!source)throw Error('SOLO_AVATAR_SOURCE_UNAVAILABLE');
 const value={characterId:'sombre',name:source.name,portrait,avatarCap:'hum',tip:source.model.description,deck:[],startOui:[],startMaybe:[]};definitions.sombre=value;return value;
}
export function installSoloAvatarPassives(){
 const eligible=fc=>{const p=playerState(fc?.dataset?.player);return p?.characterId==='sombre'&&['hum','orc'].includes(CARDS_DATA[fc.dataset.id]?.fac);};
 const layer=AlphaP7.usesStatLayer;AlphaP7.usesStatLayer=fc=>layer(fc)||eligible(fc)||fc?.dataset?.p7aSombreParticipant==='1';
 const passive=batch05PassiveBuffFor;batch05PassiveBuffFor=function(fc){const result=passive(fc),p=playerState(fc?.dataset?.player);if(eligible(fc)){fc.dataset.p7aSombreParticipant='1';if(!p.batch08AvatarPassivesDisabled){const bonus=sombreDeckBonus(p.drawPile,CARDS_DATA,CARDS_DATA[fc.dataset.id].fac);result.atk+=bonus.atk;result.pdvMax+=bonus.pdvMax;if(bonus.atk||bonus.pdvMax)result.sources.push('sombre');}}return result;};
 const hand=batch08HandCardData;batch08HandCardData=function(id,printed,player,occurrence){const value=hand(id,printed,player,occurrence),p=playerState(player);if(p?.characterId!=='sombre'||p.batch08AvatarPassivesDisabled||value.type!=='Serviteur')return value;const bonus=sombreDeckBonus(p.drawPile,CARDS_DATA,value.fac);return{...value,atk:Number(value.atk)+bonus.atk,pdv:Number(value.pdv)+bonus.pdvMax};};
 let syncing=false;const sync=()=>{if(syncing)return;syncing=true;try{syncBatch05Passives();}finally{syncing=false;}};
 const draw=drawCardFromRuntimeDeck;drawCardFromRuntimeDeck=function(...args){const result=draw(...args);sync();return result;};
 const move=moveRuntimeZoneEntry;moveRuntimeZoneEntry=function(...args){const result=move(...args);if(result?.success)sync();return result;};
}
