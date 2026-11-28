import fs from 'node:fs';
import {importAiDeckSheets} from '../code/ai-deck-import.js';
const [snapshotPath,cataloguePath,outputPath]=process.argv.slice(2);
if(!snapshotPath||!cataloguePath||!outputPath)throw Error('Usage: node tools/import-ai-decks.mjs snapshot.json catalogue.json output.json');
const snapshot=JSON.parse(fs.readFileSync(snapshotPath,'utf8')),catalogue=JSON.parse(fs.readFileSync(cataloguePath,'utf8'));
const result=importAiDeckSheets({sheets:snapshot.sheets,cards:catalogue.cards,provenance:snapshot.provenance||{},implementedCardIds:snapshot.implementedCardIds||[],implementedAvatarIds:snapshot.implementedAvatarIds||[],exceptions:snapshot.authorizedExceptions||{}});
fs.writeFileSync(outputPath,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({decks:result.decks.length,usable:result.decks.filter(d=>d.status==='usable').length,pending:result.decks.filter(d=>d.status==='pending').length,placeholders:result.placeholders.length,issues:result.issues.length}));
