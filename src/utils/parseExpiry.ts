const EXPIRY_UNIT_MS: Record<string, number> = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

export function parseExpiryToMs(expiry: string): number {
  const match = /^(\d+)([smhd])$/.exec(expiry.trim());

  if (!match) {
    throw new Error(`Invalid expiry format: ${expiry}`);
  }

  const [, amount, unit] = match as unknown as [string, string, string];

  return Number(amount) * EXPIRY_UNIT_MS[unit]!;
}
