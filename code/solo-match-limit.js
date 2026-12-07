
// Count completed individual turns by owner; evaluate only after both reached the chosen limit.
export function createSoloMatchLimit(limit){
 if(![0,30,60].includes(limit))throw Error('INVALID_SOLO_TURN_LIMIT');
 const counts={player1:0,player2:0},completed=new Set();let ended=false;
 return Object.freeze({complete({actor,turnId,hitPoints}){
  if(!Object.hasOwn(counts,actor)||!Number.isSafeInteger(turnId)||turnId<1)throw Error('INVALID_COMPLETED_TURN');
  const key=actor+':'+turnId;if(ended||completed.has(key))return {ended,duplicate:true,counts:{...counts}};
  completed.add(key);counts[actor]++;if(!limit||Object.values(counts).some(n=>n<limit))return {ended:false,counts:{...counts}};
  if(!hitPoints||!Object.values(hitPoints).every(Number.isFinite)||!Object.hasOwn(hitPoints,'player1')||!Object.hasOwn(hitPoints,'player2'))throw Error('INVALID_MATCH_HIT_POINTS');
  ended=true;return {ended:true,counts:{...counts},winner:hitPoints.player1===hitPoints.player2?null:hitPoints.player1>hitPoints.player2?'player1':'player2'};
 },snapshot(){return {limit,counts:{...counts},ended};}});
}
