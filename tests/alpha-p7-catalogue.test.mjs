import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {cardLimit,validateDeck} from '../code/decks-model.js';
const source=JSON.parse(fs.readFileSync(new URL('../code/alpha-p7-card-source.v1.json',import.meta.url)));
const catalogue=JSON.parse(fs.readFileSync(new URL('../code/collection-catalogue.json',import.meta.url)));
const context={window:{}};vm.runInNewContext(fs.readFileSync(new URL('../code/alpha-p7-cards.js',import.meta.url),'utf8'),context);
const runtime=context.window.AlphaP7Cards,plain=x=>JSON.parse(JSON.stringify(x));
test('Eight P7 cards retain corrected source rows, exact IDs, artwork and current rules without granting possessions',()=>{
 assert.equal(source.cards.length,8);const ids=new Set(catalogue.cards.map(c=>c.id));assert.equal(ids.size,catalogue.cards.length);
 for(const row of source.cards){const c=catalogue.cards.find(c=>c.id===row.id);assert.ok(c);assert.equal(c.name,row.name);assert.equal(c.maxOwned,row.maxOwned);assert.equal(c.model.sourceOrigin.sourceRow,row.sourceRow);assert.equal(c.model.sourceOrigin.sourceSha256,'4ccc1e859ae0cec31869a608975b2d4f8f4e94647cb3d68bf9d96ab04b529d25');assert.ok(fs.existsSync(new URL('../'+c.img.replace('../',''),import.meta.url)));assert.equal(runtime.cards[c.id].id,c.id);}
 assert.equal(catalogue.cards.find(c=>c.id==='H000041').atk,5);assert.match(catalogue.cards.find(c=>c.id==='H000041').model.description,/\+2 ATK/);assert.match(catalogue.cards.find(c=>c.id==='H000041').model.description,/4 PDV/);
});
test('P7 costs preserve total/minima and compatible resource alternatives; Rohen remains a runtime modifier',()=>{
 assert.equal(runtime.costs.H000039.total,8);assert.deepEqual(plain(runtime.costs.H000039.requirements),[{kind:'minimum',resource:'aria',amount:4}]);
 assert.deepEqual(plain(runtime.costs.H000041.requirements),[{kind:'minimum',resource:'bois',amount:2},{kind:'minimum',resource:'fer',amount:2}]);
 for(const[id,total,keys]of [['H000042',3,['fer','nourriture']],['H000043',2,['bois','fer']],['H000045',5,['aria','lenya']]]){assert.equal(runtime.costs[id].total,total);assert.deepEqual(plain(runtime.costs[id].allowedForTotal),keys);assert.equal(runtime.costs[id].requirements[0].requiredAmount,total);}
 assert.equal(runtime.costs.H000044.total,6);assert.deepEqual(plain(runtime.costs.H000044.requirements),[{kind:'minimum',resource:'fer',amount:1},{kind:'minimum',resource:'nourriture',amount:1}]);
});
test('Réserve produces all 15 resources simultaneously and stays inadmissible in a human deck even with possession',()=>{
 assert.deepEqual(plain(runtime.productions.R000032),{lenya:5,aria:5,selene:5});const c=catalogue.cards.find(c=>c.id==='R000032');assert.equal(c.obtainability,'NON_OBTAINABLE');assert.equal(c.maxOwned,2);assert.equal(c.fico,null);const p={profileId:'synthetic',cards:{R000032:2},avatars:['AV000001'],backs:['DDC000001'],settings:{favors:true}};assert.equal(cardLimit(c,p),0);
 const result=validateDeck({profileId:p.profileId,avatarId:'AV000001',backId:'DDC000001',cards:{R000032:1}},p,catalogue.cards,catalogue.backs);assert.ok(result.errors.some(e=>e.code==='UNOBTAINABLE_R000032'));
 assert.equal((c.render.resources.html.match(/<img/g)||[]).length,3);assert.equal(c.render.resources.connectorCount,2);
});
test('P7 public render uses canonical emphasis, precise useful links and no technical IDs or inherited lore',()=>{
 for(const row of source.cards){const c=catalogue.cards.find(c=>c.id===row.id);const publicHtml=Object.values(c.render).filter(x=>typeof x==='string').join(' ');assert.doesNotMatch(publicHtml,/\b(?:H|R|S)\d{6}\b|\[IDs?\s*=/);assert.ok(c.model.relatedCardIds.every(id=>id!==c.id&&catalogue.cards.some(x=>x.id===id)));if(c.type==='Serviteur')assert.equal(c.model.lore,'');}
 assert.match(catalogue.cards.find(c=>c.id==='H000042').render.text,/data-keyword="Rempart"/);assert.match(catalogue.cards.find(c=>c.id==='H000043').render.text,/data-keyword="Vigilance"/);
 assert.deepEqual(catalogue.cards.find(c=>c.id==='H000039').model.relatedCardIds,['H000042','H000043','H000040','H000041','H000044','H000045']);
});
