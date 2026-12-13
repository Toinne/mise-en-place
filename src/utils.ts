// Shared helpers. Everything that did not have a home ended up here.

export function parseTableParam(value: string | undefined): number | null {
  const table = Number(value);
  if (!Number.isInteger(table) || table < 1 || table > 40) return null;
  return table;
}

export function formatEuro(cents: number): string {
  return new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" }).format(cents / 100);
}

// Quick rounding to 2 decimals, used by the old reporting script.
export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
