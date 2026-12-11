import './alpha-p7-scenarios.js';
const resources={classical:{aria:12,lenya:12,bois:12,fer:12,nourriture:12,pierre:12,selene:12},souls:0};
const base=()=>({hand:[],drawPile:Array(12).fill('H000018'),resources,initialSupplyCardId:'R000020',initialSupplyMultiplier:12,servants:[],avatarHp:40});
const definitions={
 lore:{label:'Lore — Bazar, Collecteur et Autel',one:{hand:['R000025','R000020','R000010']}},
 descriptions:{label:'Capacités — Enchanteur et Seigneur-chevalier',one:{hand:['H000045','H000044']}},
 sartarius:{label:'Sartarius — texte, aura et créations',one:{hand:['H000039'],servants:[{id:'H000039',prepared:true},{id:'H000042',prepared:true}]}},
 zarim:{label:'Zarim — bonus physique en main puis terrain',one:{hand:['H000041'],drawPile:['H000018','H000042']}},
 lord:{label:'Seigneur-chevalier — gain et couleurs',one:{hand:['H000042'],servants:[{id:'H000044',prepared:true},{id:'H000042',prepared:true}]},two:{servants:[{id:'H000005',prepared:true}]}},
 stacks:{label:'Bonus cumulés — Zarim, Seigneur et aura',one:{hand:['H000041'],drawPile:['H000018','H000044'],servants:[{id:'H000039',prepared:true}]}},
 shan:{label:'Remède — sans Shan, cible blessée',one:{hand:['S000070','S000070'],servants:[{id:'H000018',pdv:2,pdvMax:6,prepared:true}]},two:{servants:[{id:'H000005',prepared:true}]}},
 'shan-cost':{label:'Remède — Shan présente, coût 1',one:{hand:['S000070'],servants:[{id:'H000038',prepared:true},{id:'H000018',pdv:2,pdvMax:6,prepared:true}]}},
 'shan-refusal':{label:'Remède — ressources insuffisantes',one:{hand:['S000070'],resources:{},initialSupplyCardId:null,servants:[{id:'H000018',pdv:2,pdvMax:6,prepared:true}]}}
};
for(const[key,def]of Object.entries(definitions))SCENARIOS['alpha-p7a-'+key]={label:'P7A — '+def.label,participants:['p7Player','p7Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:{...base(),...def.one},player2:{...base(),resources:{},initialSupplyCardId:null,...def.two}}};
const select=document.getElementById('scenarioSelect');for(const id of Object.keys(SCENARIOS).filter(k=>k.startsWith('alpha-p7a-')))if(select&&!select.querySelector('option[value="'+id+'"]'))select.add(new Option(SCENARIOS[id].label,id));
window.AlphaP7AScenarios=Object.freeze(Object.keys(definitions).map(k=>'alpha-p7a-'+k));

Promise.all([window.PartCardPresentationFetch,window.PartScenarioRegistrationReady]).then(()=>window.PartCardPresentationResolve(true),error=>window.PartCardPresentationReject(error));
