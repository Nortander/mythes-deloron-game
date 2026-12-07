import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {P7_DEPENDENCY_CARDS} from '../code/alpha-p7-dependency-cards.js';
const source=JSON.parse(fs.readFileSync('code/alpha-p7-dependency-source.v1.json'));
const catalogue=JSON.parse(fs.readFileSync('code/collection-catalogue.json'));
test('The four missing Rohen servants retain their corrected source and canonical Collection metadata',()=>{
 assert.deepEqual(Object.keys(P7_DEPENDENCY_CARDS),['B000012','B000013','B000014','DIV000013']);
 for(const[id,card]of Object.entries(P7_DEPENDENCY_CARDS)){
  const row=source.cards.find(r=>r.id===id),canonical=catalogue.cards.find(c=>c.id===id);
  assert.ok(row&&canonical);assert.equal(card.name,row.name);assert.equal(card.type,'Serviteur');
  assert.equal(card.atk,row.attack);assert.equal(card.pdv,row.health);assert.equal(card.cost,row.totalCost);
  assert.equal(card.cap,row.description);assert.equal(card.detail,row.detailedEffect);assert.equal(card.maxOwned,row.maxOwned);
  assert.equal(card.canonicalFaction,row.faction);assert.deepEqual(card.kws,canonical.model.keywords);
  assert.equal(card.assetFolder,canonical.img.split('/')[2]);assert.ok(fs.existsSync(canonical.img.slice(3)));
 }
 assert.equal(P7_DEPENDENCY_CARDS.DIV000013.name,'Embusqué saurien');
});