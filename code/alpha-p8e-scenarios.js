import {installSoloAvatarPassives} from './solo-avatar.js';
const resources={classical:{aria:30,lenya:30,selene:30,fer:30,bois:30,pierre:30,nourriture:30},souls:20};
const side=(hand=[],servants=[])=>({resources:structuredClone(resources),hand,servants,drawPile:['H000018','R000001','H000018','R000001'],graveyard:[],avatarHp:50,initialSupplyCardId:'R000020',initialSupplyMultiplier:30});
const define=(key,label,a,b)=>{SCENARIOS['alpha-p8e-'+key]={label:'RECETTE P8E — '+label,participants:['rohen','raith'],fixedFirstParticipant:0,hidden:true,showTestResourcePanel:true,openingMode:'explicit-partial-fixture',testSetup:{player1:a,player2:b}};};
define('adept','11 — Adepte / morts et réserve',side(['MV000026','S000001']),side([],[{id:'H000018',prepared:true},{id:'H000036',prepared:true}]));
define('adept-payment','11 — Adepte / Échos gagnés puis payés',{...side(['MV000026','MV000010']),resources:{...structuredClone(resources),souls:0}},side([],[{id:'H000018',prepared:true}]));
define('necrane','12 — Nécrâne / Vengeance',side(['H000030']),side());
define('zombie','10 — Zombie / terrain adverse vide',side(['MV000010']),side());
define('frost','14 — Mage du froid / fin du tour adverse',side(['EDB000002']),side([],[{id:'H000018',prepared:true},{id:'H000018',prepared:true}]));
define('ashawe','16 — Ashawe / aura et Bêtes',side(['EDB000017'],[{id:'H000018',prepared:true}]),side([],[{id:'B000018',prepared:true,pdv:12,pdvMax:12}]));
define('fire','16 — Invocateur du feu / fin du tour',side(['EN000016']),side());
define('necropole','6 — Nécropole / cadenas',{...side(['R000027']),startingDeckCardIds:Array.from({length:15},()=> 'MV000001')},{...side(['R000027']),startingDeckCardIds:Array.from({length:15},()=> 'MV000001')});
for(const board of['PLAT000001','PLAT000004','PLAT000002']){define('board-'+board,'7 — Emplacements / '+board,side(['H000018','R000001']),side());SCENARIOS['alpha-p8e-board-'+board].testBoardId=board;}
define('history','18–22 — Historique, textes et cadrage',{...side(['S000015','TRL000018','EDB000017']),graveyard:['EDB000010','EDB000004','EDB000012']},{...side(),graveyard:['H000018','H000005','R000001']});
define('history-favor','21–22 — Faveur automatique et aperçu',{...side(),drawPile:['PRST000014','H000018','H000018','H000018']},side());
define('mirror','1 — Main d’argent / deux attaques',side(['H000018'],[]),side([],[{id:'H000018',prepared:true},{id:'H000018',prepared:true}]));SCENARIOS['alpha-p8e-mirror'].participants=['mainArgent','raith'];
if(new URLSearchParams(location.search).get('scenario')?.startsWith('alpha-p8e-')){const note=document.createElement('p');note.className='interface-alpha-note';note.style.cssText='position:fixed;left:25%;right:25%;top:64px;z-index:30000;background:#14202c;color:#d9edf8;border-left:3px solid #80a5bd;padding:8px 12px;font:14px/1.4 Georgia;pointer-events:none';note.textContent='RECETTE P8E — état artificiel en mémoire, deck partiel et ressources imposées. Recharger réinitialise ce témoin. Aucune progression personnelle.';document.body.append(note);if(new URLSearchParams(location.search).get('scenario')==='alpha-p8e-mirror')installSoloAvatarPassives();}

const selector=document.getElementById('scenarioSelect');for(const id of Object.keys(SCENARIOS).filter(id=>id.startsWith('alpha-p8e-')))if(selector&&!selector.querySelector('option[value="'+id+'"]'))selector.add(new Option(SCENARIOS[id].label,id));
