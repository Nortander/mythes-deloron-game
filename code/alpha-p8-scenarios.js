import './alpha-p7c-scenarios.js';
// Technical scenarios: memory only; each supply support is declared in the review guide.
const reserve={classical:{aria:20,lenya:20,selene:20,fer:20,bois:20,pierre:20,nourriture:20},souls:20};
const side=(extra={})=>({hand:[],drawPile:[],graveyard:[],servants:[],resources:{},avatarHp:40,initialSupplyCardId:null,...extra});
const recipes={
 voices:{label:'Répliques partagées : Archère sylvestre → Approvisionnement → Chasseresse des neiges',a:{hand:['EDB000008','R000001','EDG000013']}},
 rune:{label:'Rune : Igor et deux créations ; retour puis tour suivant',a:{hand:['H000031']}},
 circle:{label:'Mage du Cercle : une invocation et deux Gorgones',a:{hand:['AVS000004']}},
 special:{label:'Volée de gobelins : trois apparitions successives',a:{hand:['S000047']}},
 healing:{label:'Soin multicible à pleine vie',a:{hand:['S000003'],servants:[{id:'H000005',prepared:true},{id:'H000019',prepared:true}]}},
 shan:{label:'Shan : nettoyage et soins périodiques',a:{hand:['S000070'],servants:[{id:'H000005',pdv:2,pdvMax:5,prepared:true}]}},
 spells:{label:'Choc mental : sort propre et Insensible ignoré',a:{hand:['S000063']},b:{servants:[{id:'N000003',prepared:true}]}},
 door:{label:'Porte / Clef : paquet témoin et tirage natif',a:{hand:['S000007','S000007']},b:{hand:['S000007'],drawPile:['H000005','R000001','H000019'],resources:reserve,initialSupplyCardId:'R000020',initialSupplyMultiplier:20}},
 key:{label:'Clef sans Porte : reste en main, silence',a:{drawPile:['S000008']}},
 combat:{label:'Duel principal et voisin Hallebardier',a:{servants:[{id:'H000019',prepared:true}]},b:{servants:[{id:'H000005',atk:0,pdv:2,pdvMax:2,prepared:true},{id:'H000005',atk:0,pdv:5,pdvMax:5,prepared:true}]}},
 avatar:{label:'Attaque Avatar : petit coup et provocation Raith',a:{servants:[{id:'H000001',prepared:true}]}},
 favor:{label:'Faveur publique à la pioche adverse',b:{drawPile:['PRST000001']}},
 states:{label:'États : source et deux cibles pour recette contrôlée',a:{servants:[{id:'H000007',prepared:true}]},b:{servants:[{id:'H000005',pdv:12,pdvMax:12,prepared:true},{id:'H000019',pdv:12,pdvMax:12,prepared:true}]}},
};
for(const[key,r]of Object.entries(recipes))SCENARIOS['alpha-p8-'+key]={label:'P8 — '+r.label,participants:['p7Player','raith'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:side({resources:reserve,initialSupplyCardId:'R000020',initialSupplyMultiplier:20,...r.a}),player2:side(r.b)}};

for(const[key,atk,hp,enemyAtk,enemyHp]of [['survive',1,10,1,10],['win',5,10,1,2],['lose',1,2,5,10],['both',5,2,5,2]])SCENARIOS['alpha-p8-duel-'+key]={label:'P8 — duel '+key+' : statistiques imposées pour recette sonore',participants:['p7Player','raith'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:side({servants:[{id:'H000001',atk,pdv:hp,pdvMax:hp,prepared:true}]}),player2:side({servants:[{id:'H000005',atk:enemyAtk,pdv:enemyHp,pdvMax:enemyHp,prepared:true}]})}};

SCENARIOS['alpha-p8-vengeance']={label:'P8 — Vengeance : Mini-furie détruite, attaquant tué ensuite (montage)',participants:['p7Player','raith'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:side({servants:[{id:'H000001',atk:5,pdv:1,pdvMax:1,prepared:true}]}),player2:side({servants:[{id:'GOB000006',atk:0,pdv:1,pdvMax:1,prepared:true}]})}};
SCENARIOS['alpha-p8-resurrection']={label:'P8 — Retour des revenants : origine cimetière (montage)',participants:['p7Player','raith'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:side({resources:reserve,initialSupplyCardId:'R000020',initialSupplyMultiplier:20,hand:['S000052'],graveyard:['MV000001']}),player2:side()}};

SCENARIOS['alpha-p8-end-summons']={label:'P8 — fin de tour : deux Nécromanciens et un Mage de glace (montage)',participants:['p7Player','raith'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:side({servants:[{id:'EN000003',prepared:true},{id:'EN000003',prepared:true},{id:'EDG000005',prepared:true}]}),player2:side()}};

