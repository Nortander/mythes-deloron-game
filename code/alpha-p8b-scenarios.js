// P8B recipes: memory only; Collector x20 is an explicitly artificial payment support.
const reserve={classical:{aria:20,lenya:20,selene:20,fer:20,bois:20,pierre:20,nourriture:20},souls:20};
const side=(x={})=>({hand:[],drawPile:[],graveyard:[],servants:[],resources:{},avatarHp:40,initialSupplyCardId:null,...x});
const body=(id,hp=12,atk=1)=>({id,pdv:hp,pdvMax:hp,atk,prepared:true});
const cases={
 turns:{label:'Gemme : clic humain / refus adverse',a:{drawPile:['H000001']},b:{drawPile:['H000005']}},
 combatSurvive:{label:'Combat : les deux survivent',a:{servants:[body('H000005',5,2)]},b:{servants:[body('H000001',6,1)]}},
 combatAttacker:{label:'Combat : seul l’attaquant survit',a:{servants:[body('H000005',5,4)]},b:{servants:[body('H000001',2,1)]}},
 combatTarget:{label:'Combat : seule la cible survit',a:{servants:[body('H000005',1,1)]},b:{servants:[body('H000001',4,2)]}},
 combatMutual:{label:'Combat : destruction mutuelle',a:{servants:[body('H000005',2,2)]},b:{servants:[body('H000001',2,2)]}},
 avatar:{label:'Impact avatar puis provocation',participants:['p7Player','p8aFlute'],a:{servants:[body('H000005',8,2)]}},
 igor:{label:'Igor : deux arrivées, pulsation, son et préparation',a:{hand:['H000031']}},
 mage:{label:'Mage de guerre : combinaison froide / Embrasement',a:{hand:['H000007']},b:{servants:[body('H000005',20),body('H000001',20)]}},
 burn:{label:'Embrasement : compteur, renouvellement, rafraîchissement (commande d’état)',b:{servants:[body('H000005',30)]}},
 pillage:{label:'Pillage : deux places libres, quatre Larrons de support',a:{hand:['S000014'],servants:Array.from({length:4},()=>body('H000001',20,0))}},
 scout:{label:'Éclaireur : pioche physique, charte de la carte tirée',a:{hand:['H000010'],drawPile:['H000046']}},
 merchant:{label:'Naingociant : pioche Approvisionnement',a:{hand:['N000004'],drawPile:['H000001','R000001']}},
 stones:{label:'Pierres : échéance native de trois tours (quatre cartes de support)',a:{hand:['S000019'],drawPile:['H000005','H000001','H000046','H000005','H000001','H000005']},b:{drawPile:['H000001','H000005','H000001','H000005']}},
 golem:{label:'Golem : mort et places réellement libérées',a:{hand:['S000006']},b:{servants:[body('DIV000008',2,4)]}},
 ereonNormal:{label:'Éréon : pioche normale adverse, résolution publique silencieuse',b:{drawPile:['H000001','PRST000006']}},
 ereonQuest:{label:'Éréon : pioche par Quête magique',a:{hand:['S000017'],drawPile:['S000005','PRST000006']}},
 assassin:{label:'Tueur à gages : coût alternatif, Camouflage et vigilance',a:{hand:['H000046']},b:{servants:[body('H000005',8)]}},
 assassinVigilance:{label:'Tueur à gages adverse révélé par Vigilance',a:{servants:[body('H000010',8)]},b:{servants:[body('H000046',1,3)]}}
};
for(const[n,id]of [[1,'H000032'],[2,'H000033'],[3,'H000034'],[4,'H000035']])cases['gabar'+n]={label:'Gabar : étape '+n+', insertion N+1',a:{hand:[id],drawPile:['H000001','H000005','H000001']}};
for(const[key,r]of Object.entries(cases)){const a=side(r.a),b=side(r.b);if(a.hand.length){a.resources=reserve;a.initialSupplyCardId='R000020';a.initialSupplyMultiplier=20;}SCENARIOS['alpha-p8b-'+key]={label:'P8B — '+r.label+' (montage)',participants:r.participants||['p7Player','raith'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:a,player2:b}};}
const select=document.getElementById('scenarioSelect');for(const id of Object.keys(SCENARIOS).filter(k=>k.startsWith('alpha-p8b-')))if(select&&!select.querySelector('option[value="'+id+'"]'))select.add(new Option(SCENARIOS[id].label,id));
if(new URLSearchParams(location.search).get('scenario')?.startsWith('alpha-p8b-')){
 const panel=document.createElement('details');panel.id='p8b-recipe';panel.style.cssText='position:fixed;left:16px;top:68px;z-index:9000;max-width:330px;padding:8px;background:#100b19;color:#ead9ab;border:1px solid #c8a84b;font:12px Georgia';panel.innerHTML='<summary>Recette P8B — montage en mémoire</summary><p>Cartes et statistiques imposées. Collecteur ×20 pour payer ; aucune dotation durable. Les commandes de pioche et d’état ci-dessous appellent les fonctions natives.</p>';
 const button=(id,label,fn)=>{const b=document.createElement('button');b.id=id;b.textContent=label;b.onclick=fn;panel.append(b);};
 if(location.search.includes('burn')){button('p8b-burn','Appliquer Embrasement',()=>applyEmbrasement(livingServantCardsForPlayer(player2)[0],{sourcePlayer:player1,sourceCardId:'H000031'}));button('p8b-renew','Renouveler Embrasement',()=>applyEmbrasement(livingServantCardsForPlayer(player2)[0],{sourcePlayer:player1,sourceCardId:'H000031',refreshDuration:true}));button('p8b-render-burn','Rafraîchir seulement l’affichage',()=>projectBurnState(livingServantCardsForPlayer(player2)[0]));}
 if(location.search.includes('golem'))button('p8b-kill-golem','Détruire le Golem (dégâts natifs)',()=>applyDamage(livingServantCardsForPlayer(player2).find(fc=>fc.dataset.id==='DIV000008'),99));
 button('p8b-native-draw','Piocher pour le joueur actif (commande contrôlée)',()=>drawCardFromRuntimeDeck(currentPlayer,{sourceCardId:'p8b-controlled-draw'}));
 const pre=document.createElement('pre');pre.style.cssText='max-height:160px;overflow:auto;white-space:pre-wrap;font:10px monospace';const refresh=()=>pre.textContent=AlphaP8B.events.slice(-12).map(e=>JSON.stringify(e)).join('\n');addEventListener('eloron:p8b-presentation',refresh);addEventListener('pagehide',()=>removeEventListener('eloron:p8b-presentation',refresh),{once:true});panel.append(pre);document.body.append(panel);
}
window.PartScenarioRegistrationResolve?.(true);