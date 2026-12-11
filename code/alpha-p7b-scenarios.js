import './alpha-p7a-scenarios.js';
const resource={classical:{aria:12,lenya:12,bois:12,fer:12,nourriture:12,pierre:12,selene:12},souls:0};
SCENARIOS['alpha-p7b-human']={label:'P7B — deux bleus Humains (arbitrage P7C) : Sartarius, Enchanteur, Chevalier',participants:['p7Player','p7Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:{hand:['H000039','H000045','H000042'],drawPile:[],resources:resource,initialSupplyCardId:'R000020',initialSupplyMultiplier:12,servants:[],avatarHp:40},player2:{hand:[],drawPile:[],resources:{},servants:[],avatarHp:40}}};
SCENARIOS['alpha-p7b-zarim']={...SCENARIOS['alpha-p7a-zarim'],label:'P7B — Zarim : trajet, pulsation et Chevalier 4/8'};
const select=document.getElementById('scenarioSelect');for(const id of ['alpha-p7b-human','alpha-p7b-zarim'])if(select&&!select.querySelector('option[value="'+id+'"]'))select.add(new Option(SCENARIOS[id].label,id));

// Registration is completed by alpha-p7c-scenarios.js after importing this historical set.
