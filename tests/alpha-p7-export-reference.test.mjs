import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCatalogueExportDate,assertUniqueExportDates} from '../tools/data-export-reference.mjs';
const prefix="Jeu de cartes fantasy « Mythes d'Eloron » - export ",parse=date=>parseCatalogueExportDate(prefix+date+'.xlsx',{prefix});
test('The active corrected French-date export compares chronologically with historical ISO exports',()=>{assert.equal(parse('06.12.2026'),'2026-12-06');assert.equal(parse('2026-11-28'),'2026-11-28');assert.ok(parse('06.12.2026')>parse('2026-11-28'));assert.equal(parse('29.02.2024'),'2024-02-29');});
test('Invalid dates, suffix downloads and unrelated workbooks cannot become the active catalogue by approximation',()=>{for(const date of ['31.02.2026','2026-02-29','2026-13-01','06.12.2026 (1)','V0.2.5','2026-11-28.bak'])assert.equal(parse(date),null);assert.equal(parseCatalogueExportDate('Another export 2026-12-06.xlsx',{prefix}),null);});
test('Two representations of the same export date remain an explicit duplicate, never an arbitrary first match',()=>{assert.throws(()=>assertUniqueExportDates([{date:parse('06.12.2026')},{date:parse('2026-12-06')}]),/DUPLICATE_EXPORT_DATE/);assert.equal(assertUniqueExportDates([{date:parse('2026-11-28')},{date:parse('06.12.2026')}]).length,2);});