SCENARIOS['alpha-p8-avatar-reduced']={label:'P8 — Avatar : réduction Protectroll, Démolisseur ignore Rempart (montage)',participants:['p7Player','raith'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:side({servants:[{id:'N000006',atk:1,pdv:50,pdvMax:50,prepared:true}]}),player2:side({servants:[{id:'TRL000010',prepared:true}]})}};
SCENARIOS['alpha-p8-avatar-quota']={label:'P8 — Avatar : deux attaquants, une fenêtre de provocation (montage)',participants:['p7Player','raith'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:side({servants:[{id:'H000001',atk:1,pdv:50,pdvMax:50,prepared:true},{id:'H000001',atk:1,pdv:50,pdvMax:50,prepared:true}]}),player2:side()}};
const select=document.getElementById('scenarioSelect');for(const id of Object.keys(SCENARIOS).filter(k=>k.startsWith('alpha-p8-')))if(select&&!select.querySelector('option[value="'+id+'"]'))select.add(new Option(SCENARIOS[id].label,id));
if(new URLSearchParams(location.search).get('scenario')?.startsWith('alpha-p8-')&&new URLSearchParams(location.search).get('mode')!=='solo'){const note=document.createElement('a');note.href='./alpha-p8-review.html';note.style.cssText='position:fixed;left:20px;bottom:55px;z-index:9000;padding:7px;background:#100b19;color:#ead9ab;border:1px solid #c8a84b;font:12px Georgia';note.textContent='Recette P8 — montage en mémoire, supports selon l’index, sans profil modifié — Index';document.body.append(note);}

// P8A completes the shared registration barrier after adding its cases.

if(new URLSearchParams(location.search).get('scenario')?.startsWith('alpha-p8-')&&new URLSearchParams(location.search).get('mode')!=='solo'){
 const panel=document.createElement('details');panel.style.cssText='position:fixed;left:16px;top:68px;z-index:9000;max-width:330px;padding:8px;background:#100b19;color:#ead9ab;border:1px solid #c8a84b;font:12px Georgia';const summary=document.createElement('summary');summary.textContent='Commandes de recette P8 — montages annoncés';panel.append(summary);const note=document.createElement('p');note.textContent='Ces commandes imposent des faits de recette en mémoire. Les résultats imposés ne sont pas une fin obtenue naturellement. Aucun profil modifié.';panel.append(note);
 const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.style.cssText='display:block;margin:6px;padding:5px';b.onclick=()=>Promise.resolve(fn()).catch(error=>showErr('Erreur du montage de recette : '+String(error)));panel.append(b);};
 if(new URLSearchParams(location.search).get('scenario')==='alpha-p8-states')for(const [kind,label]of [['combined','Même résolution : Gel + Embrasement'],['separate','Deux résolutions : Gel puis Embrasement'],['cold','Gel multicible / renouvellement'],['hypnosis','Hypnose multicible']])button(label,()=>AlphaP8Game.review.states(kind));
 if(new URLSearchParams(location.search).get('scenario')?.includes('door')||new URLSearchParams(location.search).get('scenario')==='alpha-p8-key')for(const key of ['player1','player2'])button('Pioche imposée de recette : '+key,async()=>{drawCardFromRuntimeDeck(playerState(key),{sourceCardId:'P8-review-imposed-draw'});await doorKeyVisualQueue;});
 if(new URLSearchParams(location.search).get('scenario')==='alpha-p8-rune')button('Détruire Igor (montage pour retour de rune)',()=>{const fc=livingServantCardsForPlayer(player1).find(n=>n.dataset.id==='H000031');if(fc)return applyDamage(fc,999);});
 for(const [kind,label]of [['victory','Victoire imposée de recette'],['defeat','Défaite imposée de recette'],['draw','Match nul imposé de recette']])button(label,()=>AlphaP8Game.review.finishForReview(kind));const log=document.createElement('details'),logTitle=document.createElement('summary'),pre=document.createElement('pre');logTitle.textContent='Suivi des émissions audio';pre.style.cssText='max-height:180px;overflow:auto;white-space:pre-wrap;font:10px monospace';log.append(logTitle,pre);const refresh=()=>{pre.textContent=EloronSounds.trace.slice(-35).map(e=>JSON.stringify(e)).join('\n');};addEventListener('eloron:sound-trace',refresh);addEventListener('pagehide',()=>removeEventListener('eloron:sound-trace',refresh),{once:true});refresh();panel.append(log);document.body.append(panel);
}
