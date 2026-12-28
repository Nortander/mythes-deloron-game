import {newStatistics,validateStatistics} from './statistics-model.js';
import {validateCollectionProgress,newCollectionProgress} from './collection-progress.js';
import {validateCampaignStorage} from './campaign-model.js';
import {DEFAULT_SETTINGS, validStoredSettings} from './settings-model.js';
import {validateDeckStorageShape} from './decks-model.js';
// Product rules, independent of the browser storage implementation.
export const PROFILE_SCHEMA_VERSION = 1;
export const DEFAULT_MUSIC_VOLUME = DEFAULT_SETTINGS.musicVolume;

export class ProfileError extends Error {
  constructor(code) { super(code); this.name = 'ProfileError'; this.code = code; }
}
const fail = code => { throw new ProfileError(code); };
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const uniqueStrings = (values, pattern) => Array.isArray(values) && new Set(values).size === values.length && values.every(v=>typeof v==='string' && pattern.test(v));
const segmenter = new Intl.Segmenter('fr', {granularity:'grapheme'});
export const graphemeCount = text => [...segmenter.segment(text)].length;

export function validatePseudo(pseudo, profiles = []) {
  if (typeof pseudo !== 'string' || !pseudo.length) fail('EMPTY_PSEUDO');
  if (!pseudo.trim()) fail('SPACE_PSEUDO');
  if (graphemeCount(pseudo) > 50) fail('LONG_PSEUDO');
  if (profiles.some(p=>p.pseudo === pseudo)) fail('DUPLICATE_PSEUDO');
}
export function validateSettings(settings) {
  if (!validStoredSettings(settings)) fail('INVALID_DATA');
}
export function validateState(state) {
  if (!record(state)) fail('INVALID_DATA');
  if (Number.isInteger(state.schemaVersion) && state.schemaVersion > PROFILE_SCHEMA_VERSION) fail('FUTURE_SCHEMA');
  if (state.schemaVersion !== PROFILE_SCHEMA_VERSION || state.schemaId !== 'mythes-eloron-profiles' || !Number.isSafeInteger(state.revision) || state.revision < 0 || !Array.isArray(state.profiles)) fail('INVALID_DATA');
  if (state.activeProfileId !== null && typeof state.activeProfileId !== 'string') fail('INVALID_DATA');
  const ids = new Set(), names = new Set();
  for (const profile of state.profiles) {
    if (!record(profile) || typeof profile.profileId !== 'string' || !profile.profileId || ids.has(profile.profileId) || names.has(profile.pseudo)) fail('INVALID_DATA');
    validatePseudo(profile.pseudo); validateSettings(profile.settings);
    validateDeckStorageShape(profile);
    validateCampaignStorage(profile.campaignProgress);
    validateCollectionProgress(profile.collectionProgress);
    validateStatistics(profile.statistics);
    if (Object.hasOwn(profile,'lastNonCampaignAvatarId') && typeof profile.lastNonCampaignAvatarId !== 'string') fail('INVALID_DATA');
    if (Object.hasOwn(profile,'lastNonCampaignDeckId') && typeof profile.lastNonCampaignDeckId !== 'string') fail('INVALID_DATA');
    if (!record(profile.cards) || !Object.entries(profile.cards).every(([id,n])=>/^[A-Z]{1,5}\d{6}$/.test(id) && Number.isSafeInteger(n) && n >= 0)) fail('INVALID_DATA');
    if (!uniqueStrings(profile.avatars,/^AV\d{6}$/) || !uniqueStrings(profile.backs,/^DDC\d{6}$/)) fail('INVALID_DATA');
    if (!record(profile.initialGrant) || profile.initialGrant.version !== 1 || !/^[a-f0-9]{64}$/.test(profile.initialGrant.sourceSha256 || '')) fail('INVALID_DATA');
    ids.add(profile.profileId); names.add(profile.pseudo);
  }
  // An absent active reference asks for explicit selection, never picks the first profile.
  return state;
}
export const emptyState = () => ({schemaId:'mythes-eloron-profiles', schemaVersion:PROFILE_SCHEMA_VERSION, revision:0, activeProfileId:null, profiles:[]});
export const activeProfile = state => state.profiles.find(p=>p.profileId === state.activeProfileId) || null;

