// Uniform permutation conditioned on >=2 supply occurrences in the first ten draws.
// This is an opening constructor only: callers never invoke it on later draws/returns.
const choose=(n,k)=>{if(k<0||k>n)return 0;let v=1;for(let i=1;i<=k;i++)v=v*(n-k+i)/i;return v;};
export function conditionedSupplyOpening(cards,{isSupply,random,windowSize=10,minimum=2,handSize=0,isFavor=c=>/^PRST0000(?:0[1-9]|1[0-4])$/.test(typeof c==='string'?c:c.id||c.cardId)}={}){
 if(!Array.isArray(cards)||typeof isSupply!=='function'||typeof random!=='function')throw Error('INVALID_OPENING_CONTEXT');
 const size=Math.min(windowSize,cards.length),supplies=cards.filter(isSupply),others=cards.filter(c=>!isSupply(c));if(supplies.length<minimum||size<minimum)throw Object.assign(Error('DECK_REQUIRES_TWO_SUPPLIES'),{code:'DECK_REQUIRES_TWO_SUPPLIES'});
 const roll=()=>{const r=random();if(!Number.isFinite(r)||r<0||r>=1)throw Error('INVALID_GAME_RANDOM');return r;};
 const shuffle=list=>{for(let i=list.length-1;i>0;i--){const j=Math.floor(roll()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;};
 // Sample uniformly among permutations satisfying BOTH initial constraints. Bounded;
 // occurrences are partitioned, never removed, created or resolved during distribution.
 if(handSize>0){
  const h=Math.min(handSize,cards.length),tail=size-h,favors=others.filter(isFavor),ordinary=others.filter(c=>!isFavor(c));
  if(h>size||supplies.length+ordinary.length<h)throw Error('INITIAL_HAND_CONSTRAINT_IMPOSSIBLE');
  const states=[];
  for(let sh=0;sh<=Math.min(h,supplies.length);sh++)for(let st=0;st<=Math.min(tail,supplies.length-sh);st++)for(let ft=0;ft<=Math.min(tail-st,favors.length);ft++){
   if(sh+st<minimum)continue;
   const weight=choose(supplies.length,sh)*choose(ordinary.length,h-sh)*choose(supplies.length-sh,st)*choose(favors.length,ft)*choose(ordinary.length-h+sh,tail-st-ft);
   if(weight>0)states.push({sh,st,ft,weight});
  }
  if(!states.length)throw Error('INITIAL_HAND_CONSTRAINT_IMPOSSIBLE');
  let value=roll()*states.reduce((n,x)=>n+x.weight,0),selected=states.at(-1);
  for(const state of states){value-=state.weight;if(value<0){selected=state;break;}}
  const {sh,st,ft}=selected;shuffle(supplies);shuffle(ordinary);shuffle(favors);
  const hand=shuffle([...supplies.slice(0,sh),...ordinary.slice(0,h-sh)]);
  const next=shuffle([...supplies.slice(sh,sh+st),...favors.slice(0,ft),...ordinary.slice(h-sh,h-sh+tail-st-ft)]);
  const rest=shuffle([...supplies.slice(sh+st),...favors.slice(ft),...ordinary.slice(h-sh+tail-st-ft)]);
  const ordered=[...hand,...next,...rest],positions=list=>list.map((c,i)=>({id:typeof c==='string'?c:c.id||c.cardId,occurrenceId:c.occurrenceId||null,position:i+1}));
  return{cards:ordered,audit:{rule:'P8E-no-initial-favor-and-two-supplies-in-ten',handSize:h,windowSize:size,minimum,suppliesInWindow:sh+st,totalSupplies:supplies.length,initialFavors:0,appliedOnce:true,before:positions(cards),after:positions(ordered)}};
 }
 const weights=[];for(let k=Math.max(minimum,size-others.length);k<=Math.min(size,supplies.length);k++)weights.push({k,weight:choose(supplies.length,k)*choose(others.length,size-k)});
 let selected=weights.at(-1).k,value=roll()*weights.reduce((n,x)=>n+x.weight,0);for(const x of weights){value-=x.weight;if(value<0){selected=x.k;break;}}
 shuffle(supplies);shuffle(others);const prefix=shuffle([...supplies.slice(0,selected),...others.slice(0,size-selected)]),suffix=shuffle([...supplies.slice(selected),...others.slice(size-selected)]);
 const ordered=[...prefix,...suffix],positions=list=>list.map((card,index)=>({id:typeof card==='string'?card:card.id||card.cardId,occurrenceId:card.occurrenceId||null,position:index+1}));
 return{cards:ordered,audit:{rule:'P8D-two-supplies-in-initial-ten',windowSize:size,minimum,suppliesInWindow:selected,totalSupplies:supplies.length,appliedOnce:true,before:positions(cards),after:positions(ordered)}};
}
