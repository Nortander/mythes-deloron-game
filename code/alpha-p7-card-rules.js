// Pure decisions used by the native P7 effects; no payments, zones or UI here.
const CREATIONS=Object.freeze(['H000042','H000043']);
const pick=(length,random)=>{const n=random();if(!Number.isFinite(n)||n<0||n>=1)throw Error('INVALID_GAME_RANDOM');return Math.floor(n*length);};
export function sartariusCreationPlan({handFree,boardFree,random}){
  if(!Number.isSafeInteger(handFree)||handFree<0||!Number.isSafeInteger(boardFree)||boardFree<0)throw Error('INVALID_FREE_CAPACITY');
  const ids=[...CREATIONS];if(handFree===1||(handFree===0&&boardFree===1)){if(pick(2,random)===1)ids.reverse();}
  return ids.map(id=>({id,zone:handFree>0?(handFree--,'hand'):boardFree>0?(boardFree--,'board'):'refused'}));
}
export function lordKnightOwnBonus(gains){
  if(!Number.isSafeInteger(gains)||gains<0)throw Error('INVALID_PERMANENT_GAIN_COUNT');
  return{atk:Math.min(7,gains),pdvMax:Math.min(4,gains)};
}
export function chooseProducedResource(vector,random){
  const keys=Object.keys(vector||{}).filter(k=>Number(vector[k])>0);
  return keys.length===0?null:keys.length===1?keys[0]:keys[pick(keys.length,random)];
}
export function createOccurrenceBonuses(){
  const aliases=new Map();let generation=0;
  function get(id){return aliases.get(id)||null;}
  function ensure(id,cardId){if(typeof id!=='string'||!id||typeof cardId!=='string'||!cardId)throw Error('MISSING_PHYSICAL_OCCURRENCE');let p=get(id);if(!p){p={cardId,atk:0,pdvMax:0,production:{},bazar:0,genericSpellCost:false,lordGains:0};aliases.set(id,p);}return p;}
  function alias(destination,source){const p=get(source);if(!p||!destination)return null;const existing=get(destination);if(existing&&existing!==p)throw Error('OCCURRENCE_ALIAS_COLLISION');aliases.set(destination,p);return p;}
  function reset(){aliases.clear();generation++;}
  return Object.freeze({get,ensure,alias,reset,snapshot(){return{generation,entries:[...aliases].map(([id,value])=>({id,...structuredClone(value)}))};}});
}
