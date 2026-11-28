(() => {
 'use strict';
 const rt=AlphaP6Runtime,shadow=rt.shadows,SHADOW='DIV000021';
 // Renforts exiles the replaced army. A Shadow is explicitly exempt in every
 // zone; an ordinary enchanted departing servant still produces its Shadow.
 const renforts=resolveBatch15fRenforts;
 resolveBatch15fRenforts=async function(player,def){
  const p=playerState(player);
  if(!p||!def||!batch15fAvatarOptions(p).some(option=>option===def))return renforts(player,def);
  ensureBatch03HandOccurrences(p);
  const kept={hand:[],deck:[],graveyard:[],board:[]},departures=[];
  shadow.withInternalZoneMove(()=>{
   for(let i=p.hand.length-1;i>=0;i--)if(p.hand[i]===SHADOW){kept.hand.unshift({entry:p.hand[i],occurrenceId:batch03HandOccurrenceAt(p,i),index:i});p.hand.splice(i,1);p.batch03HandOccurrences.splice(i,1);}
   for(const zone of ['deck','graveyard']){batch15ETrackZone(p,zone);const arr=zoneArrayForPlayer(p,zone);for(let i=arr.length-1;i>=0;i--)if(getRuntimeCardId(arr[i])===SHADOW){kept[zone].unshift({entry:arr[i],identity:batch15EZoneIdentity(p,zone,i),index:i});arr.splice(i,1);}}
   for(const fc of livingServantCardsForPlayer(p)){const state=shadow.capture(fc);if(fc.dataset.id===SHADOW){const parent=fc.parentElement,index=[...parent.children].indexOf(fc),slot=document.createElement('div');slot.className='slot';slot.dataset.player=p.key;fc.replaceWith(slot);kept.board.push({fc,parent,index});}else if(state)departures.push(state);}
  });
  const make=createRuntimePlayer;let freshPlayer=null;
  createRuntimePlayer=function(next,key,...args){const fresh=make(next,key,...args);if(next===def&&key===p.key){freshPlayer=fresh;for(const item of kept.hand){fresh.hand.push(item.entry);batch03RegisterHandCard(fresh,fresh.hand.length-1,item.occurrenceId);}for(const zone of ['deck','graveyard'])for(const item of kept[zone]){const arr=zone==='deck'?fresh.drawPile:fresh.graveyard;arr.push({...item.identity,cardId:SHADOW});}}return fresh;};
  let result;
  try{result=await renforts(p,def);}
  finally{
   createRuntimePlayer=make;
   if(!freshPlayer){shadow.withInternalZoneMove(()=>{for(const item of kept.hand){const i=Math.min(item.index,p.hand.length);p.hand.splice(i,0,item.entry);p.batch03HandOccurrences.splice(i,0,item.occurrenceId);}for(const zone of ['deck','graveyard'])for(const item of kept[zone]){const arr=zoneArrayForPlayer(p,zone);const i=Math.min(item.index,arr.length);arr.splice(i,0,item.entry);batch15EAssignZoneIdentity(p,zone,i,item.identity);}});}
   for(const item of kept.board){const slot=item.parent.children[item.index];if(!slot?.classList.contains('slot'))throw Error('Protected Shadow lost its original position during Renforts');slot.replaceWith(item.fc);}
   for(const zone of ['deck','graveyard'])batch15ETrackZone(p,zone);
   renderAllHands();refreshCemeteryVisual(p);syncBatch05Passives();
  }
  for(const state of departures)await shadow.finishDeparture(state);
  rt.events.push({type:'renforts-protected-shadows',hand:kept.hand.length,deck:kept.deck.length,graveyard:kept.graveyard.length,board:kept.board.length,enchantedDepartures:departures.length});
  return result;
 };
})();
