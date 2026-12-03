(() => {
 'use strict';
 const rt=AlphaP6Runtime,replacements={S000063:'S000065',S000034:'S000066',S000017:'S000067'};
 const normalizedExiles=new WeakSet();
 const enhanced=(p,id)=>p?.p6ZerbiteActive?(replacements[id]||id):id;
 function normalizeEntry(player,entry){const p=playerState(player),id=getRuntimeCardId(entry),next=enhanced(p,id);if(!id||id===next)return entry;if(typeof entry==='string')return next;const result={...entry,cardId:next};if(entry.id)result.id=next;return result;}
 const normalize=rt.normalizeZoneEntry;rt.normalizeZoneEntry=(player,entry)=>normalizeEntry(player,normalize?.(player,entry)??entry);
 function strengthen(player){const p=playerState(player);p.p6ZerbiteActive=true;ensureBatch03HandOccurrences(p);
  p.hand.forEach((id,index)=>{const next=enhanced(p,id);if(next===id)return;p.hand[index]=next;const origin=collectionBatch15EState.handOrigins.get(batch03HandOccurrenceAt(p,index));if(origin)origin.cardId=next;});
  for(const zone of ['deck','graveyard']){batch15ETrackZone(p,zone);const arr=zone==='deck'?p.drawPile:p.graveyard;arr.forEach((entry,index)=>{const identity=batch15EZoneIdentity(p,zone,index),next=normalizeEntry(p,entry);if(next!==entry){arr[index]=next;batch15EAssignZoneIdentity(p,zone,index,{...identity,cardId:getRuntimeCardId(next)});}});}
  p.removedFromGame??=[];p.removedFromGame.forEach((entry,index)=>{p.removedFromGame[index]=normalizeEntry(p,entry);});
  if(!normalizedExiles.has(p.removedFromGame)){const arr=p.removedFromGame,proxy=new Proxy(arr,{get(target,key,receiver){if(key==='push'||key==='unshift')return(...items)=>target[key](...items.map(entry=>normalizeEntry(p,entry)));if(key==='splice')return(start,count,...items)=>target.splice(start,count,...items.map(entry=>normalizeEntry(p,entry)));return Reflect.get(target,key,receiver);},set(target,key,value,receiver){return Reflect.set(target,key,typeof key==='string'&&/^\d+$/.test(key)?normalizeEntry(p,value):value,receiver);}});normalizedExiles.add(proxy);p.removedFromGame=proxy;}
  refreshHand(p);refreshCemeteryVisual(p);return p;
 }
 const add=addCardToHand;addCardToHand=function(player,id,options){const p=playerState(player);return add(player,enhanced(p,id),options);};
 const zoneAdd=addEntryToRuntimeZone;addEntryToRuntimeZone=function(player,zone,entry,options){return zoneAdd(player,zone,normalizeEntry(player,entry),options);};
 const reinforcements=resolveBatch15fRenforts;resolveBatch15fRenforts=async function(player,...args){const p=playerState(player),permanent=p?.p6ZerbiteActive;const result=await reinforcements(player,...args);if(permanent)strengthen(p);return result;};
 rt.isAutomaticDraw=(id)=>id==='S000064';
 rt.resolveAutomaticDraw=function(player,entry){const p=playerState(player),before=p.hand.length;strengthen(p);const variants=['S000065','S000066','S000067'],roll=Math.floor(gameRandom()*variants.length),fixtureBranch=activeScenario?.p6ZerbiteBranch,generatedId=variants[Number.isInteger(fixtureBranch)?fixtureBranch:roll],generated=addCardToHand(p,generatedId);moveResolvedSpellToGraveyard('S000064',p);recordCommittedSpell('S000064',p);const result={handled:true,success:true,generatedId,generated,handDelta:p.hand.length-before};rt.events.push({type:'zerbite-auto',turn:turnSequence,player:p.key,...result});return result;};
 const validation=validateCardActionStart;validateCardActionStart=function(context){if(context.cardId==='S000064')return{valid:false,reason:'automatic-draw-only'};return validation(context);};
 const initiative=triggerInitiative;triggerInitiative=async function(id,player,context={}){if(id!=='H000037')return initiative(id,player,context);const p=playerState(player),source=context.sourceInstanceId?document.querySelector('.fc[data-instance="'+CSS.escape(context.sourceInstanceId)+'"]'):findBoardCard(p,id);if(!canResolveServantAbility(source,{triggerType:'initiative'}))return{success:false,reason:'ability-locked'};const q=window.AlphaP6Presentation;if(q)await q.pulse(source,'hum',{event:'zerbite-source'});else pulseBatch03Ability(source,'initiative');
  for(let i=0;i<5;i++){
   if(q){await q.createdCard(p,'S000064',source,'sort');await q.flight({player:p,cardId:'S000064',from:source,to:q.zone(p,'deckBack'),occurrenceId:null,onArrival:()=>{addEntryToRuntimeZone(p,'deck','S000064');updateDeckCount(p);}});}
   else addEntryToRuntimeZone(p,'deck','S000064');
  }
  if(q)await q.pulse(q.zone(p,'deckBack'),'sort',{event:'tears-in-deck'});
  const draws=[];for(let i=0;i<2;i++)draws.push(q?await q.draw(p,id,'sort'):drawCardFromRuntimeDeck(p,{sourceCardId:id}));
  const result={success:true,added:5,draws};rt.events.push({type:'ancient-zerbite',turn:turnSequence,...result});
  if(q)await q.message("UNE SURVIVANTE DU MYTHIQUE ORDRE DES ZERBITES AURAIT CACHÉ CERTAINES DE SES PIERRES DE PUISSANCE. GLOIRE ET POUVOIR À QUI LES TROUVERA !");return result;};
 const sort=triggerSort;triggerSort=async function(id,player,context={}){if(!['S000065','S000066','S000067'].includes(id))return sort(id,player,context);const p=playerState(player),q=window.AlphaP6Presentation;q?.close();recordCommittedSpell(id,p);
  if(id==='S000065'){const outcomes=[];for(const target of [...livingServantCardsForPlayer(opponentOf(p))]){const amount=2+Math.floor(gameRandom()*2),before=targetSummary(target),died=await tryApplyAbilityDamage({sourcePlayer:p,sourceCardId:id,targetFC:target,amount,bypassInsensitive:true,directSpellDamage:true});outcomes.push({before,amount,died,after:targetSummary(target)});}const result={success:true,outcomes};rt.events.push({type:'reinforced-mental-shock',turn:turnSequence,...result});if(q)await q.message("UNE ONDE MENTALE CONTRACTE BRUTALEMENT LES ESPRITS LES PLUS VULNÉRABLES !");return result;}
  if(id==='S000066'){p.p6FullRescue=Number(p.p6FullRescue||0)+1;if(q)await q.message("SON POUVOIR RENFORCÉ PAR LA MAGIE DES ZERBITES, UN GUÉRISSEUR SE TIENT PRÊT À INTERVENIR EN URGENCE.");return{success:true,shields:p.p6FullRescue};}
  const result=await resolveQueteMagique(p,{sourceCardId:id,notify:false}),cheapest=[...(result.selected||[])].sort((a,b)=>a.cost-b.cost)[0],canCopy=cheapest&&cheapest.cardId!=='S000069',copy=canCopy?addCardToHand(p,cheapest.cardId):false;const combined={...result,copy,cheapestId:cheapest?.cardId||null,copyBlocked:cheapest&&!canCopy?'protected-card':null};rt.events.push({type:'reinforced-magic-quest',turn:turnSequence,...combined});if(q&&result.success)await q.message(COLLECTION_BATCH_15A_MESSAGES.S000017);return combined;
 };
 rt.tryFullRescue=function(fc,context){const p=playerState(fc?.dataset.player);if(!p||Number(p.p6FullRescue||0)<=0||Number(fc.dataset.pdvMax||0)<=0)return false;p.p6FullRescue--;delete fc.dataset.dead;const heal=applyHeal(fc,Number(fc.dataset.pdvMax));pulseBatch03Ability(fc,'full-magic-rescue');rt.events.push({type:'full-rescue',turn:turnSequence,player:p.key,heal,target:targetSummary(fc),remaining:p.p6FullRescue});return true;};
 rt.zerbite={enhanced,normalizeEntry,strengthen};for(const id of ['H000037','S000064','S000065','S000066','S000067'])rt.ready.add(id);
 const fixture={classical:{aria:30,lenya:30,selene:30,bois:30,fer:30,nourriture:30,pierre:30},souls:0};
 for(const[index,branch,base]of [[0,'choc','S000063'],[1,'secours','S000034'],[2,'quete','S000017']])SCENARIOS['alpha-p6-zerbite-'+branch]={label:'P6 '+['J','K','L'][index]+' — Branche zerbite '+branch,participants:['p6Player','p6Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,p6ZerbiteBranch:index,testSetup:{player1:{hand:['H000037',base],drawPile:branch==='quete'?['S000002','S000026']:['H000018'],graveyard:[base],resources:fixture,initialSupplyCardId:'R000020',initialSupplyMultiplier:15,servants:[],avatarHp:30},player2:{hand:[base],drawPile:[base],resources:{},servants:[{id:'H000005',pdv:12,pdvMax:12,prepared:true},{id:'H000006',pdv:12,pdvMax:12,prepared:true}],avatarHp:30}}};
 // J/K/L constrain only the generated branch; every other random effect keeps its seeded native distribution.
})();
