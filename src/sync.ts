import { storage } from "./storage";

// Cross-device sync for the progress link (src/progress.ts): the same short encoded string a
// "Share progress" link carries, saved under a random code in a Cloudflare KV-backed worker so it
// can be pulled on another device instead of copy-pasting a link by hand.
const WORKER_URL = "https://gta6-leonida-sync.gta6-leonida-sync.workers.dev/";

/** This device's sync code: generated once, kept in storage. Share it to link other devices. */
export function syncCode(): string {
  let code = storage.get<string | undefined>("syncCode", undefined);
  if (!code) {
    code = crypto.randomUUID();
    storage.set("syncCode", code);
  }
  return code;
}

export function setSyncCode(code: string) {
  storage.set("syncCode", code);
}

/** Saves the current device's progress string under its sync code. */
export async function pushProgress(progress: string): Promise<boolean> {
  try {
    const r = await fetch(WORKER_URL + syncCode(), { method: "PUT", body: progress });
    return r.ok;
  } catch {
    return false;
  }
}

/** The progress string last saved under this device's sync code, if any. */
export async function pullProgress(): Promise<string | undefined> {
  try {
    const r = await fetch(WORKER_URL + syncCode());
    return r.ok ? await r.text() : undefined;
  } catch {
    return undefined;
  }
}
