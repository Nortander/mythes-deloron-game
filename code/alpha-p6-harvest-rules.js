// The R000028 state machine, shared by match integration and focused tests.
((root)=>{
 'use strict';
 const amount=i=>Number(i.currentProduction?.nourriture||0);
 function state(i){i.productionState??={};return i.productionState.p6Harvest??={active:false,activatedAt:null,lastRecoveryTurn:null};}
 function set(i,value){i.currentProduction={...i.currentProduction,nourriture:value};i.productionState??={};i.productionState.currentVector={...i.currentProduction};}
 function activate(i,turn){const s=state(i);if(!s.active){s.active=true;s.activatedAt=turn;}}
 function protect(instances,present,wasPresent,turn){let changed=false;if(present){for(const i of instances){if(amount(i)<1){set(i,1);activate(i,turn);changed=true;}if(!wasPresent&&amount(i)===1&&!state(i).active){activate(i,turn);changed=true;}}}return changed;}
 function consume(instances,present,turn,random){const floor=present?1:0,eligible=instances.filter(i=>amount(i)>floor);if(!eligible.length)return null;const highest=Math.max(...eligible.map(amount)),ties=eligible.filter(i=>amount(i)===highest),selected=ties.length===1?ties[0]:ties[Math.min(ties.length-1,Math.floor(random()*ties.length))];set(selected,amount(selected)-1);if(amount(selected)===floor)activate(selected,turn);return selected;}
 function recover(instances,turn){const changed=[];for(const i of instances){const s=state(i);if(!s.active||s.activatedAt===turn||s.lastRecoveryTurn===turn)continue;s.lastRecoveryTurn=turn;set(i,Math.min(3,amount(i)+1));if(amount(i)===3)s.active=false;changed.push(i);}return changed;}
 root.AlphaP6HarvestRules={state,amount,protect,consume,recover};
})(typeof window==='undefined'?globalThis:window);
