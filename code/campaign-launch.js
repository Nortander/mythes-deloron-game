import {createSoloSession} from './solo-session.js';
import {validateDeck} from './decks-model.js';
import {settingsView,validStoredSettings} from './settings-model.js';
export const CAMPAIGN_SESSION_KEY='eloron.campaign-session.v1';
export function validateCampaignConfiguration(config,catalogue){
 if(!config||!config.rules||!['difficulty','turnSeconds','turnLimit','favors'].every(k=>Object.hasOwn(config.rules,k))||config.conditions!==undefined||config.scenario!==undefined||config.kind!=='fixed-decks-v1'||typeof config.revision!=='string'||!config.revision||!validStoredSettings({musicVolume:35,...config.rules}))return false;
 const rules=settingsView(config.rules);
 for(const side of ['human','computer']){const d=config[side];if(!d||!d.cards||!d.avatarId||!d.backId||typeof d.deckId!=='string')return false;const owner={profileId:'configuration-validation',cards:d.cards,avatars:[d.avatarId],backs:[d.backId],settings:rules},deck={...d,profileId:owner.profileId};if(!validateDeck(deck,owner,catalogue.cards,catalogue.backs).valid)return false;}
 return true;
}
export function configuredCampaignSession({launch,profile,catalogue,seed}){
 const config=launch.configuration;if(launch.mode!=='campaign'||launch.status!=='prepared'||launch.profileId!==profile.profileId||!validateCampaignConfiguration(config,catalogue))throw Error('INVALID_CAMPAIGN_CONFIGURATION');
 const rules=settingsView(config.rules),human={...config.human,profileId:profile.profileId,creationNumber:1,name:config.human.name||'Deck du chapitre'},computer=config.computer;
 // A supplied fixed deck is a scenario definition, never a new collection grant.
 const definedProfile={profileId:profile.profileId,pseudo:profile.pseudo,settings:rules,cards:human.cards,avatars:[human.avatarId],backs:[human.backId],deckSchemaVersion:1,decks:[human]},composition=Object.entries(computer.cards).map(([id,quantity])=>({id,quantity,type:catalogue.cards.find(c=>c.id===id).type})),ai={deckId:computer.deckId,avatarId:computer.avatarId,difficulty:rules.difficulty,total:60,status:'usable',favors:rules.favors,composition};
 const native=createSoloSession({profile:definedProfile,catalogue,aiDecks:[ai],choice:{deckId:human.deckId,opponentId:computer.avatarId},availableDeckIds:[ai.deckId],sessionId:launch.sessionId,seed});
 return{...native,mode:'campaign',campaignContext:{campaignId:launch.campaignId,chapterId:launch.chapterId,profileId:launch.profileId,sessionId:launch.sessionId,configurationRevision:config.revision},returnUrl:'./campagnes.html',fixture:config.fixture===true};
}
export function nativeCampaignFixture(deck){const cards=Object.fromEntries(deck.composition.map(c=>[c.id,c.quantity]));return{kind:'fixed-decks-v1',revision:'isolated-P8C-1',fixture:true,rules:{difficulty:'novice',turnSeconds:0,turnLimit:0,favors:false},human:{deckId:'P8C-fixed-human',name:'RECETTE ISOLÉE — deck fixe',avatarId:deck.avatarId,backId:'DDC000001',cards},computer:{deckId:'P8C-fixed-computer',avatarId:deck.avatarId,backId:'DDC000001',cards:structuredClone(cards)}};}
