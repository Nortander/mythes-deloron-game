(() => {
 'use strict';
 const select=document.getElementById('scenarioSelect');
 const ids=Object.keys(SCENARIOS).filter(id=>id.startsWith('alpha-p6-'));
 for(const[id,index]of ids.map((id,index)=>[id,index])){const scenario=SCENARIOS[id];scenario.p6Seed=Number.isInteger(scenario.p6ZerbiteBranch)?6301+scenario.p6ZerbiteBranch:6101+index;if(select&&!select.querySelector('option[value="'+id+'"]'))select.add(new Option(scenario.label,id));}
 const apply=applySelectedScenario;applySelectedScenario=function(...args){const id=selectedScenarioId(),scenario=SCENARIOS[id];if(scenario?.p6Seed){let state=scenario.p6Seed>>>0;window.__mythesRandom=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};}return apply(...args);};
 AlphaP6Runtime.scenarioSeeds=Object.fromEntries(ids.map(id=>[id,SCENARIOS[id].p6Seed]));
})();

// Reproducible E subcase: a seeded native draw, never a forced production branch.
(()=>{
 const setup=applyScenarioTestSetup;
 applyScenarioTestSetup=function(...args){
  if(selectedScenarioId()!=='alpha-p6-dynamic'||new URLSearchParams(location.search).get('case')!=='burn-first')return setup(...args);
  const original=activeScenario.testSetup.player1;
  activeScenario.testSetup.player1={...original,hand:original.hand.filter(id=>id!=='DIV000019'),servants:[{id:'DIV000019',prepared:true}]};
  let result;try{result=setup(...args);}finally{activeScenario.testSetup.player1=original;}
  let state=100;window.__mythesRandom=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  AlphaP6Runtime.dynamic.syncStrangers(player1);return result;
 };
})();
