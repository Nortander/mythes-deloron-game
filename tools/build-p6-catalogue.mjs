import fs from 'node:fs';import vm from 'node:vm';import {assertUniqueCards} from '../code/ai-deck-import.js';
const input=JSON.parse(fs.readFileSync('code/alpha-p6-card-source.v1.json','utf8')),catalogue=JSON.parse(fs.readFileSync('code/collection-catalogue.json','utf8'));
assertUniqueCards(input.cards);const sandbox={};vm.runInNewContext(fs.readFileSync('code/card-rendering-core.js','utf8'),sandbox);const core=sandbox.CardRenderingCore;
const arbitrations=JSON.parse(fs.readFileSync('code/alpha-p6-arbitrations.v1.json','utf8'));
const escape=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),clean=s=>s==='/'?'':core.normalizeImportedCardText(s||'');
const resources={Aria:['aria','ARI'],'Sélène':['selene','SLN'],Lenya:['lenya','LNY'],Nourriture:['nourriture','NRT'],Bois:['bois','BOI'],Fer:['fer','FER'],Pierre:['pierre','PIE'],'Écho':['soul','AME']},all=Object.values(resources).map(r=>r[0]);
const resourceIcon=key=>Object.values(resources).find(r=>r[0]===key)?.[1]||'RDM';
const factions={'Non-affiliés':['div','DIV000017'],'Elfe des bois':['edb','EDB000014'],'Elfe noir':['edn','EN000012'],Humain:['hum','H000036'],'Mort-vivant':['mvs','MV000030']};
const productions={R000028:{nourriture:3},R000029:{lenya:2},R000030:{nourriture:1},R000031:{nourriture:1,lenya:1}};
const related={H000037:['S000064'],S000064:['S000063','S000065','S000034','S000066','S000017','S000067'],S000065:['S000064'],S000066:['S000064'],S000067:['S000064']};
function costOf(c){
  const total=typeof c.totalCost==='number'?c.totalCost:null,raw=clean(c.resourceText),groups=[];let engine=null,blocked=null;
  if(c.type==='Approvisionnement')return{total:0,groups,engine:{total:0,allowedForTotal:all,requirements:[],conditions:[]}};
  if(raw.includes(','))return{total,groups,engine:null,blocked:'resource-cost-arbitration',raw};
  const parts=raw?raw.split(/\s+(ou)\s+|\s*(\+)\s*/u).filter(Boolean):[];let op=null;
  for(const p of parts){if(p==='ou'||p==='+'){op=p;continue;}const m=p.match(/^(.+?)(?:\s*\((\d+)\))?$/u),entry=resources[m?.[1]?.trim()];if(!entry)throw Error('Unknown resource for '+c.id+': '+p);groups.push({op,resources:[{key:entry[0],amount:m[2]?Number(m[2]):1,explicit:!!m[2]}]});op=null;}
  if(total!==null){const keys=groups.flatMap(g=>g.resources.map(r=>r.key)),or=groups.some(g=>g.op==='ou'),singleWhole=groups.length===1&&!groups[0].resources[0].explicit;engine={total,allowedForTotal:or||singleWhole?keys:all,requirements:singleWhole?[]:or?[{kind:'compatiblePool',resources:keys,requiredAmount:total,amount:total}]:groups.flatMap(g=>g.resources.map(r=>({kind:'minimum',resource:r.key,amount:r.amount}))),conditions:[]};}
  return{total,groups,engine,blocked};
}
function formatted(raw,model){const publicText=clean(raw).replace(/\[[^\]]*\bID\s*=[^\]]*\]/giu,'');const safe=escape(publicText);return core.formatPlayerFacingCardText(safe,model).split(/(<[^>]+>|&(?:#\d+|#x[\da-f]+|[a-z]+);)/gi).map(t=>t.startsWith('<')||t.startsWith('&')?t:t.replace(/([+-]?\d+)/g,'<strong class="kv">$1</strong>')).join('');}
function renderResources(c,cost,large=false){
  const prefix=large?'modal':'ccard',image=(key,n=null)=>`<div class="${prefix}-res"><img src="../assets/icones/IC00000${resourceIcon(key)}.png" alt="">${n===null?'':`<span>${n}</span>`}</div>`,sep=s=>`<span class="${prefix}-res-sep">${s}</span>`;
  let html='',count=0,connectors=0;
  if(c.type==='Approvisionnement'){html=Object.entries(productions[c.id]||{}).map(([key,n])=>image(key,n)).join('');count=Object.keys(productions[c.id]||{}).length;}
  else if(cost.blocked){html=`<span class="${prefix}-res-sep">${escape(cost.raw)} ≥&nbsp;${cost.total}</span>`;}
  else if(!cost.groups.length){html=cost.total===null?'<span>INVOCATION</span>':image(null,cost.total);count=cost.total===null?0:1;}
  else{html=cost.groups.map((g,i)=>{const r=g.resources[0];if(i)connectors++;count++;return(i?sep(g.op==='ou'?'OU':'+'):'')+image(r.key,r.explicit?r.amount:null);}).join('');if(cost.total!==null){html+=sep('&ge;&nbsp;'+cost.total);connectors++;}}
  return{html,kind:c.type==='Approvisionnement'?'production':'cost',lineCount:count>2?2:1,resourceCount:count,connectorCount:connectors,expectedCost:c.type!=='Approvisionnement',expectedProduction:c.type==='Approvisionnement'};
}
const records={},costs={},coverage=fs.existsSync('code/alpha-p6-coverage.v1.json')?JSON.parse(fs.readFileSync('code/alpha-p6-coverage.v1.json','utf8')):{schemaVersion:1,cards:{}};
for(const raw of input.cards){
  const c={...raw,...arbitrations.cards[raw.id]};
  const [fac,templateId]=factions[c.faction]||['sort','S000034'],template=catalogue.cards.find(x=>x.id===(c.type==='Sort'?'S000034':c.type==='Approvisionnement'?'R000014':templateId));if(!template)throw Error('No validated presentation template');
  const card=structuredClone(template),cost=costOf(c),folder=c.type==='Sort'?'sorts':c.type==='Approvisionnement'?'approvisionnement':{div:'autres',edb:'elfes-des-bois',edn:'elfes-noirs',hum:'humains',mvs:'morts-vivants'}[fac],art='../assets/'+folder+'/'+c.id+'.png';if(!fs.existsSync(art.replace('../','')))throw Error('Missing original artwork '+art);
  const keywords=[...new Set([...clean(c.keywordText).split(',').map(s=>s.trim()),...Array.from((c.description+' '+c.detailedEffect).matchAll(/\[([^\]]+)\]/g),m=>m[1])])].filter(s=>core.resolveRegistryToken(s).registry==='keyword');
  const links=[...new Set([...(related[c.id]||[]),...core.extractTechnicalCardIds(c.detailedEffect)])].filter(id=>id!==c.id);
  const model={id:c.id,publicName:c.name,faction:c.faction,type:c.type,subtype:null,artwork:art,description:clean(c.description),detailedEffect:clean(c.detailedEffect),invocationConditionText:clean(c.condition),lore:c.type==='Approvisionnement'?clean(c.description):'',supplyAbility:c.type==='Approvisionnement'?clean(c.detailedEffect):'',keywords,relatedCardIds:links,baseAttack:typeof c.attack==='number'?c.attack:null,baseHealth:typeof c.health==='number'?c.health:null,baseCost:{total:cost.total,groups:cost.groups},baseProduction:productions[c.id]||{},minimumResourceThreshold:cost.total,formattingAnnotations:[],theme:structuredClone(template.model.theme),sourceFound:true,sourceOrigin:{sourceType:'xlsx-export',sourceFile:input.source.file,sourceSheet:input.source.sheet,sourceRow:c.sourceRow,sourceSha256:input.source.sha256,fallbackUsed:false,onlineSourceVerified:false,richTextAvailable:false}};
  if(arbitrations.cards[c.id])model.sourceOrigin.arbitrationSource=arbitrations.source;
  const text=formatted(c.description,model),details=c.type==='Approvisionnement'?'<i>'+text+'</i>':text;
  Object.assign(card,{id:c.id,name:c.name,type:c.type,faction:c.faction,atk:model.baseAttack,pdv:model.baseHealth,cost:cost.total,kw:keywords,img:art,fico:c.type==='Sort'&&c.faction==='/'?null:template.fico,desc:c.type==='Approvisionnement'?'<i>'+text+'</i>':text,maxOwned:c.maxOwned,catalogKind:'CARD',obtainability:c.obtainability,obtainabilityReason:c.maxOwned?'Carte canonique obtenable.':'Carte générée ou renforcée non obtenable.',searchAliases:[c.name],model,render:{text:c.type==='Approvisionnement'?'<i>'+text+'</i>':text,detailed:details,resources:renderResources(c,cost),modalResources:renderResources(c,cost,true),condition:formatted(c.condition,model),infos:core.buildCanonicalCardTooltips(model,'collection').right.filter(t=>t.kind!=='lore').map(t=>`<div class="detail-info"><h3>${escape(t.title)}</h3><p>${formatted(t.body,model)}</p></div>`).join('')},implementation:{data:'present',render:'pending-review',engine:'not-implemented',automatedTests:[],humanValidation:false}});
  if(c.type==='Sort'&&c.faction!=='/'){const f=factions[c.faction];card.fico=catalogue.cards.find(x=>x.id===f?.[1])?.fico||null;}
  delete card.displayType;delete card.related;delete card.p6SourceUpdate;const idx=catalogue.cards.findIndex(x=>x.id===c.id);if(idx>=0)catalogue.cards[idx]=card;else catalogue.cards.push(card);
  const runtimeFac=c.type==='Sort'?'sort':c.type==='Approvisionnement'?'appro':fac;
  records[c.id]={id:c.id,name:c.name,type:c.type,fac:runtimeFac,canonicalFaction:c.faction,atk:card.atk,pdv:card.pdv,cost:cost.total,res_ico:'IC00000'+resourceIcon(cost.groups[0]?.resources[0]?.key),res_val:String(cost.total??0),fico:card.fico?.split('/').at(-1)||null,kws:keywords,cap:clean(c.type==='Approvisionnement'?c.detailedEffect:c.description),detail:clean(c.detailedEffect),lore:c.type==='Approvisionnement'?clean(c.description):'',assetFolder:folder,maxOwned:c.maxOwned,invocationConditionText:clean(c.condition),related:links};
  if(c.type==='Approvisionnement'){const vector=productions[c.id]||{},first=Object.entries(vector)[0];records[c.id].vector={...vector};records[c.id].production={...vector};records[c.id].res_ico='IC00000'+resourceIcon(first?.[0]);records[c.id].res_val=String(first?.[1]??0);records[c.id].prods=Object.entries(vector).map(([key,n])=>({ico:'IC00000'+resourceIcon(key),n}));}
  if(cost.engine)costs[c.id]=cost.engine;coverage.cards[c.id]??={data:true,render:false,engine:false,automatedTests:[],humanValidation:false,pending:cost.blocked||'engine-batch-pending'};
  if(coverage.cards[c.id].pending==='resource-cost-arbitration'&&!cost.blocked)coverage.cards[c.id].pending='engine-batch-pending';
  const verified=coverage.cards[c.id];card.implementation={data:'present',render:verified.render?'verified-native-firefox':'pending-review',engine:verified.engine?'implemented-tested':'not-implemented',automatedTests:verified.automatedTests,humanValidation:verified.humanValidation};
}
const updates=JSON.parse(fs.readFileSync('code/alpha-p6-catalogue-updates.v1.json','utf8'));
for(const raw of updates.cards){const card=catalogue.cards.find(c=>c.id===raw.id);if(!card)throw Error('Missing existing card '+raw.id);
 if(arbitrations.existingCatalogue.synchronizeCosts.includes(raw.id)){const cost=costOf(raw);card.cost=cost.total;card.model.baseCost={total:cost.total,groups:cost.groups};card.model.minimumResourceThreshold=cost.total;card.render.resources=renderResources(raw,cost);card.render.modalResources=renderResources(raw,cost,true);}
 if(arbitrations.existingCatalogue.synchronizeMaxima.includes(raw.id))card.maxOwned=raw.maxOwned;
 if(arbitrations.existingCatalogue.synchronizeFactions.includes(raw.id)){const icon=catalogue.cards.find(c=>c.type==='Serviteur'&&c.faction===raw.faction)?.fico;if(!icon)throw Error('No existing faction icon '+raw.id);card.faction=raw.faction;card.model.faction=raw.faction;card.fico=icon;}
 card.p6SourceUpdate={sourceFile:updates.source.file,sourceSha256:updates.source.sha256,sourceRow:raw.sourceRow,arbitrationSource:arbitrations.source};
}
catalogue.revision='alpha-p6-cards-1';catalogue.source='Catalogue validé P5B conservé ; ajout de 24 cartes, export '+input.source.file+' SHA-256 '+input.source.sha256+'.';assertUniqueCards(catalogue.cards);
fs.writeFileSync('code/collection-catalogue.json',JSON.stringify(catalogue,null,2)+'\n');
fs.writeFileSync('code/alpha-p6-cards.js','// Generated from the traced P6 source; rebuild with tools/build-p6-catalogue.mjs.\nwindow.AlphaP6Cards='+JSON.stringify({schemaVersion:1,cards:records,costs,productions,factionById:Object.fromEntries(catalogue.cards.map(c=>[c.id,c.faction])),source:input.source})+';\n');
fs.writeFileSync('code/alpha-p6-coverage.v1.json',JSON.stringify(coverage,null,2)+'\n');console.log('Catalogue: '+catalogue.cards.length+' records, 24 new cards, existing records preserved');
