// Read-only structural witnesses. Payment and evolution use the production engine functions.
(() => {
 'use strict';
 const avatarKeys={AV000001:'rohen',AV000002:'sombre',AV000003:'undergast',AV000004:'shar',AV000005:'yria',AV000006:'gor',AV000007:'uram',AV000008:'hokhan',AV000009:'raith',AV000010:'ianna',AV000011:'mainArgent',AV000012:'zahaar',AV000013:'isgrimm',AV000014:'joueurFlute'};
 const copy=x=>JSON.parse(JSON.stringify(x));
 const generation={EN000013:['S000068'],H000037:['S000064'],S000064:['S000065','S000066','S000067'],S000069:['DIV000021'],DIV000021:['S000069'],H000032:['S000057'],S000057:['H000033'],H000033:['S000058'],S000058:['H000034'],H000034:['S000059'],S000059:['H000035'],H000035:['S000060'],S000060:['H000036']};
 async function audit(decks,{maxStates=12000,maxTurns=14,signal=null,respectBazarRotation=false,generationRules={}}={}){
  const generationTable={...generation,...generationRules};
  const output={schemaVersion:1,bazarRotation:respectBazarRotation,method:'Reachable supply sequences; native production evolution and payment resolver; no game-state mutations',maxStates,maxTurns,decks:[]};
  for(const deck of decks){
   if(signal?.aborted)throw new DOMException('Audit annulé','AbortError');
   const counts=Object.fromEntries(deck.composition.map(c=>[c.id,c.quantity])),sources=deck.composition.filter(c=>c.type==='Approvisionnement');
   const unavailable=sources.filter(c=>!supplyDefinition(c.id)?.production&&!supplyDefinition(c.id)?.specialResolution);
   const pending=sources.filter(c=>AlphaP6Cards.cards[c.id]&&!AlphaP6Runtime.ready.has(c.id));
   const generated=new Map();for(const c of deck.composition)generated.set(c.id,{...c,generatedFrom:[]});for(const c of generated.values())for(const id of generationTable[c.id]||[]){if(!generated.has(id))generated.set(id,{id,name:CARDS_DATA[id]?.name||id,quantity:null,generatedFrom:[c.id]});else if(generated.get(id).quantity===null)generated.get(id).generatedFrom.push(c.id);}
   const records=[...generated.values()].map(c=>({id:c.id,name:c.name,quantity:c.quantity,generatedFrom:c.generatedFrom,generationProof:c.quantity===null?'not-yet-proven-as-a-complete-sequence':null,invocationRule:copy(invocationConditionRule(c.id)),baseCost:copy(getCanonicalCostDefinition(c.id)),effectiveCost:null,modifiers:[],status:'non-déterminé',witness:null,dependency:AlphaP6Cards.cards[c.id]&&!AlphaP6Runtime.ready.has(c.id)?'P6 mechanic pending':null}));
   const unresolved=new Set(records.map(r=>r.id)),initialSouls=deck.avatarId==='AV000008'?5:0;
   const initial={supplies:[],souls:initialSouls,reserve:initialSouls>0,used:{},turn:0,path:[]};
   let queue=[initial],cursor=0,visited=new Set(),exhausted=false;
   const score=s=>s.supplies.reduce((n,i)=>n+Object.values(i.currentProduction).reduce((a,b)=>a+b,0),0)+s.souls+s.supplies.length;
   const push=s=>{queue.push(s);let i=queue.length-1;while(i>0){const p=(i-1)>>1;if(score(queue[p])>=score(s))break;queue[i]=queue[p];i=p;}queue[i]=s;};
   const pop=()=>{const first=queue[0],last=queue.pop();if(queue.length){let i=0;while(i*2+1<queue.length){let j=i*2+1;if(j+1<queue.length&&score(queue[j+1])>score(queue[j]))j++;if(score(last)>=score(queue[j]))break;queue[i]=queue[j];i=j;}queue[i]=last;}return first;};
   const key=s=>JSON.stringify([s.supplies.map(i=>[i.cardId,i.currentProduction]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))),s.souls,s.reserve,s.used]);
   const vector=s=>{const v=createEmptyClassicalResources();for(const i of s.supplies)for(const k of RESOURCE_KEYS)v[k]+=Number(i.currentProduction[k]||0);return v;};
   while(queue.length&&cursor<maxStates&&unresolved.size){
    if(signal?.aborted)throw new DOMException('Audit annulé','AbortError');
    const state=pop();cursor++;const v=vector(state),test=makeRuntimeCostTestPlayer(v,state.souls);test.characterId=avatarKeys[deck.avatarId];test.startingDeckCardIds=deck.composition.flatMap(c=>Array(c.quantity).fill(c.id));
    for(const record of records){if(!unresolved.has(record.id))continue;const card=CARDS_DATA[record.id];if(!card||!record.baseCost)continue;
     const modifier=AVATAR_COST_MODIFIERS[test.characterId];const mods=modifier&&modifierAppliesTo(modifier,{player:test,card,cardId:record.id,printedCost:record.baseCost})?[modifier]:[];
     const paid=evaluateCardAffordability({player:test,cardId:record.id,modifiers:mods});record.effectiveCost=copy(paid.effectiveCost);record.modifiers=copy(paid.appliedModifiers);
     if(paid.playable){record.resourceStatus=paid.appliedModifiers.length?'jouable-sous-conditions-identifiées':'jouable-sans-réduction-particulière';const rule=record.invocationRule,ruleText=JSON.stringify(rule?.condition||{}),staticRule=!rule||(!/friendly-|avatar|graveyard|sacrific/i.test(ruleText));const condition=staticRule?evaluateInvocationCondition(record.id,{player:test}):null;record.invocationCheck=condition?copy(condition):{allowed:null,reason:'Dynamic board/health prerequisite requires an additional native sequence'};const blocked=record.dependency||record.generationProof||condition?.allowed===false||!staticRule;record.status=blocked?'non-déterminé-conditions-ou-chaîne-générée':record.resourceStatus;record.witness={turn:state.turn,sequence:state.path,simultaneousResources:v,souls:state.souls,supplySlots:state.supplies.length+(state.reserve?1:0),paymentPlan:copy(paid.paymentPlan),conditions:['Availability of these drawn supply cards; structural possibility, not guaranteed draw/tempo',...(state.souls?['Soul reserve must not have been consumed by earlier plays']:[])]};unresolved.delete(record.id);}
    }
    if(state.turn>=maxTurns)continue;
    function enqueue(next){const k=key(next);if(visited.has(k))return;visited.add(k);push(next);}
    // Every branch uses at most one supply action per turn; age vectors evolve together.
    const advance=()=>{const next=copy(state);next.turn++;next.supplies=next.supplies.filter(i=>{const d=supplyDefinition(i.cardId)?.production;return d?.kind!=='scaling'||!applyScalingProductionUpdate(i,d).shouldRemove;});return next;};
    const advances=()=>{let states=[advance()];if(respectBazarRotation){for(let index=0;index<state.supplies.length;index++){if(state.supplies[index].cardId!=='R000025')continue;const previous=Object.keys(state.supplies[index].currentProduction).find(k=>Number(state.supplies[index].currentProduction[k])>0),expanded=[];for(const item of states)for(const resource of RESOURCE_KEYS.filter(k=>k!==previous)){const branch=copy(item),rank=state.supplies.slice(0,index+1).filter(i=>i.cardId==='R000025').length-1,instance=branch.supplies.filter(i=>i.cardId==='R000025')[rank];if(!instance||instance.cardId!=='R000025')throw Error('Bazar audit identity changed');instance.currentProduction={[resource]:Number(supplyDefinition('R000025').production.amount)};instance.productionState.currentVector=copy(instance.currentProduction);branch.path.push({turn:branch.turn,action:'choose-bazar',previous,resource});expanded.push(branch);}states=expanded;}}return states;};
    for(const waited of advances()){waited.path.push({turn:waited.turn,action:'wait',production:vector(waited)});enqueue(waited);}
    for(const supply of sources){if((state.used[supply.id]||0)>=counts[supply.id]||pending.some(c=>c.id===supply.id))continue;const def=supplyDefinition(supply.id);if(!def)continue;
     if(supply.id==='R000027')continue; // conditional/evolving production needs its own proven witness
     const soul=def.specialResolution?.type==='addSouls',slots=state.supplies.length+(state.reserve?1:0);if(slots>=6&&(!soul||!state.reserve))continue;
     const variants=def.production?.kind==='choice'?RESOURCE_KEYS.map(k=>({[k]:Number(def.production.amount||3)})):[def.production?productionInitialVector(def.production):null];
     for(const production of variants)for(const next of advances()){if(!soul&&!production)continue;next.used[supply.id]=(next.used[supply.id]||0)+1;
      if(soul){next.souls+=def.specialResolution.amount;next.reserve=true;}else next.supplies.push({cardId:supply.id,currentProduction:copy(production),productionState:{currentVector:copy(production)}});
      next.path.push({turn:next.turn,action:'play-supply',id:supply.id,production:production?copy(production):null,souls:next.souls,slots:next.supplies.length+(next.reserve?1:0)});enqueue(next);
     }
    }
    if(cursor%150===0)await new Promise(r=>setTimeout(r,0));
   }
   exhausted=queue.length===0;
   for(const r of records){if(!r.witness)r.obstruction={reason:'No witness in the bounded search; not a proof of impossibility',unavailableSupplyIds:unavailable.map(c=>c.id),pendingSupplyIds:pending.map(c=>c.id),conditionalEffectsNotAssumed:true};}
   output.decks.push({deckId:deck.deckId,avatarId:deck.avatarId,compositionStatus:deck.status,compositionIssues:deck.issues,conditionalMechanics:deck.composition.filter(c=>['R000027','R000028','R000031','EN000014','N000014','H000038','S000070','S000023','S000061','S000062','MV000005','MV000004','S000050'].includes(c.id)).map(c=>({id:c.id,name:c.name,treatment:'Native rule retained; any extra production/reduction/rescue path without a preceding legal payment witness remains non-determined'})),visited:cursor,exhausted,remainingQueue:queue.length,cards:records,coverage:records.filter(r=>r.witness).length,total:records.length,notes:['Six supply slots including a persistent soul reserve','No independent sum of per-resource maxima','Fixed/scaling/Bazar/soul supply effects and initial harvest production; conditional cemetery growth, Skerg improvements and spell reductions are not guessed: their extra paths remain non-determined','New-card prerequisites and unresolved mechanics remain separate playability dependencies','No draw reliability or complete match success claim']});
  }return output;
 }
 window.AlphaP6ResourceAudit={audit};
})();
