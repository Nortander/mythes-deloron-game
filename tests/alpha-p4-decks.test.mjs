import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {emptyState,validateState,createProfilesService} from '../code/profiles-core.js';
import {newDeck,validateDeck,cardLimit,deckSnapshot,deckDirty,createDecksService} from '../code/decks-model.js';
import {cursorValue} from '../code/interface-cursor.js';
const catalogue=JSON.parse(fs.readFileSync(new URL('../code/collection-catalogue.json',import.meta.url))),initial=JSON.parse(fs.readFileSync(new URL('../code/initial-collection.v1.json',import.meta.url)));
const cards=catalogue.cards,backs=catalogue.backs,skip=new Set(['EDB000014','R000026','R000027']);
function store(){let value=emptyState();return{fail:false,async load(){return structuredClone(value);},async update(change,rev){if(rev!==undefined&&rev!==value.revision)throw Object.assign(Error('STALE_STATE'),{code:'STALE_STATE'});const next=change(structuredClone(value));next.revision=value.revision+1;validateState(next);if(this.fail)throw Object.assign(Error('WRITE_FAILED'),{code:'WRITE_FAILED'});value=next;return this.load();},subscribe(){return()=>{}},close(){}};}
function grant(p){p.cards=Object.fromEntries(cards.filter(c=>c.obtainability==='OBTAINABLE').map(c=>[c.id,c.maxOwned]));p.avatars=cards.filter(c=>c.type==='Avatar').map(c=>c.id);p.backs=backs.map(b=>b.id);return p;}
function fill(p,{servants=50,spells=8,supplies=2}={}){const d=newDeck(p);for(const[type,target]of [['Serviteur',servants],['Sort',spells],['Approvisionnement',supplies]]){let remaining=target;for(const c of cards.filter(c=>c.type===type&&!/^(AVS|PRST)/.test(c.id)&&!skip.has(c.id))){const n=Math.min(remaining,cardLimit(c,p));if(n){d.cards[c.id]=n;remaining-=n;}if(!remaining)break;}assert.equal(remaining,0,type);}return d;}
const check=(d,p)=>validateDeck(d,p,cards,backs);
async function setup(){const s=store(),profiles=createProfilesService(s,initial);await profiles.createFirstProfile('Alpha P4');const state=await s.load();return{s,profiles,p:state.profiles[0],service:createDecksService(s,catalogue)};}

