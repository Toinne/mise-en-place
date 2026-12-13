/**
 * Money helpers. All amounts are integer euro cents.
 * This is the only file in billing that should round.
 */
export function roundCents(value: number): number {
  return Math.round(value);
}

export function sumCents(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
