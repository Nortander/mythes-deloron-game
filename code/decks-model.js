// Deck definitions reference possessions; no copy is reserved or consumed between decks.
export const DECK_RULES_REVISION='alpha-p4-1';
export class DeckError extends Error{constructor(code,errors=[]){super(code);this.code=code;this.errors=errors;}}
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function validateDeckStorageShape(profile){
  if(profile.deckSchemaVersion!==undefined&&profile.deckSchemaVersion>1)throw new DeckError('FUTURE_DECK_SCHEMA');
  if(profile.decks===undefined)return;
  if(!Array.isArray(profile.decks)||profile.deckSchemaVersion!==1)throw new DeckError('INVALID_DECK_DATA');
  const ids=new Set();for(const d of profile.decks){
    if(!record(d)||typeof d.deckId!=='string'||!d.deckId||ids.has(d.deckId)||d.profileId!==profile.profileId||!Number.isSafeInteger(d.creationNumber)||d.creationNumber<1||typeof d.name!=='string'||typeof d.avatarId!=='string'||typeof d.backId!=='string'||!record(d.cards)||!Object.entries(d.cards).every(([id,n])=>/^[A-Z]{1,5}\d{6}$/.test(id)&&Number.isSafeInteger(n)&&n>=0))throw new DeckError('INVALID_DECK_DATA');
    ids.add(d.deckId);
  }
  if(profile.deckSequence!==undefined&&(!Number.isSafeInteger(profile.deckSequence)||profile.deckSequence<0))throw new DeckError('INVALID_DECK_DATA');
}
export const normalizeDeckName=(name,number)=>String(name??'').trim()||`Deck ${number}`;
export const nextDeckNumber=p=>Math.max(p.deckSequence||0,...(p.decks||[]).map(d=>d.creationNumber),0)+1;
export function newDeck(profile){return{deckId:crypto.randomUUID(),profileId:profile.profileId,creationNumber:nextDeckNumber(profile),name:`Deck ${nextDeckNumber(profile)}`,avatarId:profile.avatars.includes('AV000001')?'AV000001':'',backId:profile.backs.includes('DDC000001')?'DDC000001':'',cards:{}};}
export const deckSnapshot=d=>structuredClone(d);
export const deckDirty=(a,b)=>JSON.stringify(a)!==JSON.stringify(b);
const normal=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const lookup=cards=>new Map(cards.map(c=>[c.id,c]));
export function cardLimit(card,profile){
  if(!card||card.type==='Avatar'||card.obtainability!=='OBTAINABLE')return 0;
  return Math.max(0,Math.min(profile.cards[card.id]||0,card.maxOwned??0,card.type==='Sort'?3:card.type==='Serviteur'?6:Infinity,/^(AVS|PRST)/.test(card.id)?1:Infinity));
}
export function deckStatistics(deck,cards){const byId=lookup(cards),s={total:0,servants:0,spells:0,supplies:0,avs:0,prst:0,trollIds:0,undead:0,woodElves:0};
  for(const[id,n]of Object.entries(deck.cards||{})){if(!Number.isSafeInteger(n)||n<=0)continue;const c=byId.get(id);if(c?.type!=='Avatar')s.total+=n;
    if(c?.type==='Serviteur'){s.servants+=n;const faction=normal(c.faction);if(faction.includes('troll'))s.trollIds++;if(faction.includes('mort'))s.undead+=n;if(faction.includes('elfe')&&faction.includes('bois'))s.woodElves+=n;}
    if(c?.type==='Sort')s.spells+=n;if(c?.type==='Approvisionnement')s.supplies+=n;if(id.startsWith('AVS'))s.avs+=n;if(id.startsWith('PRST'))s.prst+=n;
  }return s;
}
export function validateDeck(deck,profile,cards,backs){
  const errors=[],byId=lookup(cards),s=deckStatistics(deck,cards),add=(code,message)=>errors.push({code,message});
  if(deck.profileId!==profile.profileId)add('OWNER','Le propriétaire du deck ne correspond pas au profil actif.');
  if(!profile.avatars.includes(deck.avatarId)||byId.get(deck.avatarId)?.type!=='Avatar')add('AVATAR','Choisissez un avatar débloqué.');
  if(!profile.backs.includes(deck.backId)||!backs.some(b=>b.id===deck.backId))add('BACK','Choisissez un dos de carte possédé.');
  if(s.total!==60)add('TOTAL','Votre deck doit contenir exactement 60 cartes (hors Avatar).');
  if(s.servants<20||s.servants>50)add('SERVANTS','Votre deck doit contenir entre 20 et 50 serviteurs.');
  if(s.spells>20)add('SPELLS','Votre deck ne peut contenir que jusqu’à 20 cartes de type Sort.');
  if(s.supplies>10)add('SUPPLIES','Votre deck ne peut contenir que jusqu’à 10 cartes de type Approvisionnement.');
  if(s.avs>1)add('AVS','Votre deck ne peut pas contenir plus d’un serviteur « Mage du Cercle ».');
  if(s.prst>1)add('PRST','Votre deck ne peut pas contenir plus d’un sort « Faveur ».');
  if(s.prst&&profile.settings.favors===false)add('FAVORS','Les sorts « Faveur » ont été interdits dans vos paramètres de partie.');
  if(!record(deck.cards))add('CARDS','Composition illisible.');
  else for(const[id,n]of Object.entries(deck.cards)){
    if(!Number.isSafeInteger(n)||n<0){add('QUANTITY_'+id,`${id} : la quantité doit être un entier positif ou nul.`);continue;}if(!n)continue;
    const c=byId.get(id);if(!c){add('UNKNOWN_'+id,`${id} : carte temporairement absente du catalogue ; définition conservée.`);continue;}
    if(c.type==='Avatar'||c.obtainability!=='OBTAINABLE'){add('UNOBTAINABLE_'+id,`${c.name} : carte non admissible dans le deck.`);continue;}
    if(n>cardLimit(c,profile))add('LIMIT_'+id,`${c.name} : ${n} exemplaires demandés, maximum actuel ${cardLimit(c,profile)} (possession ${profile.cards[id]||0}).`);
  }
  if(deck.cards?.R000026>0&&s.trollIds<5)add('TROLLS','Cache de gros cailloux nécessite au moins 5 IDs de serviteurs Trolls distincts.');
  if(deck.cards?.R000027>0&&s.undead<15)add('UNDEAD','Cimetière nécessite au moins 15 exemplaires de serviteurs Morts-vivants.');
  if(deck.cards?.EDB000014>0&&s.woodElves<15)add('WOOD_ELVES','Dryade de l’arbre de vie nécessite au moins 15 serviteurs Elfes des bois.');
  return{valid:errors.length===0,errors,statistics:s};
}
export function createDecksService(storage,catalogue){
  const owner=(state,id)=>{const p=state.profiles.find(p=>p.profileId===id);if(!p||state.activeProfileId!==id)throw new DeckError('STALE_STATE');validateDeckStorageShape(p);return p;};
  return{
    save(draft,revision,{isNew=false}={}){
      if(!Number.isSafeInteger(revision))throw new DeckError('STALE_STATE');
      const copy=deckSnapshot(draft);
      return storage.update(state=>{const p=owner(state,copy.profileId),decks=p.decks||[],index=decks.findIndex(d=>d.deckId===copy.deckId);
        if(isNew?(index!==-1||decks.length>=13):(index===-1))throw new DeckError(isNew&&decks.length>=13?'DECK_LIMIT':'STALE_STATE');
        if(isNew){copy.creationNumber=nextDeckNumber(p);}else if(copy.creationNumber!==decks[index].creationNumber)throw new DeckError('STALE_STATE');
        copy.name=normalizeDeckName(copy.name,copy.creationNumber);const result=validateDeck(copy,p,catalogue.cards,catalogue.backs);if(!result.valid)throw new DeckError('INVALID_DECK',result.errors);
        copy.validationRevision=DECK_RULES_REVISION;
        if(isNew){decks.push(copy);p.deckSequence=copy.creationNumber;}else decks[index]={...decks[index],...copy};
        p.deckSchemaVersion=1;p.decks=decks;return state;
      },revision);
    },
    remove(profileId,deckId,revision){if(!Number.isSafeInteger(revision))throw new DeckError('STALE_STATE');return storage.update(state=>{const p=owner(state,profileId);if(!p.decks?.some(d=>d.deckId===deckId))throw new DeckError('STALE_STATE');p.deckSequence=Math.max(p.deckSequence||0,...p.decks.map(d=>d.creationNumber));p.decks=p.decks.filter(d=>d.deckId!==deckId);return state;},revision);},
    markSeen(profileId,cardId,revision){return storage.update(state=>{const p=owner(state,profileId);if(p.acquisitions?.[cardId]&&p.cards[cardId]>0){p.collectionSeen={...(p.collectionSeen||{}),[cardId]:p.acquisitions[cardId]};}return state;},revision);}
  };
}