test('P4 composition réelle, limites, contraintes et distinction AV / AVS / PRST',async()=>{
  const {p}=await setup();const fresh=fill(p);assert(check(fresh,p).valid);assert.equal(Object.values(p.cards).reduce((a,b)=>a+b,0),100);assert.equal(Object.keys(p.cards).length,63);assert.equal(p.decks,undefined);
  const all=grant(structuredClone(p));for(const counts of [{servants:50,spells:0,supplies:10},{servants:40,spells:20,supplies:0},{servants:45,spells:5,supplies:10}])assert(check(fill(all,counts),all).valid);
  const d=fill(all);for(const n of [-1,1.5,Number.NaN,Infinity]){const x=deckSnapshot(d);x.cards.H000001=n;assert(check(x,all).errors.some(e=>e.code==='QUANTITY_H000001'));}
  const x=deckSnapshot(d);x.cards.H000001=7;assert(check(x,all).errors.some(e=>e.code==='LIMIT_H000001'));x.cards.S000001=4;assert(check(x,all).errors.some(e=>e.code==='LIMIT_S000001'));
  for(const[id,code]of [['R000026','TROLLS'],['R000027','UNDEAD'],['EDB000014','WOOD_ELVES']]){const x=deckSnapshot(d);x.cards[id]=1;assert(check(x,all).errors.some(e=>e.code===code));}
  const insufficient=deckSnapshot(d);insufficient.cards.S000023=1;assert(!check(insufficient,all).errors.some(e=>/EDG000006|Pacte/.test(e.message)));
  const special=deckSnapshot(d);special.cards.AVS000001=1;special.cards.AVS000002=1;special.cards.PRST000001=1;special.cards.PRST000002=1;const codes=check(special,{...all,settings:{...all.settings,favors:false}}).errors.map(e=>e.code);for(const code of ['AVS','PRST','FAVORS'])assert(codes.includes(code));assert.equal(check(special,all).statistics.avs,2);assert.equal(check(special,all).statistics.prst,2);
  const noRights={...all,avatars:[],backs:[],cards:{}};for(const code of ['AVATAR','BACK','LIMIT_'+Object.keys(d.cards)[0]])assert(check(d,noRights).errors.some(e=>e.code===code));
  const unknown=deckSnapshot(d);unknown.cards.ZZZ000001=1;assert(check(unknown,all).errors.some(e=>e.code==='UNKNOWN_ZZZ000001'));
  const un=cards.find(c=>c.type!=='Avatar'&&c.obtainability!=='OBTAINABLE');unknown.cards[un.id]=1;assert(check(unknown,all).errors.some(e=>e.code==='UNOBTAINABLE_'+un.id));
  const low=fill(all,{servants:19,spells:20,supplies:10});assert(check(low,all).errors.some(e=>e.code==='SERVANTS'));const upper=fill(all,{servants:51,spells:0,supplies:9});assert(check(upper,all).errors.some(e=>e.code==='SERVANTS'));
});
test('P4 transaction, snapshots, treizième/quatorzième, profils et erreurs non destructives',async()=>{
  const {s,profiles,p,service}=await setup();const untouched=structuredClone(p),draft=fill(p),original=deckSnapshot(draft);draft.name='Brouillon';draft.avatarId='AV000002';draft.backId='DDC000019';draft.cards.S000001=0;assert(deckDirty(draft,original));assert.notEqual(draft.avatarId,original.avatarId);assert.notDeepEqual(draft.cards,original.cards);assert.equal(original.backId,'DDC000001');assert.equal(original.name,'Deck 1');
  let state=await s.load();const valid=fill(p);valid.name='  Mon deck  ';state=await service.save(valid,state.revision,{isNew:true});const saved=state.profiles[0].decks[0];assert.equal(saved.name,'Mon deck');assert.equal(saved.profileId,p.profileId);assert.equal(saved.creationNumber,1);assert.equal(saved.validationRevision,'alpha-p4-1');assert.deepEqual(state.profiles[0].cards,untouched.cards);assert.equal(state.profiles[0].lastNonCampaignAvatarId,undefined);
  const before=await s.load();const bad=deckSnapshot(saved);bad.cards.S000001=10;await assert.rejects(service.save(bad,before.revision),e=>e.code==='INVALID_DECK');assert.deepEqual(await s.load(),before);
  s.fail=true;const rename=deckSnapshot(saved);rename.name='Échec';await assert.rejects(service.save(rename,before.revision),e=>e.code==='WRITE_FAILED');s.fail=false;assert.deepEqual(await s.load(),before);assert.equal(rename.name,'Échec');
  state=await profiles.createProfile('Autre profil',before.revision);const idB=state.profiles[1].profileId;state=await profiles.selectProfile(idB,state.revision);await assert.rejects(service.save(rename,state.revision),e=>e.code==='STALE_STATE');assert.deepEqual((await s.load()).profiles[1].cards,initial.cards);assert.equal((await s.load()).profiles[1].decks,undefined);
  state=await profiles.selectProfile(p.profileId,state.revision);await assert.rejects(service.save(rename,before.revision),e=>e.code==='STALE_STATE');for(let n=2;n<=13;n++){const d=fill(p);state=await service.save(d,state.revision,{isNew:true});assert.equal(state.profiles[0].decks.length,n);}await assert.rejects(service.save(fill(p),state.revision,{isNew:true}),e=>e.code==='DECK_LIMIT');
  state=await service.remove(p.profileId,state.profiles[0].decks[2].deckId,state.revision);state=await service.save(fill(p),state.revision,{isNew:true});assert.equal(state.profiles[0].decks.at(-1).creationNumber,14);assert.deepEqual(state.profiles[0].cards,initial.cards);
  state=await s.update(v=>{v.profiles[0].cards.ZZZ000001=2;v.profiles[0].futureField={keep:true};return v;},state.revision);const edit=deckSnapshot(state.profiles[0].decks[0]);edit.name='Réparation';state=await service.save(edit,state.revision);assert.equal(state.profiles[0].cards.ZZZ000001,2);assert.deepEqual(state.profiles[0].futureField,{keep:true});
  await assert.rejects(s.update(v=>{v.profiles[0].deckSchemaVersion=2;return v;},state.revision),e=>e.code==='FUTURE_DECK_SCHEMA');assert.deepEqual(await s.load(),state);
});
test('P4 règles recapturées à la transaction, y compris droits et Faveurs',async()=>{
  const {s,p,service}=await setup();let state=await s.load();state=await s.update(v=>{grant(v.profiles[0]);return v;},state.revision);const all=state.profiles[0],base=fill(all),first=Object.keys(base.cards)[0];
  const variants=[];for(const[id,n]of [['AVS000001',2],['PRST000001',2],['H000001',7],['S000001',4],['ZZZ000001',1]]){const d=deckSnapshot(base);d.cards[id]=n;variants.push(d);}const notOwned=deckSnapshot(base);notOwned.avatarId='AV999999';variants.push(notOwned);const supplies=fill(all,{servants:41,spells:8,supplies:11});variants.push(supplies);
  for(const d of variants){const before=await s.load();await assert.rejects(service.save(d,before.revision,{isNew:true}),e=>e.code==='INVALID_DECK');assert.deepEqual(await s.load(),before);}
  const favor=deckSnapshot(base);favor.cards[first]--;favor.cards.PRST000001=1;assert(check(favor,all).valid);state=await s.update(v=>{v.profiles[0].settings.favors=false;return v;},state.revision);await assert.rejects(service.save(favor,state.revision,{isNew:true}),e=>e.errors?.some(x=>x.code==='FAVORS'));
  const old=deckSnapshot(base);old.cards[first]--;old.cards.AVS000002=1;assert(check(old,all).valid,'Mage can differ from chosen AV');
});
test('P4 curseur commun, taille et géométrie P3C conservées',()=>{assert(cursorValue(5).includes('width%3D%2232%22'));assert(cursorValue(10).endsWith('7 4, auto'));assert(cursorValue(5).endsWith('4 3, auto'));});
