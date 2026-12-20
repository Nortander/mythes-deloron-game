// Uniform permutation conditioned on >=2 supply occurrences in the first ten draws.
// This is an opening constructor only: callers never invoke it on later draws/returns.
const choose=(n,k)=>{if(k<0||k>n)return 0;let v=1;for(let i=1;i<=k;i++)v=v*(n-k+i)/i;return v;};
export function conditionedSupplyOpening(cards,{isSupply,random,windowSize=10,minimum=2}={}){
 if(!Array.isArray(cards)||typeof isSupply!=='function'||typeof random!=='function')throw Error('INVALID_OPENING_CONTEXT');
 const size=Math.min(windowSize,cards.length),supplies=cards.filter(isSupply),others=cards.filter(c=>!isSupply(c));if(supplies.length<minimum||size<minimum)throw Object.assign(Error('DECK_REQUIRES_TWO_SUPPLIES'),{code:'DECK_REQUIRES_TWO_SUPPLIES'});
 const roll=()=>{const r=random();if(!Number.isFinite(r)||r<0||r>=1)throw Error('INVALID_GAME_RANDOM');return r;};
 const shuffle=list=>{for(let i=list.length-1;i>0;i--){const j=Math.floor(roll()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;};
 const weights=[];for(let k=Math.max(minimum,size-others.length);k<=Math.min(size,supplies.length);k++)weights.push({k,weight:choose(supplies.length,k)*choose(others.length,size-k)});
 let selected=weights.at(-1).k,value=roll()*weights.reduce((n,x)=>n+x.weight,0);for(const x of weights){value-=x.weight;if(value<0){selected=x.k;break;}}
 shuffle(supplies);shuffle(others);const prefix=shuffle([...supplies.slice(0,selected),...others.slice(0,size-selected)]),suffix=shuffle([...supplies.slice(selected),...others.slice(size-selected)]);
 const ordered=[...prefix,...suffix],positions=list=>list.map((card,index)=>({id:typeof card==='string'?card:card.id||card.cardId,occurrenceId:card.occurrenceId||null,position:index+1}));
 return{cards:ordered,audit:{rule:'P8D-two-supplies-in-initial-ten',windowSize:size,minimum,suppliesInWindow:selected,totalSupplies:supplies.length,appliedOnce:true,before:positions(cards),after:positions(ordered)}};
}
