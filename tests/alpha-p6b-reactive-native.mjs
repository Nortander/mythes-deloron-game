import assert from 'node:assert/strict';
const origin='http://127.0.0.1:4173';
async function open(page,scenario){await page.bringToFront();await page.goto(origin+'/code/partie-test-1.html?scenario='+scenario,{waitUntil:'load'});await page.waitForFunction(()=>document.querySelector('#btnEndTurn')?.classList.contains('vis')&&!turnTransitionInProgress,null,{polling:100});}
export async function verifyP6BReactive(page){
 await open(page,'alpha-p6-hutte');
 const hutte=await page.evaluate(()=>{const i=player1.supplies.find(i=>i.cardId==='R000029'),fc=findSupplyInstanceElement(player1,i);return buildCanonicalCardTooltips(getRuntimeCardDisplayModel('R000029',player1,{sourceElement:fc}),'preview').right;});
 assert(!hutte.some(t=>t.title.toUpperCase()==='PRODUCTION ACTUELLE'));assert(hutte.some(t=>t.title.toUpperCase()==='APPROVISIONNEMENT'));
 await open(page,'alpha-p6-harvest&case=druid-arrival');
 const harvest=await page.evaluate(async()=>{
  const p=player1,i=AlphaP6Runtime.harvest.harvests(p)[0],fc=findSupplyInstanceElement(p,i),rows=[];
  for(const amount of [0,1,2,3,4])for(const active of [false,true]){
   i.currentProduction.nourriture=amount;i.productionState.currentVector={...i.currentProduction};AlphaP6HarvestRules.state(i).active=active;projectSupplyInstanceToDom(p,i);
   const html=buildCanonicalCardPreview(i.cardId,{sourceElement:fc,player:p}),tips=buildCanonicalCardTooltips(getRuntimeCardDisplayModel(i.cardId,p,{sourceElement:fc}),'preview').right;
   rows.push({amount,active,board:fc.querySelector('.resource-production-value')?.className,html,tips});
  }
  i.currentProduction.nourriture=1;AlphaP6HarvestRules.state(i).active=false;
  await playCard('EDG000008',qs(playerZoneSelector(p,'servants')).querySelector('.slot'),{returnActionValidation:true});
  const titles=()=>buildCanonicalCardTooltips(getRuntimeCardDisplayModel(i.cardId,p,{sourceElement:fc}),'preview').right.map(t=>t.title.toUpperCase());
  const one=titles();await summonBatch03Servant(p,'EDG000008',{triggerInitiativeEffect:false});const two=titles();for(const d of livingServantCardsForPlayer(p).filter(c=>c.dataset.id==='EDG000008'))await applyDamage(d,100);
  return{rows,one,two,none:titles()};
 });
 for(const r of harvest.rows){assert.equal(r.board.includes('is-negative'),r.amount<3,JSON.stringify(r));assert.equal(r.board.includes('is-positive'),r.amount>3);assert.equal(r.html.includes('is-negative'),r.amount<3);assert.equal(r.tips.filter(t=>t.title==='EN CROISSANCE').length,r.active?1:0);}
 assert.equal(harvest.one.filter(t=>t==='VEILLE DRUIDIQUE').length,1);assert.equal(harvest.two.filter(t=>t==='VEILLE DRUIDIQUE').length,1);assert(!harvest.none.includes('VEILLE DRUIDIQUE'));
 await open(page,'alpha-p6-shan');
 const shan=await page.evaluate(async()=>{
  const p=player1,target=findBoardCard(p,'H000001'),cost=()=>[...qs(playerZoneSelector(p,'hand')).querySelectorAll('.hc[data-id="S000070"]')].map(n=>n.querySelector('.hc-cost-z').textContent.trim());
  const original=cost(),played=await playCard('H000038',qs(playerZoneSelector(p,'servants')).querySelector('.slot'),{returnActionValidation:true}),reduced=cost();
  await playCard('S000070',null,{selectedTargetIds:[target.dataset.instance],returnActionValidation:true});const text=batch03PreviewCardData(target.dataset.id,CARDS_DATA[target.dataset.id],{sourceElement:target}).cap;
  AlphaP6Runtime.disease(target,p,'DIV000020');const tips=()=>buildCanonicalCardTooltips(getRuntimeCardDisplayModel(target.dataset.id,p,{sourceElement:target}),'preview').right;
  const infected=tips();clearBatch06Disease(target,'P6B display check');const cured=tips();await applyDamage(findBoardCard(p,'H000038'),100);
  return{original,played,reduced,text,infected,cured,departed:cost(),native:CARDS_DATA[target.dataset.id].cap};
 });
 assert.equal(shan.played.success,true);assert(shan.original.every(t=>/5$/.test(t)));assert(shan.reduced.every(t=>/1$/.test(t)));assert(shan.departed.every(t=>/5$/.test(t)));assert(shan.text.includes('3 tour(s) restant(s)'));assert(shan.text.includes(shan.native));assert.equal(shan.infected.filter(t=>t.title.toUpperCase()==='PESTILENCE').length,1);assert(!shan.cured.some(t=>t.title.toUpperCase()==='PESTILENCE'));
 await open(page,'alpha-p6-dynamic');
 const dynamic=await page.evaluate(async()=>{
  await playCard('DIV000019',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});const stranger=findBoardCard(player1,'DIV000019');await applyDamage(stranger,2);
  const health=getComputedStyle(stranger.querySelector('.fc-pdv-val')).color,preview=buildCanonicalCardPreview('DIV000019',{sourceElement:stranger,player:player1});
  await playCard('EN000015',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});const craig=findBoardCard(player1,'EN000015');batch03UpdateStats(craig,{atk:2});const acquired=buildCanonicalCardPreview('EN000015',{sourceElement:craig,player:player1});
  return{health,positive:Number(stranger.dataset.pdv)>0,preview,acquired,full:CARDS_DATA.EN000015.cap};
 });
 assert(dynamic.positive);assert.equal(dynamic.health,'rgb(80, 232, 112)');assert(dynamic.preview.includes('p6-positive-health'));assert(dynamic.acquired.includes("Chaque fois que Craig"));assert(!dynamic.acquired.includes('Si l&#39;ATK'));assert(dynamic.full.includes('6'));
 return{hutte,harvest,shan,dynamic};
}

