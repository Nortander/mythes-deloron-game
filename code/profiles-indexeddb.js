import {migrateStatistics,statisticsNeedsMigration} from './statistics-model.js';
import {evaluateAchievements} from './statistics-achievements.js';
import {loadStatisticsReference} from './statistics-reference.js';
import {migrateCollectionProgress} from './collection-progress.js';
import {emptyState, validateState, ProfileError} from './profiles-core.js';

export const PROFILE_DATABASE = 'mythes-eloron-profiles';
export const PROFILE_DATABASE_VERSION = 1;

// The service only needs load/update/subscribe/close; a future native adapter can replace this one.
export async function openProfileStorage() {
  const {catalogue,definitions}=await loadStatisticsReference();
  if (!globalThis.indexedDB) throw new ProfileError('STORAGE_UNAVAILABLE');
  const db = await new Promise((resolve,reject) => {
    const request = indexedDB.open(PROFILE_DATABASE, PROFILE_DATABASE_VERSION);
    let blocked = false;
    request.onblocked = () => { blocked = true; reject(new ProfileError('STORAGE_BLOCKED')); };
    request.onupgradeneeded = event => {
      if (blocked || event.oldVersion !== 0) { request.transaction.abort(); return; }
      const store = request.result.createObjectStore('snapshots');
      store.put(emptyState(), 'current');
    };
    request.onsuccess = () => { if (blocked) request.result.close(); else resolve(request.result); };
    request.onerror = () => reject(new ProfileError(request.error?.name === 'VersionError' ? 'FUTURE_SCHEMA' : 'STORAGE_UNAVAILABLE'));
  });
  const listeners = new Set();
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(PROFILE_DATABASE) : null;
  const notify = () => { for (const listener of listeners) listener(); };
  if (channel) channel.onmessage = notify;
  db.onversionchange = () => { db.close(); notify(); };
  const storage = {
    load() {
      return new Promise((resolve,reject) => {
        try {
          const tx = db.transaction('snapshots','readonly');
          const request = tx.objectStore('snapshots').get('current');
          request.onsuccess = () => {
            try { resolve(validateState(request.result)); }
            catch(error) { reject(error); }
          };
          request.onerror = () => reject(new ProfileError('STORAGE_UNAVAILABLE'));
          tx.onabort = () => reject(new ProfileError('STORAGE_UNAVAILABLE'));
        } catch { reject(new ProfileError('STORAGE_UNAVAILABLE')); }
      });
    },
    update(change, expectedRevision) {
      return new Promise((resolve,reject) => {
        let failure, next;
        try {
          const tx = db.transaction('snapshots','readwrite');
          const store = tx.objectStore('snapshots');
          const request = store.get('current');
          request.onsuccess = () => {
            try {
              const current = validateState(request.result);
              if (expectedRevision !== undefined && current.revision !== expectedRevision) throw new ProfileError('STALE_STATE');
              next = change(structuredClone(current));
              for(const p of next.profiles)evaluateAchievements(p,catalogue,definitions);
              next.revision = current.revision + 1;
              validateState(next);
              store.put(current, 'previous');
              store.put(next, 'current');
            } catch(error) { failure = error; tx.abort(); }
          };
          tx.oncomplete = () => {
            // A closed notification channel must never disguise a committed write as a failure.
            try { channel?.postMessage({revision:next.revision}); } catch { /* The next focus/load rereads storage. */ }
            resolve(next);
          };
          tx.onabort = () => reject(failure || new ProfileError('WRITE_FAILED'));
          tx.onerror = () => { failure ||= new ProfileError('WRITE_FAILED'); };
        } catch { reject(new ProfileError('WRITE_FAILED')); }
      });
    },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    close() { channel?.close(); db.close(); listeners.clear(); }
  };
  let initial=await storage.load();
  while(initial.profiles.some(p=>!p.collectionProgress||statisticsNeedsMigration(p))){try{await storage.update(state=>migrateStatistics(migrateCollectionProgress(state)),initial.revision);}catch(error){if(error.code!=='STALE_STATE')throw error;}initial=await storage.load();}
  return storage;
}
