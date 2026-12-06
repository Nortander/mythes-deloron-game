import fs from 'node:fs';
import vm from 'node:vm';
import {assertUniqueCards} from '../code/ai-deck-import.js';
const input=JSON.parse(fs.readFileSync('code/alpha-p7-card-source.v1.json','utf8'));
const catalogue=JSON.parse(fs.readFileSync('code/collection-catalogue.json','utf8'));
assertUniqueCards(input.cards);assertUniqueCards(catalogue.cards);
const expected=['H000039','H000040','H000041','H000042','H000043','H000044','H000045','R000032'];
if(JSON.stringify(input.cards.map(c=>c.id))!==JSON.stringify(expected))throw Error('UNEXPECTED_P7_SCOPE');
const sandbox={};vm.runInNewContext(fs.readFileSync('code/card-rendering-core.js','utf8'),sandbox);
const core=sandbox.CardRenderingCore,clean=s=>s==='/'||s==null?'':core.normalizeImportedCardText(String(s));
const resources={Aria:['aria','ARI'],Lenya:['lenya','LNY'],'Sélène':['selene','SLN'],Nourriture:['nourriture','NRT'],Fer:['fer','FER'],Bois:['bois','BOI']};
const all=['aria','bois','fer','lenya','nourriture','pierre','selene','soul'];
const icon=key=>Object.values(resources).find(r=>r[0]===key)?.[1];
const productions={R000032:{lenya:5,aria:5,selene:5}};
const relations={H000039:['H000042','H000043','H000040','H000041','H000044','H000045'],H000044:['H000039','H000040','H000041','H000042','H000043','H000045']};
function costOf(c){
  if(c.type==='Approvisionnement')return{total:0,groups:[],engine:{total:0,allowedForTotal:all,requirements:[],conditions:[]}};
  if(!Number.isSafeInteger(c.totalCost)||c.totalCost<0)throw Error('INVALID_P7_COST');
  const groups=[];let op=null;
  for(const piece of clean(c.resourceText).split(/\s+(ou)\s+|\s*(\+)\s*/u).filter(Boolean)){
    if(piece==='ou'||piece==='+'){op=piece;continue;}
    const m=piece.match(/^(.+?)(?:\s*\((\d+)\))?$/u),resource=resources[m?.[1].trim()];if(!resource)throw Error('UNKNOWN_P7_RESOURCE: '+piece);
    groups.push({op,resources:[{key:resource[0],amount:m[2]?Number(m[2]):1,explicit:!!m[2]}]});op=null;
  }
  const keys=groups.map(g=>g.resources[0].key),or=groups.some(g=>g.op==='ou');
  const requirements=or?[{kind:'compatiblePool',resources:keys,requiredAmount:c.totalCost,amount:c.totalCost}]:groups.map(g=>({kind:'minimum',resource:g.resources[0].key,amount:g.resources[0].amount}));
  return{total:c.totalCost,groups,engine:{total:c.totalCost,allowedForTotal:or?keys:all,requirements,conditions:[]}};
}
function resourceView(c,cost,large=false){
  const prefix=large?'modal':'ccard',res=(key,n=null)=>`<div class="${prefix}-res"><img src="../assets/icones/IC00000${icon(key)}.png" alt="">${n===null?'':`<span>${n}</span>`}</div>`,sep=s=>`<span class="${prefix}-res-sep">${s}</span>`;
  const production=c.type==='Approvisionnement',entries=production?Object.entries(productions[c.id]):cost.groups;
  const html=production?entries.map(([key,n])=>res(key,n)).join(sep('+')):entries.map((g,i)=>(i?sep(g.op==='ou'?'OU':'+'):'')+res(g.resources[0].key,g.resources[0].explicit?g.resources[0].amount:null)).join('')+sep('&ge;&nbsp;'+cost.total);
  return{html,kind:production?'production':'cost',lineCount:1,resourceCount:entries.length,connectorCount:production?entries.length-1:entries.length,expectedCost:!production,expectedProduction:production};
}
const runtime={},costs={};
for(const raw of input.cards){
  const c={...raw};if(c.id==='R000032')c.detailedEffect=c.detailedEffect.replace(/^Fournit[^.]+\./,'Fournit simultanément 5 Lenya, 5 Aria et 5 Sélène au joueur.');
  const supply=c.type==='Approvisionnement',template=catalogue.cards.find(x=>x.id===(supply?'R000029':'H000038'));
  if(!template)throw Error('MISSING_CANONICAL_TEMPLATE');
  const card=structuredClone(template),cost=costOf(c),folder=supply?'approvisionnement':'humains',art='../assets/'+folder+'/'+c.id+'.png';if(!fs.existsSync(art.replace('../','')))throw Error('MISSING_P7_ARTWORK: '+c.id);
  const keywords=[...new Set([...clean(c.keywordText).split(',').map(s=>s.trim()),...Array.from(c.description.matchAll(/\[([^\]]+)\]/g),m=>m[1])])].filter(s=>core.resolveRegistryToken(s).registry==='keyword');
  const model={id:c.id,publicName:c.name,faction:c.faction,type:c.type,subtype:null,artwork:art,description:clean(c.description),detailedEffect:clean(c.detailedEffect),invocationConditionText:clean(c.condition),lore:supply?clean(c.description):'',supplyAbility:supply?clean(c.detailedEffect):'',keywords,relatedCardIds:relations[c.id]||[],baseAttack:supply?null:c.attack,baseHealth:supply?null:c.health,baseCost:{total:cost.total,groups:cost.groups},baseProduction:productions[c.id]||{},minimumResourceThreshold:cost.total,formattingAnnotations:[],theme:structuredClone(template.model.theme),sourceFound:true,sourceOrigin:{sourceType:'xlsx-export',sourceFile:input.source.file,sourceSheet:input.source.sheet,sourceRow:c.sourceRow,sourceSha256:input.source.sha256,fallbackUsed:false,onlineSourceVerified:false,richTextAvailable:false}};
  if(supply)model.sourceOrigin.arbitrationSource='ALPHA-P7: production simultanée 5 Lenya + 5 Aria + 5 Sélène';
  const formatted=text=>core.formatPlayerFacingCardText(clean(text),model),text=formatted(c.description),description=supply?'<i>'+text+'</i>':text;
  const infos=core.buildCanonicalCardTooltips(model,'collection').right.filter(t=>t.kind!=='lore').map(t=>'<div class="detail-info"><h3>'+formatted(t.title)+'</h3><p>'+formatted(t.body)+'</p></div>').join('');
  Object.assign(card,{id:c.id,name:c.name,type:c.type,faction:c.faction,atk:model.baseAttack,pdv:model.baseHealth,cost:cost.total,kw:keywords,img:art,fico:supply?null:'../assets/icones/FCT00000HUM.png',desc:description,maxOwned:c.maxOwned,catalogKind:'CARD',obtainability:supply?'NON_OBTAINABLE':'OBTAINABLE',obtainabilityReason:supply?'Réservée à l’ordinateur en Solo Mage du Cercle et aux contextes Campagne autorisés.':'Carte canonique obtenable.',searchAliases:[c.name],model,render:{text:description,detailed:description,resources:resourceView(c,cost),modalResources:resourceView(c,cost,true),condition:formatted(c.condition),infos},implementation:{data:'present',render:'pending-native-review',engine:'not-implemented',automatedTests:[],humanValidation:false}});
  for(const key of ['detail','useDetail','related','cond','prod','displayType','p6SourceUpdate'])delete card[key];
  const index=catalogue.cards.findIndex(x=>x.id===c.id);if(index>=0)catalogue.cards[index]=card;else catalogue.cards.push(card);
  runtime[c.id]={id:c.id,name:c.name,type:c.type,fac:supply?'appro':'hum',canonicalFaction:c.faction,atk:card.atk,pdv:card.pdv,cost:cost.total,res_ico:'IC00000'+(supply?'LNY':icon(cost.groups[0].resources[0].key)),res_val:String(supply?5:cost.total),fico:supply?null:'FCT00000HUM.png',kws:keywords,cap:clean(supply?c.detailedEffect:c.description),detail:clean(c.detailedEffect),lore:supply?clean(c.description):'',assetFolder:folder,maxOwned:c.maxOwned,invocationConditionText:clean(c.condition),related:model.relatedCardIds};
  if(supply)Object.assign(runtime[c.id],{vector:productions[c.id],production:productions[c.id],prods:Object.entries(productions[c.id]).map(([k,n])=>({ico:'IC00000'+icon(k),n}))});costs[c.id]=cost.engine;
}
catalogue.revision='alpha-p7-cards-1';catalogue.p7Source=input.source;assertUniqueCards(catalogue.cards);
fs.writeFileSync('code/collection-catalogue.json',JSON.stringify(catalogue,null,2)+'\n');
fs.writeFileSync('code/alpha-p7-cards.js','// Generated from the scoped P7 source by tools/build-p7-catalogue.mjs.\nwindow.AlphaP7Cards='+JSON.stringify({schemaVersion:1,cards:runtime,costs,productions,source:input.source})+';\n');
console.log('P7: eight records added; earlier card records retained. Native render/effects pending.');
