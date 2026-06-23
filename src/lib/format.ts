export function formatMoney(cents: number): string {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  })
}

/** Convert a dollar amount (from a form field) to integer cents for storage. */
export function dollarsToCents(dollars: number): number {
  if (!Number.isFinite(dollars)) return 0
  return Math.round(dollars * 100)
}

/** Convert stored integer cents back to a dollar number for editing. */
export function centsToDollars(cents: number): number {
  return cents / 100
}
