// P8F witnesses are explicit, partial memory fixtures, never a saved deck or campaign.
const resources={classical:{aria:30,bois:30,fer:30,lenya:30,nourriture:30,pierre:30,selene:30},souls:20};
const side=(hand=[],servants=[])=>({resources:structuredClone(resources),hand,servants,drawPile:['H000018','R000001','H000018','R000001'],graveyard:[],avatarHp:50,initialSupplyCardId:'R000020',initialSupplyMultiplier:30});
const unit=(id,extra={})=>({id,prepared:true,...extra});
const define=(key,label,a,b)=>{SCENARIOS['alpha-p8f-'+key]={label:'RECETTE P8F — '+label,participants:['rohen','raith'],fixedFirstParticipant:0,hidden:true,showTestResourcePanel:true,openingMode:'explicit-partial-fixture',testSetup:{player1:a,player2:b}};};
define('ashawe','1 — Ashawe, illustration complète',side(['EDB000017']),side());
define('pixie','2–3 — Trois copies successives de Pixie',side(['EDB000012'],[unit('H000018'),unit('H000018')]),side());
define('ice','3 — Mage de glace et Élémentaire',side(['EDG000005']),side());
define('igor','2–3 — Igor et deux Élémentaires de feu',side(['H000031']),side());
define('necrane','3 — Nécrâne et invocation de fin de tour',side(['H000030']),side());
define('golem','2–3 — Golem, trois places libres après départ',side([],[unit('DIV000008'),unit('H000018'),unit('H000018'),unit('H000018')]),side());
const ally=()=>unit('H000018',{pdv:1,pdvMax:4}),victim=(extra={})=>unit('H000005',{atk:0,pdv:8,pdvMax:8,...extra});
define('druid','4 — Druide, un seul allié blessé',side([],[unit('EDB000001'),ally()]),side([],[victim()]));
define('druid-lethal','4 — Soin malgré la mort de la cible',side([],[unit('EDB000001'),ally()]),side([],[victim({pdv:2})]));
define('druid-counter','4 — Riposte du Druide, tour adverse',side([],[victim({atk:1})]),side([],[unit('EDB000001'),ally()]));
define('druid-alone','4 — Druide seul',side([],[unit('EDB000001')]),side([],[victim()]));
define('druid-undead-ally','4 — Allié Mort-vivant exclu',side([],[unit('EDB000001'),unit('MV000001',{pdv:1,pdvMax:4})]),side([],[victim()]));
define('druid-full','4 — Allié au maximum',side([],[unit('EDB000001'),unit('H000018',{pdv:4,pdvMax:4})]),side([],[victim()]));
define('druid-zero','4 — Zéro dégât, aucun soin',side([],[unit('EDB000001',{atk:0}),ally()]),side([],[victim()]));
define('druid-undead-target','4 — Dégâts doublés, soin de un',side([],[unit('EDB000001'),ally()]),side([],[unit('MV000001',{atk:0,pdv:8,pdvMax:8})]));
define('druid-chain','4 — Vengeance mortelle sur le Druide',side([],[unit('EDB000001',{pdv:1}),'','',ally()]),side([],[unit('EN000002')]));
if(new URLSearchParams(location.search).get('scenario')?.startsWith('alpha-p8f-')){const note=document.createElement('p');note.className='interface-alpha-note';note.style.cssText='position:fixed;left:25%;right:25%;top:64px;z-index:30000;background:#14202c;color:#d9edf8;border-left:3px solid #80a5bd;padding:8px 12px;font:14px/1.4 Georgia;pointer-events:none';note.textContent='RECETTE P8F — état artificiel en mémoire, deck partiel et ressources imposées. Vitesse normale. Recharger réinitialise ; aucune progression de profil.';document.body.append(note);}
const selector=document.getElementById('scenarioSelect');for(const id of Object.keys(SCENARIOS).filter(id=>id.startsWith('alpha-p8f-')))if(selector&&!selector.querySelector('option[value="'+id+'"]'))selector.add(new Option(SCENARIOS[id].label,id));