/**
 * Names of the recorded clips. Shared by the app and scripts/voice.ts, so both
 * arrive at the same file name for the same text.
 */
export type VoiceId = 'f' | 'm';

/** The text as it is recorded: no ellipses, single spaces. */
export function clipText(text: string): string {
  return text.replace(/…/g, '').replace(/\s+/g, ' ').trim();
}

/** cyrb53: a small, stable 53-bit string hash. */
function hash(str: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

export function clipName(voice: VoiceId, text: string): string {
  return `${voice}${hash(clipText(text))}`;
}
