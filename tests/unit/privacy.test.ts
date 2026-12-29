import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getDeviceKey, clearCachedKey, deleteDeviceKey, encryptBlob, decryptBlob } from '../../src/core/crypto';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
    clear: () => { data.clear(); },
    key: (index: number) => Array.from(data.keys())[index] ?? null,
    get length() { return data.size; },
  };
}

describe('Device key lifecycle', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
    clearCachedKey();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps persisted key across sign-out cache clear so encrypted blobs remain readable', async () => {
    await getDeviceKey();
    expect(localStorage.getItem('cb_dk')).toBeTruthy();
    const plain = new TextEncoder().encode('health record').buffer as ArrayBuffer;
    const { iv, ciphertext } = await encryptBlob(plain);

    clearCachedKey();
    expect(localStorage.getItem('cb_dk')).toBeTruthy();

    // A new key instance is loaded from persisted storage.
    const decrypted = await decryptBlob(iv, ciphertext);
    expect(new TextDecoder().decode(decrypted)).toBe('health record');
  });

  it('removes persisted key only when explicitly deleting device data', async () => {
    await getDeviceKey();
    expect(localStorage.getItem('cb_dk')).toBeTruthy();
    deleteDeviceKey();
    expect(localStorage.getItem('cb_dk')).toBeNull();
  });
});
