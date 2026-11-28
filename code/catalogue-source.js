// Read by header names. A malformed source never becomes a first/last-row-wins catalogue.
export function readHeaderTable(sheet,required){
  const row=sheet.values.findIndex(r=>required.every(name=>r.includes(name)));if(row<0)throw Error('MISSING_HEADERS: '+required.join(', '));
  const headers=sheet.values[row],used=new Set();for(const h of headers.filter(Boolean)){if(used.has(h))throw Error('DUPLICATE_HEADER: '+h);used.add(h);}
  return sheet.values.slice(row+1).map((r,i)=>({sourceRow:row+i+2,fields:Object.fromEntries(headers.flatMap((h,c)=>h?[[h,r[c]??null]]:[]))}));
}
export function normalizeCardSourceTable(sheet){
  const rows=readHeaderTable(sheet,['ID unique','Nom en jeu','Type de carte','Race/ faction','Coût','Type de ressource obligatoire pour la jouer','Maximum possédé']),seen=new Set();
  return rows.filter(r=>r.fields['ID unique']).map(({sourceRow,fields:f})=>{
    const id=f['ID unique'];if(!/^[A-Z]+\d{6}$/.test(id)||seen.has(id))throw Error('DUPLICATE_OR_INVALID_CARD_ID: '+id);seen.add(id);
    const maxOwned=f['Maximum possédé'];if(!Number.isSafeInteger(maxOwned)||maxOwned<0)throw Error('INVALID_MAX_OWNED: '+id);
    if(!f['Nom en jeu']||!f['Type de carte'])throw Error('MISSING_CARD_FIELDS: '+id);
    return{id,name:f['Nom en jeu'],type:f['Type de carte'],faction:f['Race/ faction'],attack:f.Attaque,health:f.Vie,totalCost:f['Coût'],resourceText:f['Type de ressource obligatoire pour la jouer'],condition:f['Condition(s) supplémentaire pour la jouer'],description:f['Description en jeu'],detailedEffect:f['Effet détaillé'],keywordText:f['Mot(s) clé(s) utilisé(s)'],maxOwned,obtainability:maxOwned>0?'OBTAINABLE':'NON_OBTAINABLE',sourceRow};
  });
}
