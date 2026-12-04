import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const sandbox={};vm.runInNewContext(fs.readFileSync('code/card-rendering-core.js','utf8'),sandbox);const core=sandbox.CardRenderingCore;
const catalogue=JSON.parse(fs.readFileSync('code/collection-catalogue.json','utf8')),byId=Object.fromEntries(catalogue.cards.map(c=>[c.id,c]));
const visible=html=>html.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"');
test('French typography decodes nested and damaged entities without deleting genuine punctuation or line breaks',()=>{
 const inputs=['3&nbsp; serviteurs ; et 2','3&nbsp\u00a0;serviteurs','«&amp;nbsp;Elfes de glace&amp;nbsp;»','« \u202f\u00a0Elfes de glace\u00a0 \u202f»','2 \u00a0PDV ;\n\n3 ATK','Texte déjà normalisé : 3 PDV ; 1 ATK'];
 for(const source of inputs){const n=core.normalizeFrenchTypography(source);assert.equal(core.normalizeFrenchTypography(n),n,source);assert(!/&(?:amp|nbsp)/.test(n));assert(!/[ \u00a0\u202f]{2}/.test(n));}
 assert.equal(core.normalizeFrenchTypography('Un ; deux ; trois').split(';').length,3);assert(core.normalizeFrenchTypography(inputs[4]).includes('\n\n'));
});
test('Source markup is tokenized safely and numeric entities cannot become highlighted fragments',()=>{
 for(const source of ['<img src=x onerror=alert(1)>','&lt;img src=x onerror=alert(1)&gt;','&amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt;']){const html=core.formatPlayerFacingCardText(source);assert(!/<(?:img|script)\b/i.test(html));assert.equal(core.formatPlayerFacingCardText(html),html);}
 const html=core.formatPlayerFacingCardText('L&#39;attaque &lt; 4 et *2 PDV* [Rempart]');assert(!/&#<|&amp;#/.test(html));assert(html.includes('data-keyword="Rempart"'));assert(html.includes('class="kv">2 PDV</strong>'));assert(visible(html).includes("L'attaque < 4"));
});
test('Semantic emphasis covers every requested ATK, PDV and numeral without nesting numeric spans',()=>{
 const text='1 PDV, 2 ATK, 3 PDV ; 4 à 6 ; [Initiative] *5 ATK*';const html=core.formatPlayerFacingCardText(text);assert.equal((html.match(/class="kv"/g)||[]).length,9);assert(!/<strong[^>]*><strong/.test(html));assert.equal(core.formatPlayerFacingCardText(html),html);
});
test('Triangle and Patrouille render without stray semicolons or doubled guillemet spaces',()=>{
 const triangle=core.formatPlayerFacingCardText(byId.S000055.render.text);assert(!visible(triangle).includes(';'));assert(visible(triangle).includes('3 serviteurs'));const patrol=visible(core.formatPlayerFacingCardText(byId.S000029.render.text));assert(!/[ \u00a0\u202f]{2}/.test(patrol));assert(patrol.includes('«\u00a0Elfes de glace\u00a0»'));
});
test('Relations are explicit, ordered and non-transitive, preserving former valid links',()=>{
 const links=id=>Array.from(core.resolveRelatedCards(byId[id].model,{cardLookup:byId}).resolvedCards,c=>c.id);
 assert.equal(links('S000064')[0],'H000037');for(const id of ['S000063','S000034','S000017','S000065','S000066','S000067'])assert(links('S000064').includes(id));
 for(const[a,b]of [['R000028','EDG000008'],['H000038','S000070'],['S000003','EDB000005'],['S000003','EDB000001']]){assert(links(a).includes(b));assert(links(b).includes(a));}
 for(const id of ['R000010','R000009','R000030'])assert(links('EN000014').includes(id));assert(!links('EDB000005').includes('EDB000001'));assert(!links('EDB000001').includes('EDB000005'));
 for(const id of ['S000064','R000028','EDG000008','H000038','S000070','S000003'])assert.equal(new Set(links(id)).size,links(id).length);
});
test('All catalogue descriptions normalize idempotently and stay free of broken whitespace entities',()=>{
 for(const c of catalogue.cards)for(const text of [c.render?.text,c.render?.detailed])if(text){const html=core.formatPlayerFacingCardText(text,c.model);assert(!/&nbsp[ \u00a0\u202f]+;|&#<strong/.test(html),c.id);assert.equal(core.formatPlayerFacingCardText(html,c.model),html,c.id);}
});

test('native full views retain mechanical keywords and remove complete bracketed implementation instructions',()=>{
 const text=core.formatPlayerFacingCardText('Inflige [Gel] pendant 2 tours. [ID = S000064] [Remplace les sorts du propriétaire ID = S000063 par S000065.]');
 assert(text.includes('Gel'));assert(text.includes('2'));assert(!/Remplace|S0000|ID\s*=/u.test(text));
});