export function validateInitialCollection(initial) {
  if (!record(initial) || initial.version !== 1 || !record(initial.cards) || Object.keys(initial.cards).length !== 63 || Object.values(initial.cards).reduce((a,b)=>a+b,0) !== 100) fail('INVALID_INITIAL_COLLECTION');
  if (!Object.entries(initial.cards).every(([id,n])=>/^[A-Z]{1,5}\d{6}$/.test(id) && !id.startsWith('AV') && Number.isSafeInteger(n) && n > 0)) fail('INVALID_INITIAL_COLLECTION');
  if (JSON.stringify(initial.avatars)!=='["AV000001","AV000002"]' || JSON.stringify(initial.backs)!=='["DDC000001"]' || !/^[a-f0-9]{64}$/.test(initial.source?.sha256 || '')) fail('INVALID_INITIAL_COLLECTION');
  return initial;
}

function appendProfile(state, pseudo, initial) {
  validatePseudo(pseudo, state.profiles);
  const profile = {
    profileId:crypto.randomUUID(), statistics:newStatistics({complete:true}), pseudo, collectionProgress:newCollectionProgress({complete:true}), settings:{musicVolume:DEFAULT_MUSIC_VOLUME},
    cards:structuredClone(initial.cards), avatars:[...initial.avatars], backs:[...initial.backs],
    initialGrant:{version:initial.version, sourceSha256:initial.source.sha256}
  };
  state.profiles.push(profile);
  return profile;
}

export function createProfilesService(storage, initial) {
  validateInitialCollection(initial);
  return {
    load: () => storage.load(),
    subscribe: listener => storage.subscribe(listener),
    close: () => storage.close(),
    createFirstProfile(pseudo, {avatarId='AV000001'}={}) {
      return storage.update(state => {
        // Recheck in the transaction, even if two welcome pages loaded an empty registry.
        if (state.profiles.length !== 0) fail('FIRST_PROFILE_EXISTS');
        if(!['AV000001','AV000002'].includes(avatarId))fail('INVALID_MATCH_REFERENCE');
        const created=appendProfile(state,pseudo,initial);created.welcomeAvatarId=avatarId;
        state.activeProfileId = created.profileId;
        return state;
      });
    },
    createProfile(pseudo, revision) {
      return storage.update(state => {
        appendProfile(state,pseudo,initial);
        return state;
      }, revision);
    },
    selectProfile(profileId, revision, settings) {
      return storage.update(state => {
        if (!state.profiles.some(p=>p.profileId === profileId)) fail('MISSING_PROFILE');
        if (settings !== undefined) {
          validateSettings(settings);
          const old = activeProfile(state);
          if (!old) fail('MISSING_PROFILE');
          old.settings = {...old.settings, ...settings};
        }
        state.activeProfileId = profileId;
        return state;
      }, revision);
    },
    deleteProfile(profileId, revision) {
      return storage.update(state => {
        if (!activeProfile(state) || profileId === state.activeProfileId || state.profiles.length <= 1) fail('PROTECTED_PROFILE');
        if (!state.profiles.some(p=>p.profileId===profileId)) fail('MISSING_PROFILE');
        state.profiles=state.profiles.filter(p=>p.profileId!==profileId);
        return state;
      }, revision);
    },
    saveSettings(profileId, settings, revision) {
      return storage.update(state => {
        validateSettings(settings);
        const current = activeProfile(state);
        if (!current || current.profileId !== profileId) fail('STALE_STATE');
        current.settings = {...current.settings, ...settings};
        return state;
      }, revision);
    },
    // Future product launch calls this only AFTER a successful start with its validated deck.
    // Selection/editing/cancelled launches, campaigns and technical scenarios never record it.
    recordStartedNonCampaignMatch({profileId,deckId,avatarId,mode,started}, revision) {
      if (started !== true || !['solo','multiplayer'].includes(mode)) return storage.load();
      if (typeof deckId !== 'string' || !deckId.trim() || typeof avatarId !== 'string' || !/^AV\d{6}$/.test(avatarId)) fail('INVALID_MATCH_REFERENCE');
      return storage.update(state => {
        const profile=activeProfile(state);
        if (!profile || profile.profileId !== profileId) fail('STALE_STATE');
        if (!profile.avatars.includes(avatarId)) fail('INVALID_MATCH_REFERENCE');
        profile.lastNonCampaignAvatarId=avatarId;
        if(profile.decks?.some(deck=>deck.deckId===deckId&&deck.avatarId===avatarId))profile.lastNonCampaignDeckId=deckId;
        return state;
      }, revision);
    }
  };
}
