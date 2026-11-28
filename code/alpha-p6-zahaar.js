(() => {
 'use strict';
 const rt=AlphaP6Runtime;
 function enabled(player,target){const p=playerState(player);return!!p&&p.characterId==='zahaar'&&!p.batch08AvatarPassivesDisabled&&!isBatch08AvatarPassiveDisabled(p)&&(!target||target.dataset.player!==p.key);}
 const cold=batch05ColdDuration;batch05ColdDuration=function(player,turns,target=null){return cold(player,turns)+(enabled(player,target)?1:0);};
 const hypnosis=applyBatch04Hypnosis;applyBatch04Hypnosis=function(target,context={}){const source=context.sourcePlayer,extend=Number(context.turns)>0&&enabled(source,target);const result=hypnosis(target,extend?{...context,turns:Number(context.turns)+1}:context);if(extend&&result.success)rt.events.push({type:'zahaar-duration',kind:'hypnosis',duration:Number(target.dataset.hypno)});return result;};
 const burn=applyEmbrasement;applyEmbrasement=async function(target,context={}){const result=await burn(target,context);if(enabled(context.sourcePlayer,target)&&(result.durationCreated||result.durationRefreshed)&&target?.isConnected&&!target.dataset.dead){target.dataset.burning=String(Number(target.dataset.burning)+1);projectBurnState(target);rt.events.push({type:'zahaar-duration',kind:'burn',duration:Number(target.dataset.burning)});}return result;};
 // Deliberately no duration for Pestilence or until-damage Hypnose.
 rt.zahaar={enabled};
 CHARACTER_DEFS.p6Zahaar={...CHARACTER_DEFS.p6Player,characterId:'zahaar',name:'Zahaar le Serpent',portrait:'AVP000012.png',tip:'Les états négatifs infligés aux serviteurs adverses durent un tour de plus. Seules les durées finies existantes sont prolongées.',deck:['S000023','S000028','S000068','H000034'],startOui:[],startMaybe:[]};
 SCENARIOS['alpha-p6-zahaar']={label:'P6 — Zahaar : durées finies',participants:['p6Zahaar','p6Enemy'],fixedFirstParticipant:0,showTestResourcePanel:true,testSetup:{player1:{hand:['S000068','S000028'],drawPile:['H000018'],resources:{classical:{aria:30,lenya:30,selene:30,nourriture:30,bois:30,fer:30,pierre:30},souls:0},initialSupplyCardId:'R000020',initialSupplyMultiplier:15,servants:[{id:'H000034',prepared:true}],avatarHp:30},player2:{hand:[],drawPile:[],resources:{},servants:[{id:'H000001',pdv:30,pdvMax:30,prepared:true},{id:'H000018',pdv:30,pdvMax:30,prepared:true},{id:'H000006',pdv:30,pdvMax:30,prepared:true}],avatarHp:30}}};
})();
