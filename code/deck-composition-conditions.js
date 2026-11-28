// Shared static construction rules. Human possession checks remain separate.
const normal=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function deckCompositionConditions(counts,cards){
 const byId=new Map(cards.map(c=>[c.id,c])),issues=[];
 const positive=Object.entries(counts||{}).filter(([,n])=>Number.isSafeInteger(n)&&n>0);
 const factionCount=name=>positive.reduce((sum,[id,n])=>{const c=byId.get(id);return sum+(c?.type==='Serviteur'&&normal(c.faction)===normal(name)?n:0);},0);
 const rule=(id,met,code,message)=>{if(counts?.[id]>0&&!met)issues.push({id,code,message});};
 const distinctTrolls=positive.filter(([id])=>byId.get(id)?.type==='Serviteur'&&normal(byId.get(id)?.faction)==='troll').length;
 rule('R000026',distinctTrolls>=5,'TROLLS','Cache de gros cailloux nécessite au moins 5 IDs de serviteurs Trolls distincts.');
 rule('R000027',factionCount('Mort-vivant')>=15,'UNDEAD','Cimetière nécessite au moins 15 exemplaires de serviteurs Morts-vivants.');
 rule('EDB000014',factionCount('Elfe des bois')>=15,'WOOD_ELVES','Dryade de l’arbre de vie nécessite au moins 15 serviteurs Elfes des bois.');
 for(const[id,faction,minimum]of [['EDB000015','Elfe des bois',15],['R000028','Elfe de glace',15],['R000030','Elfe noir',10],['R000031','Orc',10]])rule(id,factionCount(faction)>=minimum,'COMPOSITION_'+id,`${byId.get(id)?.name||id} nécessite au moins ${minimum} serviteurs de faction ${faction}.`);
 rule('DIV000018',factionCount('Elfe noir')===0,'COMPOSITION_DIV000018','Shal’Ulm le paria interdit les serviteurs Elfes noirs dans le deck initial.');
 return issues;
}
