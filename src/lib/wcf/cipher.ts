export interface Ciphertext {
  iv: number[];
  body: number[];
}
let keyPromise: Promise<CryptoKey> | undefined;
async function key() {
  keyPromise ??= new Promise<CryptoKey>((resolve, reject) => {
    const request = indexedDB.open("wcf-device-key", 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("keys");
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const read = db.transaction("keys").objectStore("keys").get("device");
      read.onerror = () => reject(read.error);
      read.onsuccess = async () => {
        if (read.result) {
          resolve(read.result as CryptoKey);
          db.close();
          return;
        }
        try {
          const generated = await crypto.subtle.generateKey(
            { name: "AES-GCM", length: 256 },
            false,
            ["encrypt", "decrypt"],
          );
          const transaction = db.transaction("keys", "readwrite");
          transaction.objectStore("keys").put(generated, "device");
          transaction.oncomplete = () => {
            resolve(generated);
            db.close();
          };
          transaction.onerror = () => reject(transaction.error);
        } catch (e) {
          reject(e);
        }
      };
    };
  });
  return keyPromise;
}
export async function encrypt(value: unknown): Promise<Ciphertext> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const body = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await key(),
    new TextEncoder().encode(JSON.stringify(value)),
  );
  return { iv: [...iv], body: [...new Uint8Array(body)] };
}
export async function decrypt<T>(value: Ciphertext): Promise<T> {
  const bytes = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(value.iv) },
    await key(),
    new Uint8Array(value.body),
  );
  return JSON.parse(new TextDecoder().decode(bytes)) as T;
}
