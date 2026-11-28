// P6 extends the existing match runtime; all payments/placements still use its normal path.
(() => {
  'use strict';
  const data=window.AlphaP6Cards;if(!data)throw Error('P6 source data missing');
  for(const id of Object.keys(data.cards))if(CARDS_DATA[id])throw Error('P6 duplicate runtime ID: '+id);
  Object.assign(CARDS_DATA,data.cards);
  for(const[id,cost]of Object.entries(data.costs))EXTRA_CARD_COST_DEFINITIONS[id]=createCostDefinition(cost.total,cost.allowedForTotal,cost.requirements,cost.conditions);
  const originalSupply=supplyDefinition;
  supplyDefinition=function(id){return data.productions[id]?{production:{kind:'fixed',vector:data.productions[id]}}:originalSupply(id);};
  const conditions={
    DIV000018:{not:{type:'starting-deck-faction-minimum',faction:'edn',cardType:'Serviteur',amount:1}},
    EDB000015:{type:'starting-deck-faction-minimum',faction:'edb',cardType:'Serviteur',amount:15},
    R000028:{type:'starting-deck-faction-minimum',faction:'edg',cardType:'Serviteur',amount:15},
    R000030:{type:'starting-deck-faction-minimum',faction:'edn',cardType:'Serviteur',amount:10},
    R000031:{type:'starting-deck-faction-minimum',faction:'orc',cardType:'Serviteur',amount:10}
  },originalInvocation=invocationConditionRule;
  invocationConditionRule=function(card){const id=typeof card==='string'?card:card?.id;return conditions[id]?{text:data.cards[id].invocationConditionText,condition:conditions[id]}:originalInvocation(card);};
  const ready=new Set(['R000029']),events=[];
  const originalValidation=validateCardActionStart;
  validateCardActionStart=function(context){if(data.cards[context.cardId]&&!ready.has(context.cardId))return{valid:false,reason:'p6-dependency-pending'};return originalValidation(context);};
  const originalPlay=playCard;
  playCard=async function(id,slot,options={}){const result=await originalPlay(id,slot,options);if(data.cards[id]){updateTestResourcePanel();events.push({type:'play',id,success:result?.success??null,reason:result?.reason??null,turn:turnSequence});}return result;};
  // A first narrow scenario is ready independently of the Skerg and source-dependent batches.
  CHARACTER_DEFS.p6Player={...CHARACTER_DEFS.raith,characterId:'p6Player',avatarCap:'none',name:'Recette P6 — joueur',deck:['R000029','H000001','H000018'],startOui:[],startMaybe:[],tip:'Recette isolée : production de la Hutte de chaman.'};
  CHARACTER_DEFS.p6Enemy={...CHARACTER_DEFS.yria,characterId:'p6Enemy',avatarCap:'none',name:'Recette P6 — adversaire',deck:['H000018'],startOui:[],startMaybe:[],tip:'Contexte de recette, sans IA pour ce scénario.'};
  SCENARIOS['alpha-p6-hutte']={label:'P6 — Hutte de chaman',participants:['p6Player','p6Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testCardId:'R000029',testSetup:{player1:{hand:['R000029','H000001'],drawPile:['H000018'],resources:{aria:0,bois:0,fer:0,lenya:0,nourriture:0,pierre:0,selene:0},souls:0},player2:{hand:[],drawPile:[],resources:{},souls:0}}};
  const select=document.getElementById('scenarioSelect');if(select&&!select.querySelector('option[value="alpha-p6-hutte"]')){const option=document.createElement('option');option.value='alpha-p6-hutte';option.textContent='P6 — Hutte de chaman';select.append(option);}
  window.AlphaP6Runtime={ready,events,source:data.source,conditions};
})();
