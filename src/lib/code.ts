const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic, human-readable sign-up code, e.g. "CH-7K2Q-48MX". */
export function signupCode(casinoId: string): string {
  let h = hash(`clubhop:${casinoId}`);
  let out = "";
  for (let i = 0; i < 8; i++) {
    out += ALPHABET[h % ALPHABET.length];
    h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0;
  }
  return `CH-${out.slice(0, 4)}-${out.slice(4)}`;
}

/** Pseudo-random bits for the QR placeholder pattern. */
export function seededBits(seed: string, count: number): boolean[] {
  let h = hash(seed);
  const bits: boolean[] = [];
  for (let i = 0; i < count; i++) {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    h >>>= 0;
    bits.push((h & 1) === 1);
  }
  return bits;
}
