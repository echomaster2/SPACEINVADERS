import { supabase } from '../lib/supabaseClient';

/**
 * Generic IndexedDB wrapper for EchoMaster persistent storage.
 * Handles large binary assets (audio) and structured data (scripts, form states).
 */
const DB_NAME = 'EchoMasterVault';
const AUDIO_STORE = 'audio_assets';
const DATA_STORE = 'vault_data'; 
const DB_VERSION = 2;

export async function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: any) => {
      const db = request.result;
      if (!db.objectStoreNames.contains(AUDIO_STORE)) {
        db.createObjectStore(AUDIO_STORE);
      }
      if (!db.objectStoreNames.contains(DATA_STORE)) {
        db.createObjectStore(DATA_STORE);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * AUDIO VAULTING (Local Only due to size)
 */
export async function getCachedAudio(key: string): Promise<string | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(AUDIO_STORE, 'readonly');
      const store = transaction.objectStore(AUDIO_STORE);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    return null;
  }
}

export async function setCachedAudio(key: string, data: string): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(AUDIO_STORE, 'readwrite');
      const store = transaction.objectStore(AUDIO_STORE);
      const request = store.put(data, key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (e) {}
}

/**
 * DATA VAULTING (Synchronized with Supabase)
 */
export async function getVaultItem<T>(key: string): Promise<T | null> {
  // 1. Try local first for speed
  try {
    const db = await openDB();
    const localResult = await new Promise<T | null>((resolve, reject) => {
      const transaction = db.transaction(DATA_STORE, 'readonly');
      const store = transaction.objectStore(DATA_STORE);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
    if (localResult) return localResult;

    // 2. Fallback to Supabase if local is empty
    const { data, error } = await supabase
      .from('neural_vault')
      .select('value')
      .eq('key', key)
      .maybeSingle();
    
    if (!error && data) return data.value as T;
  } catch (e) {
    console.warn("Vault retrieval link failure:", e);
  }
  return null;
}

export async function setVaultItem<T>(key: string, value: T): Promise<void> {
  try {
    // 1. Save Local (Mandatory)
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(DATA_STORE, 'readwrite');
      const store = transaction.objectStore(DATA_STORE);
      const request = store.put(value, key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });

    // 2. Sync to Supabase (Optional/Background)
    // We stringify and parse to ensure the object is serializable and clean
    const cleanValue = JSON.parse(JSON.stringify(value));
    
    const { error } = await supabase
      .from('neural_vault')
      .upsert({ 
        key, 
        value: cleanValue, 
        updated_at: new Date().toISOString() 
      });

    if (error) {
      // Log warning but don't throw as local save succeeded
      console.warn(`Cloud sync for '${key}' deferred:`, error.message);
    }
      
  } catch (e) {
    console.error("Critical Vault failure:", e);
  }
}

export async function getAllVaultKeys(): Promise<string[]> {
    try {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(DATA_STORE, 'readonly');
        const store = transaction.objectStore(DATA_STORE);
        const request = store.getAllKeys();
        request.onsuccess = () => resolve(request.result as string[]);
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      return [];
    }
}

export async function clearVault(): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction([AUDIO_STORE, DATA_STORE], 'readwrite');
    tx.objectStore(AUDIO_STORE).clear();
    tx.objectStore(DATA_STORE).clear();
    
    // Attempt cloud clear (ignore errors)
    await supabase.from('neural_vault').delete().neq('key', 'keep_alive');
  } catch (e) {}
}