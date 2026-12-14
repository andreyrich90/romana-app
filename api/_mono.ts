/// <reference types="node" />
// monobank acquiring: the API base and the webhook signature check (ECDSA over the raw body,
// with the merchant's public key from /api/merchant/pubkey).
import crypto from 'node:crypto';

export const MONO_API = 'https://api.monobank.ua';

/** ISO 4217 codes the checkout may charge in. */
export const CCY = { EUR: 978, USD: 840, UAH: 980 } as const;

let cachedKey: string | null = null;

async function publicKey(token: string, fresh = false): Promise<string | null> {
  if (cachedKey && !fresh) return cachedKey;
  const res = await fetch(`${MONO_API}/api/merchant/pubkey`, { headers: { 'X-Token': token } });
  if (!res.ok) return null;
  const { key } = (await res.json()) as { key?: string };
  cachedKey = key ?? null;
  return cachedKey;
}

/** `key` is the base64 of a PEM public key, `sign` the base64 x-sign header. */
export function verifyWith(key: string, raw: string, sign: string): boolean {
  try {
    const v = crypto.createVerify('SHA256');
    v.update(raw);
    v.end();
    return v.verify(Buffer.from(key, 'base64'), Buffer.from(sign, 'base64'));
  } catch {
    return false;
  }
}

/** Checks a webhook body; a key that no longer verifies is fetched again once (monobank may rotate it). */
export async function verifyMonoSign(raw: string, sign: string | null, token: string): Promise<boolean> {
  if (!sign) return false;
  const key = await publicKey(token);
  if (key && verifyWith(key, raw, sign)) return true;
  const fresh = await publicKey(token, true);
  return !!fresh && fresh !== key && verifyWith(fresh, raw, sign);
}