export async function verifyP6BProduction(page){
 const{verifySkerg}=await import('./alpha-p6-skerg-native.mjs');await verifySkerg(page);
 const skerg=await page.evaluate(()=>{
  const p=player1,i=p.supplies.find(i=>i.cardId==='R000030'),fc=findSupplyInstanceElement(p,i),model=getRuntimeCardDisplayModel(i.cardId,p,{sourceElement:fc}),tips=buildCanonicalCardTooltips(model,'preview').right;
  const property=AlphaP6Runtime.skerg.properties.get(i.p6PhysicalId);property.bonus+=10;recomputeClassicalResources(p);projectSupplyInstanceToDom(p,i);
  const html=buildCanonicalCardPreview(i.cardId,{sourceElement:fc,player:p}),small=renderCostHTML(i.cardId,p,{handOccurrenceId:i.p6PhysicalId}),host=document.createElement('div');host.className='hc-cost-z';host.style.cssText='position:fixed;left:100px;top:200px;width:150px;transform:rotate(8deg) scale(.7)';host.innerHTML=small;document.body.append(host);
  const center=n=>{const a=n.querySelector('img').getBoundingClientRect(),b=n.querySelector('.resource-production-value').getBoundingClientRect();return{dx:Math.abs(a.x+a.width/2-b.x-b.width/2),dy:Math.abs(a.y+a.height/2-b.y-b.height/2),text:n.textContent.trim()};};
  const centers=[...host.querySelectorAll('.resource-vector-token')].map(center),board=[...fc.querySelectorAll('.board-supply-resource-token')].map(center);host.remove();
  return{tips,html,small,centers,board,production:i.currentProduction,neighbors:AlphaP6Runtime.skerg.candidates(p).filter(c=>c.cardId==='R000010').map(c=>c.property.bonus)};
 });
 assert.equal(skerg.tips.filter(t=>t.title==='LABEUR SKERG').length,1);assert(skerg.neighbors.every(n=>n===0));for(const c of [...skerg.centers,...skerg.board]){assert(c.dx<1&&c.dy<1,JSON.stringify(c));assert.equal(c.text,'15');}assert(skerg.html.includes('is-positive'));
 await open(page,'alpha-p6-altar');
 const altar=await page.evaluate(async()=>{
  const p=player1;await playCard('R000031',qs(playerZoneSelector(p,'appro')).querySelector('.slot-appro'),{returnActionValidation:true});const i=p.supplies.find(i=>i.cardId==='R000031'),fc=findSupplyInstanceElement(p,i),rows=[];
  for(const count of [0,5,10,0]){p.graveyard.length=0;for(let j=0;j<count;j++)p.graveyard.push('H000018');refreshCemeteryVisual(p);
   const tips=buildCanonicalCardTooltips(getRuntimeCardDisplayModel(i.cardId,p,{sourceElement:fc}),'preview').right,html=buildCanonicalCardPreview(i.cardId,{sourceElement:fc,player:p});
   rows.push({count,vector:{...i.currentProduction},tips,html,tokens:[...fc.querySelectorAll('.board-supply-resource-token')].map(n=>({icon:n.querySelector('img').src,cls:n.querySelector('.resource-production-value').className,text:n.textContent.trim()}))});
  }return rows;
 });
 for(const r of altar){const improved=r.vector.lenya>=2;assert.equal(r.tips.filter(t=>t.title==='SACRIFICES APPRÉCIÉS').length,improved?1:0);for(const token of r.tokens)assert.equal(token.cls.includes('is-positive'),token.icon.includes('LNY')&&improved,JSON.stringify(token));assert.equal(r.html.includes('is-positive'),improved);}
 return{skerg,altar};
}
export async function verifyP6BStrangerBranches(page){
 await open(page,'alpha-p6-dynamic');
 await page.evaluate(async()=>{await playCard('DIV000019',qs(playerZoneSelector(player1,'servants')).querySelector('.slot'),{returnActionValidation:true});});
 const events=[];for(const value of [0,.26,.51,.76]){
  await page.evaluate(value=>{window.__mythesRandom=()=>value;},value);
  await page.evaluate(async()=>{await endTurn();await endTurn();});
  events.push(await page.evaluate(()=>AlphaP6Runtime.events.filter(e=>e.type==='stranger-start').at(-1)));
 }
 assert.deepEqual(events.map(e=>e.kind),['cdg','burn','hypnosis','pestilence']);assert(events.every(e=>e.applied));for(let i=1;i<events.length;i++)assert.notEqual(events[i].target.instance,events[i-1].target.instance);
 const empty=await page.evaluate(async()=>{for(const fc of livingServantCardsForPlayer(player2))await sendToCemetery(fc);window.__mythesRandom=()=>.26;await endTurn();await endTurn();return AlphaP6Runtime.events.filter(e=>e.type==='stranger-start-no-target').at(-1);});assert.equal(empty.kind,'burn');
 return{events,empty};
}

