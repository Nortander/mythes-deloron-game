import './alpha-p7b-scenarios.js';
const resources={classical:{aria:12,lenya:12,bois:12,fer:12,nourriture:12,pierre:12,selene:12},souls:0};
const base=()=>({hand:[],drawPile:[],resources:{},initialSupplyCardId:null,servants:[],avatarHp:40});
const target=(hp=5)=>({id:'H000005',atk:0,pdv:hp,pdvMax:hp,prepared:true});
for(const[key,targets]of Object.entries({one:[target(2),target()],two:[target(),target(2),target()],isolated:[target(2)]}))SCENARIOS['alpha-p7c-hallebardier-'+key]={label:'P7C — Hallebardier : '+key+' voisin(s), état technique',participants:['p7Player','p7Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:{...base(),servants:[{id:'H000019',prepared:true}]},player2:{...base(),servants:targets}}};
SCENARIOS['alpha-p7c-blues']={label:'P7C — deux bleus : Sartarius, Enchanteur, Hallebardier',participants:['p7Player','p7Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:{...base(),resources,initialSupplyCardId:'R000020',initialSupplyMultiplier:12,hand:['H000039','H000045','H000019']},player2:base()}};
SCENARIOS['alpha-p7c-old-human']={...SCENARIOS['alpha-p7c-blues'],label:'P7C — ancien Humain : Paladin gardien',testSetup:{player1:{...base(),resources,initialSupplyCardId:'R000020',initialSupplyMultiplier:12,hand:['H000010']},player2:base()}};
const select=document.getElementById('scenarioSelect');for(const id of Object.keys(SCENARIOS).filter(k=>k.startsWith('alpha-p7c-')))if(select&&!select.querySelector('option[value="'+id+'"]'))select.add(new Option(SCENARIOS[id].label,id));
// P8 completes registration after importing this historical set.
