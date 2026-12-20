import {deckCompositionConditions} from './deck-composition-conditions.js';
// Source normalization only. No profile writes, network calls or AI-specific rule exceptions.
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const AVATARS=Object.freeze({ROHEN:'AV000001',LESOMBRE:'AV000002',UNDERGAST:'AV000003','SHAR-DES-ILES':'AV000004',YRIA:'AV000005',GOR:'AV000006',URAM:'AV000007',HOKHAN:'AV000008',RAITH:'AV000009',IANNA:'AV000010','MAIN-DARGENT':'AV000011','ZAHAAR-SERPENT':'AV000012',ISGRIMM:'AV000013','JOUEUR-DE-FLUTE':'AV000014'});
const DIFFICULTY={novice:'novice',adepte:'adept',maitre:'master','mage du cercle':'circle'};
export function assertUniqueCards(cards){const ids=new Set();for(const c of cards){if(!c.id||ids.has(c.id))throw new Error('DUPLICATE_OR_MISSING_CARD_ID: '+c.id);ids.add(c.id);}return new Map(cards.map(c=>[c.id,c]));}
export function importAiDeckSheets({sheets,cards,provenance={},implementedCardIds=[],implementedAvatarIds=[],exceptions={}}){
  const byId=assertUniqueCards(cards),decks=[],placeholders=[],issues=[],seen=new Set(),implemented=new Set(implementedCardIds),avatars=new Set(implementedAvatarIds);
  for(const sheet of sheets){
    const rows=sheet.values;if(!Array.isArray(rows))throw new Error('MISSING_SHEET_VALUES');
    const headerRow=rows.findIndex(row=>row?.some((v,c)=>normalize(v)==='id'&&normalize(row[c+1])==='nom en jeu'));
    if(headerRow<0){issues.push({code:'MISSING_BLOCK_HEADERS',sheet:sheet.title});continue;}
    const starts=rows[headerRow].flatMap((v,c)=>normalize(v)==='id'?[c]:[]);
    for(let bi=0;bi<starts.length;bi++){
      const col=starts[bi],end=starts[bi+1]??Math.max(...rows.map(r=>r?.length||0)),header=rows[headerRow].slice(col,end),top=rows.slice(0,headerRow).map(r=>r?.[col]).find(v=>/ID du deck\s*=/i.test(String(v))),match=String(top??'').match(/ID du deck\s*=\s*"([^"]+)"\s*-\s*Difficulté de l'IA\s*=\s*(.+)/iu);
      if(!match){issues.push({code:'MISSING_DECK_ID',sheet:sheet.title,column:col});continue;}
      const deckId=match[1],difficulty=DIFFICULTY[normalize(match[2])],prefix=deckId.match(/^DECK_(.+)_(?:NOV|ADP|MTR|MGC)/)?.[1],avatarId=AVATARS[prefix],local=[];
      const typeColumns=header.flatMap((v,i)=>/^(serviteur|sort|approvisionnement)/.test(normalize(v))?[{index:col+i,type:normalize(v).startsWith('serviteur')?'Serviteur':normalize(v).startsWith('sort')?'Sort':'Approvisionnement'}]:[]);
      const composition=[],totals={Serviteur:0,Sort:0,Approvisionnement:0};let cachedTotal=null;
      for(let ri=headerRow+1;ri<rows.length;ri++){
        const r=rows[ri]||[],id=r[col];if(normalize(id)==='total'){cachedTotal=r[col+1];continue;}if(normalize(id).startsWith('sous-total'))continue;
        const quantities=typeColumns.map(t=>({type:t.type,value:r[t.index]??0}));if((id===null||id===undefined||id==='')&&!quantities.some(q=>q.value!==0))continue;
        const where={sheet:sheet.title,row:ri+1,column:col+1};
        if(typeof id!=='string'||!/^[A-Z]+\d{6}$/.test(id)){local.push({code:'INVALID_CARD_ID',id,where});continue;}
        const nonzero=quantities.filter(q=>q.value!==0);if(nonzero.length!==1||nonzero.some(q=>!Number.isSafeInteger(q.value)||q.value<=0)){local.push({code:'INVALID_QUANTITY',id,quantities,where});continue;}
        const {type,value:quantity}=nonzero[0],card=byId.get(id);if(!card)local.push({code:'UNKNOWN_CARD',id,where});else{
          if(normalize(card.name)!==normalize(r[col+1]))local.push({code:'NAME_MISMATCH',id,sourceName:r[col+1],catalogueName:card.name,where});
          if(card.type!==type)local.push({code:'TYPE_MISMATCH',id,type,catalogueType:card.type,where});
          if(!exceptions[deckId]?.includes(id)&&(!(card.maxOwned>0)||card.obtainability==='NON_OBTAINABLE'))local.push({code:'GENERATED_IN_INITIAL_DECK',id,where});
          else if(!exceptions[deckId]?.includes(id)&&quantity>card.maxOwned)local.push({code:'CATALOGUE_MAX_EXCEEDED',id,quantity,maximum:card.maxOwned,where});
          if(!implemented.has(id))local.push({code:'UNIMPLEMENTED_CARD',id,where});
        }
        if(composition.some(c=>c.id===id))local.push({code:'DUPLICATE_DECK_CARD_ID',id,where});composition.push({id,name:r[col+1],type,quantity,sourceRow:ri+1});totals[type]+=quantity;
      }
      if(!composition.length&&!local.length){placeholders.push({deckId,avatarId,difficulty,sheet:sheet.title});continue;}
      if(seen.has(deckId)){local.push({code:'DUPLICATE_DECK_ID',deckId});for(const earlier of decks.filter(d=>d.deckId===deckId)){earlier.issues.push({code:'DUPLICATE_DECK_ID',deckId});earlier.status='pending';}}seen.add(deckId);
      if(!avatarId)local.push({code:'UNKNOWN_AVATAR_IDENTITY',deckId});if(!difficulty)local.push({code:'UNKNOWN_DIFFICULTY',value:match[2]});if(!avatars.has(avatarId))local.push({code:'UNIMPLEMENTED_AVATAR',id:avatarId});
      const total=Object.values(totals).reduce((a,b)=>a+b,0);if(total!==60||totals.Serviteur<20||totals.Serviteur>50||totals.Sort>20||totals.Approvisionnement<2||totals.Approvisionnement>10)local.push({code:'INVALID_COMPOSITION_TOTALS',total,totals});
      local.push(...deckCompositionConditions(Object.fromEntries(composition.map(c=>[c.id,c.quantity])),cards).map(issue=>({...issue,code:'COMPOSITION_PREREQUISITE',rule:issue.code})));
      for(const[prefix,limit]of [['AVS',1],['PRST',1]]){const count=composition.filter(c=>c.id.startsWith(prefix)).reduce((n,c)=>n+c.quantity,0);if(count>limit)local.push({code:'SPECIAL_CARD_LIMIT',prefix,count,limit});}
      if(cachedTotal!==null&&cachedTotal!==total)local.push({code:'STALE_OR_INCORRECT_TOTAL',cachedTotal,recomputed:total});
      const notes=rows.slice(0,headerRow).map(r=>r?.slice(col,end)||[]).find(r=>r.some(v=>normalize(v)==='strategie globale du deck'))||[];
      const valueAfter=label=>{const i=notes.findIndex(v=>normalize(v)===label);return i<0?null:notes.slice(i+1).find(v=>v!==null&&v!==undefined&&v!=='')??null;};
      const favorsSource=valueAfter('faveurs autorisees'),favorsText=normalize(favorsSource),favorsAllowed=/^oui(?:\s*\(.*\))?$/.test(favorsText);if(favorsText!=='non'&&!favorsAllowed)local.push({code:'UNKNOWN_FAVORS',value:favorsText});
      if(favorsText==='non'&&composition.some(c=>c.id.startsWith('PRST')))local.push({code:'FAVOR_FORBIDDEN_BY_DECK_SETTINGS'});
      decks.push({deckId,avatarId,difficulty,composition,total,totals,strategy:valueAfter('strategie globale du deck'),notes:valueAfter('informations additionnelles'),favors:favorsAllowed,favorsSource,provenance:{...provenance,sheet:sheet.title,sheetId:sheet.sheetId??null,headerRow:headerRow+1,column:col+1},issues:local,status:local.length?'pending':'usable'});
    }
  }
  return {schemaVersion:1,decks,placeholders,issues};
}
