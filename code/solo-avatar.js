import {mirrorDefense} from './solo-p8e-policy.js';
// The Sombre checks only servants still in the draw pile (Daddy, P7A).
export function sombreDeckBonus(drawPile,cards,faction){
 const factions=new Set(drawPile.map(entry=>cards[typeof entry==='string'?entry:entry.id||entry.cardId]).filter(c=>c?.type==='Serviteur').map(c=>c.fac));
 return factions.has('hum')&&factions.has('orc')?{atk:faction==='hum'?2:0,pdvMax:faction==='orc'?2:0}:{atk:0,pdvMax:0};
}
export const SOLO_AVATAR_IDENTITIES=Object.freeze({AV000001:'rohen',AV000002:'sombre',AV000003:'undergast',AV000004:'shar',AV000005:'yria',AV000006:'gor',AV000007:'uram',AV000008:'hokhan',AV000009:'raith',AV000010:'ianna',AV000011:'mainArgent',AV000012:'zahaar',AV000013:'isgrimm',AV000014:'joueurFlute'});
export function soloAvatarDefinition(id,definitions,catalogue){
 const characterId=SOLO_AVATAR_IDENTITIES[id],portrait='AVP'+id.slice(2)+'.png',source=catalogue.cards.find(c=>c.id===id);
 if(!characterId||!source)throw Error('SOLO_AVATAR_SOURCE_UNAVAILABLE');
 const known=definitions[characterId];if(known?.characterId===characterId&&known.portrait===portrait)return known;
 const value={characterId,name:source.name,portrait,avatarCap:'none',tip:source.model.description,deck:[],startOui:[],startMaybe:[]};definitions[characterId]=value;return value;
}
export function installSoloAvatarPassives(){
 installExtendedAvatarPassives();
 const eligible=fc=>{const p=playerState(fc?.dataset?.player);return p?.characterId==='sombre'&&['hum','orc'].includes(CARDS_DATA[fc.dataset.id]?.fac);};
 const layer=AlphaP7.usesStatLayer;AlphaP7.usesStatLayer=fc=>layer(fc)||eligible(fc)||fc?.dataset?.p7aSombreParticipant==='1';
 const passive=batch05PassiveBuffFor;batch05PassiveBuffFor=function(fc){const result=passive(fc),p=playerState(fc?.dataset?.player);if(eligible(fc)){fc.dataset.p7aSombreParticipant='1';if(!p.batch08AvatarPassivesDisabled){const bonus=sombreDeckBonus(p.drawPile,CARDS_DATA,CARDS_DATA[fc.dataset.id].fac);result.atk+=bonus.atk;result.pdvMax+=bonus.pdvMax;if(bonus.atk||bonus.pdvMax)result.sources.push('sombre');}}return result;};
 const hand=batch08HandCardData;batch08HandCardData=function(id,printed,player,occurrence){const value=hand(id,printed,player,occurrence),p=playerState(player);if(p?.characterId!=='sombre'||p.batch08AvatarPassivesDisabled||value.type!=='Serviteur')return value;const bonus=sombreDeckBonus(p.drawPile,CARDS_DATA,value.fac);return{...value,atk:Number(value.atk)+bonus.atk,pdv:Number(value.pdv)+bonus.pdvMax};};
 let syncing=false;const sync=()=>{if(syncing)return;syncing=true;try{syncBatch05Passives();}finally{syncing=false;}};
 const draw=drawCardFromRuntimeDeck;drawCardFromRuntimeDeck=function(...args){const result=draw(...args);sync();return result;};
 const move=moveRuntimeZoneEntry;moveRuntimeZoneEntry=function(...args){const result=move(...args);if(result?.success)sync();return result;};
}