export async function verifyP6BHandProjection(page){
 await open(page,'alpha-p6-skerg');
 const result=await page.evaluate(async()=>{
  const p=player1,before=p.hand.map((id,index)=>({id,occurrence:batch03HandOccurrenceAt(p,index)})),deck=p.drawPile.length,calls=[],original=buildHC;
  buildHC=function(id,player,draw,...args){calls.push({id,draw:!!draw});return original(id,player,draw,...args);};
  try{
   const played=await playCard('EN000014',qs(playerZoneSelector(p,'servants')).querySelector('.slot'),{returnActionValidation:true});
   const afterPlay={hand:[...p.hand],deck:p.drawPile.length,calls:[...calls]};calls.length=0;
   const drawn=drawCardFromRuntimeDeck(p,{refresh:false});renderPlayerHand(p,{faceUp:true,drawLast:true});const first=[...calls];calls.length=0;
   renderPlayerHand(p,{faceUp:true,drawLast:true});refreshHand(p);return{before,deck,played,afterPlay,drawn,first,refresh:[...calls]};
  }finally{buildHC=original;}
 });
 assert.equal(result.played.success,true);assert.equal(result.afterPlay.hand.length,result.before.length-1);assert.equal(result.afterPlay.deck,result.deck);assert.equal(result.afterPlay.calls.filter(c=>c.draw).length,0,'Skerg did not draw');
 assert.equal(result.drawn.success,true);assert.equal(result.first.filter(c=>c.draw).length,1,'One real new draw may animate');assert.equal(result.refresh.filter(c=>c.draw).length,0,'The same occurrence cannot re-enter on refresh');return result;
}
