// Array end is the native deck top. Insertion does not shuffle existing occurrences.
export function uniformIndex(count,random){if(!Number.isSafeInteger(count)||count<1)throw Error('INVALID_CHOICE_COUNT');const value=random();if(!Number.isFinite(value)||value<0||value>=1)throw Error('INVALID_GAME_RANDOM');return Math.floor(value*count);}
export function insertStoneKey(pile,key,random){const index=uniformIndex(pile.length+1,random);pile.splice(index,0,key);return index;}
export function chooseDoor(doors,random){return doors.length?doors[uniformIndex(doors.length,random)]:null;}
