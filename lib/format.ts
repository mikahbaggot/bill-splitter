const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

// Format a whole number of cents as dollars, e.g. 1234 → "$12.34".
export function formatCents(cents: number): string {
  return money.format(cents / 100);
}
