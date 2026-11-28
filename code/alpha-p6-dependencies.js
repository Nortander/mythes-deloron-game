// Existing Collection cards missing from the match, required by DECK_ROHEN_NOV1.
(() => {
 const rows=[['DIV000014','Petit-ogre',2,4,2,1,6,'Les ogres ne sont déjà pas très malins de manière générale, alors imaginez leurs adolescents !'],['DIV000015','Ogre',4,6,4,3,4,'Ce que cet ogre manque en neurones, il le compense largement en muscles. Outch !']];
 for(const[id,name,atk,pdv,cost,food,maxOwned,lore]of rows){if(CARDS_DATA[id]||getCanonicalCostDefinition(id))throw Error('P6 dependency would overwrite an implemented card: '+id);CARDS_DATA[id]={id,name,type:'Serviteur',fac:'div',atk,pdv,cost,res_ico:'IC00000NRT',res_val:String(food),fico:'FCT00000RDM.png',kws:[],cap:lore,detail:'',lore,assetFolder:'autres',maxOwned};EXTRA_CARD_COST_DEFINITIONS[id]=id==='DIV000014'?createCostDefinition(cost,['nourriture'],[],[]):createCostDefinition(cost,COST_RESOURCE_ORDER,[{kind:'minimum',resource:'nourriture',amount:food}],[]);}
})();