// Avatar source: ONLINE-avatarRules.json, 18 December 2026; Ianna/Main d’argent
// timing confirmed by Daddy in this P8C conversation. No pseudo-servant substitution.
function installExtendedAvatarPassives(){
 const costs=getActiveCostModifiers;getActiveCostModifiers=function(context){const list=costs(context),p=playerState(context.player),enemy=opponentOf(p),card=context.card||CARDS_DATA[context.cardId];if(enemy?.characterId==='joueurFlute'&&!isBatch08AvatarPassiveDisabled(enemy)&&card?.type==='Serviteur')list.push({id:'avatar-flute-enemy-servants',sourceId:'AV000014',sourceKind:'avatar',priority:100,duration:'permanent',operations:[{type:'adjustTotal',amount:1}]});return list;};
 const damage=tryApplyAbilityDamage;tryApplyAbilityDamage=function(context={}){const p=playerState(context.sourcePlayer),bonus=p?.characterId==='shar'&&!isBatch08AvatarPassiveDisabled(p)&&CARDS_DATA[context.sourceCardId]?.type==='Sort'&&Number(context.amount)>0;return damage(bonus?{...context,amount:Number(context.amount)+2}:context);};
 const handCandidates=p=>{ensureBatch03HandOccurrences(p);return p.hand.map((cardId,index)=>({cardId,index,ownerKey:p.key,zone:'hand',occurrenceId:batch03HandOccurrenceAt(p,index)}));};
 const discard=async(p,candidate)=>{const index=p.batch03HandOccurrences.indexOf(candidate.occurrenceId);if(index<0||p.hand[index]!==candidate.cardId)return false;await window.AlphaP6Presentation?.flight({player:p,cardId:candidate.cardId,from:AlphaP6Presentation.physical(p,candidate.occurrenceId,'hand'),to:AlphaP6Presentation.zone(p,'cemetery'),occurrenceId:candidate.occurrenceId});const result=moveRuntimeZoneEntry({sourcePlayer:p,sourceZone:'hand',sourceIndex:index,targetPlayer:p,targetZone:'graveyard',reason:'avatar-discard'});refreshHand(p);refreshCemeteryVisual(p);return result.success;};
 const chooseDiscard=async(p,title)=>{const candidates=handCandidates(p);if(p.isAI)return [...candidates].sort((a,b)=>Number(CARDS_DATA[a.cardId]?.cost||0)-Number(CARDS_DATA[b.cardId]?.cost||0))[0]||null;return(await chooseZoneCards({decisionPlayer:p.key,title,prompt:'Choisissez une carte à envoyer au cimetière, ou annulez.',candidates,minCount:1,maxCount:1,canCancel:true}))[0]||null;};
 const targets=p=>getAffectableTargets({sourcePlayer:p,targets:livingServantCardsForPlayer(opponentOf(p)),sourceCardId:'AV000010',effectKind:'return-to-deck',isAbility:true});
 const canIanna=p=>p?.characterId==='ianna'&&!isBatch08AvatarPassiveDisabled(p)&&p.key===currentPlayer&&p.p8cIannaTurn!==turnSequence&&p.hand.length>0&&targets(p).length>0&&!gameOver;
 const useIanna=async(p,{targetInstance,occurrenceId}={})=>{p=playerState(p);if(!canIanna(p))return{success:false,reason:'ianna-unavailable'};const turn=turnSequence;let target=targetInstance?targets(p).find(n=>n.dataset.instance===targetInstance):null;if(!target){if(p.isAI)target=targets(p).sort((a,b)=>Number(b.dataset.atk||0)+Number(b.dataset.pdv||0)-Number(a.dataset.atk||0)-Number(a.dataset.pdv||0))[0];else target=(await chooseBoardTargets({title:'Ianna la Chanteuse',prompt:'Choisissez un serviteur adverse à renvoyer dans son deck.',targets:targets(p),minCount:1,maxCount:1,canCancel:true}))[0];}if(!target)return{success:false,reason:'cancelled'};const card=occurrenceId?handCandidates(p).find(c=>c.occurrenceId===occurrenceId):await chooseDiscard(p,'Ianna — défausse');if(!card||turn!==turnSequence||!canIanna(p)||!targets(p).includes(target))return{success:false,reason:'cancelled-or-stale'};
  if(!await discard(p,card))return{success:false,reason:'missing-discard'};p.p8cIannaTurn=turn;const result=await batch11bReturnServantToOwnerDeck(target,p,'AV000010','avatar-ianna');syncBatch05Passives();return result;};
 window.AlphaP8CAvatars={canIanna:player=>canIanna(playerState(player)),useIanna};
 const canMirror=p=>p?.characterId==='mainArgent'&&!isBatch08AvatarPassiveDisabled(p)&&p.p8eMirrorTurn!==turnSequence&&p.hand.length>0&&!gameOver;
 window.AlphaP8CAvatars.canMirror=player=>canMirror(playerState(player));
 const attack=attackAvatar;attackAvatar=async function(attacker,enemy){const p=playerState(enemy),turn=turnSequence;
  if(p?.p8eMirrorPending)return{success:false,reason:'mirror-decision-pending'};
  const legal=()=>attacker?.isConnected&&!attacker.dataset.dead&&attacker.dataset.player===currentPlayer&&playerKey(opponentOf(attacker.dataset.player))===p?.key&&attackTargetModel(attacker).avatar&&!gameOver&&turnSequence===turn;
  if(canMirror(p)&&legal()){
   p.p8eMirrorPending=true;
   try{
    const candidates=handCandidates(p),discardCost=Math.min(...candidates.map(c=>Number(CARDS_DATA[c.cardId]?.cost||0)));
    const relevant=!p.isAI||mirrorDefense({damage:Number(batch09ProtectrollReduction(p,Number(attacker.dataset.atk||0)).amount),hp:batch09AvatarHp(p),discardCost,readyDamage:livingServantCardsForPlayer(opponentOf(p)).filter(n=>attackTargetModel(n).avatar).map(n=>Number(batch09ProtectrollReduction(p,Number(n.dataset.atk||0)).amount))});
    const chosen=relevant?await chooseDiscard(p,'Main d’argent — annuler cette attaque'):null;
    if(chosen&&canMirror(p)&&legal()&&await discard(p,chosen)){
     p.p8eMirrorTurn=turn;attacker.dataset.camoBroken='1';batch06ApplyAttackExhaustion(attacker);
     window.AlphaP8B?.record('avatar-attack-cancelled',{avatarId:'AV000011',owner:p.key,turn,attacker:attacker.dataset.instance,attackCount:Number(attacker.dataset.batch15fAttacks||0),exhausted:attacker.dataset.exhausted==='1'});cancelAttack();return{success:true,cancelledByAvatar:true};
    }
   }finally{delete p.p8eMirrorPending;}
  }return legal()?attack(attacker,enemy):{success:false,reason:'illegal-or-stale-avatar-attack'};
 };
 const button=document.createElement('button');button.id='ianna-avatar-ability';button.textContent='Ianna : renvoyer un serviteur';button.hidden=true;button.style.cssText='position:fixed;left:6%;bottom:22%;z-index:1100;padding:8px;color:#ead9ab;background:#160e20;border:1px solid #c8a84b;border-radius:8px;font:13px Georgia';button.onclick=()=>window.AlphaP7Solo?.avatarAbility?.().catch(error=>window.AlphaP7Solo?.fail(error));document.body.append(button);
 const refresh=()=>{const p=typeof player1!=='undefined'?player1:null;button.hidden=p?.characterId!=='ianna';button.disabled=!canIanna(p)||!window.AlphaP7Solo?.canCommand();};const timer=setInterval(refresh,200);addEventListener('pagehide',()=>clearInterval(timer),{once:true});
}
