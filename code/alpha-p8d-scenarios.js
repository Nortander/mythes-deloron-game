// Small explicit memory fixtures. These partial decks never use production opening admission.
const resources={classical:{aria:30,lenya:30,selene:30,fer:30,bois:30,pierre:30,nourriture:30},souls:20};
const side=(hand=[],servants=[])=>({resources:structuredClone(resources),hand,servants,drawPile:['H000018','R000001','H000018','R000001'],graveyard:[],avatarHp:50,initialSupplyCardId:'R000020',initialSupplyMultiplier:30});
const define=(key,label,a,b)=>{SCENARIOS['alpha-p8d-'+key]={label:'RECETTE P8D — '+label,participants:['rohen','raith'],fixedFirstParticipant:0,hidden:true,showTestResourcePanel:true,openingMode:'explicit-partial-fixture',testSetup:{player1:a,player2:b}};};
define('gultark','1 — Gultark / protection native',side([], [{id:'ORC000020',prepared:true}]),side([], [{id:'H000018',pdvMax:3,pdv:3,prepared:true},{id:'H000036',pdvMax:3,pdv:3,prepared:true}]));
define('kyra','4 — Kyra / Sang-froid',side(['S000001','S000011']),side([], [{id:'EDB000013',prepared:true},{id:'H000036',prepared:true}]));
define('necrane','9 — Nécrâne / ordre des invocations',side([], [{id:'H000030',prepared:true}]),side());
define('rampant','23 — Rampant caustique',side(['B000018']),side([], [{id:'H000018',pdvMax:15,pdv:15,prepared:true}]));
define('forestier','3 — Forestier / pioche physique',side(['EDB000010']),side());
for(const[id,key]of[['S000068','burn-fireball'],['S000062','burn-wave'],['ORC000001','burn-shaman'],['ORC000017','burn-master']])define(key,'2 — Embrasement / '+id,side([id]),side([], [{id:'H000018',pdvMax:30,pdv:30,prepared:true},{id:'H000018',pdvMax:30,pdv:30,prepared:true}]));
if(new URLSearchParams(location.search).get('scenario')?.startsWith('alpha-p8d-')){const note=document.createElement('p');note.className='interface-alpha-note';note.style.cssText='position:fixed;left:25%;right:25%;top:8px;z-index:30000';note.textContent='RECETTE P8D — état artificiel en mémoire, deck partiel et ressources imposées. Aucun profil ou résultat de campagne modifié.';document.body.append(note);}

define('burn-combined','2 — Mage de guerre / même effet froid et feu',side(['H000007']),side([], [{id:'H000018',pdvMax:30,pdv:30,prepared:true},{id:'H000018',pdvMax:30,pdv:30,prepared:true}]));

for(const board of ['PLAT000004','PLAT000001']){
 const key='board-'+board;define(key,'26 — Emplacements / '+board,side(['H000018','R000001']),side([], [{id:'H000018',prepared:true}]));
 SCENARIOS['alpha-p8d-'+key].testBoardId=board;
}
