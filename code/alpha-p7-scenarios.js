import './alpha-p7-runtime.js';

// Technical fixtures are isolated from the ordinary Solo launch path.
const rt=window.AlphaP7;
if(!rt)throw Error('P7_RUNTIME_NOT_READY');
CHARACTER_DEFS.p7Player={...CHARACTER_DEFS.p6Player,characterId:'p7Player',name:'Recette P7 — joueur'};
CHARACTER_DEFS.p7Enemy={...CHARACTER_DEFS.p6Enemy,characterId:'p7Enemy',name:'Recette P7 — adversaire'};
const resources={classical:{aria:30,bois:30,fer:30,lenya:30,nourriture:30,pierre:30,selene:30},souls:0};
const base=()=>({hand:[],drawPile:Array(12).fill('H000018'),startingDeckCardIds:Array(15).fill('EDG000001'),resources,initialSupplyCardId:'R000020',initialSupplyMultiplier:20,servants:[],avatarHp:30});
const definitions={
 'sartarius':{label:'Sartarius — créations et aura',one:{hand:['H000039','H000042','H000043'],servants:[{id:'H000039',prepared:true},{id:'H000042',prepared:true}]}},
 'urias':{label:'Urias — réduction, Colère divine et soins',one:{hand:['H000040'],servants:[{id:'H000040',prepared:true,pdv:6,pdvMax:9}]},two:{servants:[{id:'MV000001',prepared:true},{id:'H000005',prepared:true}]}},
 'zarim-servant':{label:'Zarim — serviteur permanent',one:{hand:['H000041'],drawPile:['H000018','H000042'],servants:[]}},
 'zarim-spell':{label:'Zarim — coût de sort',one:{hand:['H000041'],drawPile:['H000018','S000004'],servants:[]}},
 'zarim-supply':{label:'Zarim — production',one:{hand:['H000041'],drawPile:['H000018','R000001'],servants:[]}},
 'zarim-bazar':{label:'Zarim — Bazar',one:{hand:['H000041'],drawPile:['H000018','R000025'],servants:[]}},
 'zarim-echo':{label:'Zarim — Crypte familiale',one:{hand:['H000041'],drawPile:['H000018','R000021'],servants:[]}},
 'zarim-necropole':{label:'Zarim — Nécropole',one:{hand:['H000041'],drawPile:['H000018','R000027'],startingDeckCardIds:Array(15).fill('MV000001'),servants:[]}},
 'zarim-harvest':{label:'Zarim — Récolte hiémale',one:{hand:['H000041'],drawPile:['H000018','R000028'],servants:[]}},
 'lord':{label:'Seigneur-chevalier — gains et plafond',one:{hand:['H000042','H000043'],servants:[{id:'H000044',prepared:true},{id:'H000042',prepared:true},{id:'H000043',prepared:true}]}},
 'enchanter':{label:'Enchanteur — phases et aléas',one:{hand:['H000045'],servants:[{id:'H000045',prepared:true},{id:'H000005',prepared:true,pdv:2,pdvMax:5}]},two:{servants:[{id:'H000005',prepared:true},{id:'H000006',prepared:true}]}},
 'reserve':{label:'Réserve naturelle — contexte et protections',one:{hand:['R000032','S000001','S000030'],drawPile:['H000018']},two:{hand:['R000032'],drawPile:['R000032'],graveyard:['R000032']}}
};
for(const[key,def]of Object.entries(definitions))SCENARIOS['alpha-p7-'+key]={label:'P7 — '+def.label,participants:['p7Player','p7Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:{...base(),...def.one},player2:{...base(),...def.two}}};
const apply=applySelectedScenario;
applySelectedScenario=function(...args){const id=selectedScenarioId();if(id.startsWith('alpha-p7-')){let state=7107;window.__mythesRandom=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};}return apply(...args);};
const select=document.getElementById('scenarioSelect');for(const id of Object.keys(SCENARIOS).filter(id=>id.startsWith('alpha-p7-')))if(select&&!select.querySelector('option[value="'+id+'"]'))select.add(new Option(SCENARIOS[id].label,id));
window.AlphaP7Scenarios=Object.freeze(Object.keys(definitions).map(id=>'alpha-p7-'+id));
