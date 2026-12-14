/**
 * Money in the partner statistics: sums kept apart per currency, plus one approximate total in
 * euros for reading at a glance (the site sells in euros now; older purchases were in dollars).
 */

export type Amount = { currency: string; value: number };

const SIGN: Record<string, string> = { EUR: '€', USD: '$' };

/** Adds amounts up per currency; euros first, then dollars, then anything else by code. */
export function sumByCurrency(items: Amount[]): Amount[] {
  const map = new Map<string, number>();
  for (const { currency, value } of items) {
    const c = (currency || '').toUpperCase();
    map.set(c, (map.get(c) ?? 0) + value);
  }
  const rank = (c: string) => (c === 'EUR' ? 0 : c === 'USD' ? 1 : 2);
  return [...map.entries()]
    .map(([currency, value]) => ({ currency, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => rank(a.currency) - rank(b.currency) || a.currency.localeCompare(b.currency));
}

export function moneyLabel({ currency, value }: Amount): string {
  const sign = SIGN[currency];
  const n = value.toFixed(2);
  return sign ? `${sign}${n}` : `${n} ${currency}`;
}

/** "€26.50 + $10.00"; "0" when there is nothing. */
export function moneyTotal(items: Amount[]): string {
  const sums = sumByCurrency(items).filter((a) => a.value !== 0);
  return sums.length ? sums.map(moneyLabel).join(' + ') : '0';
}

/** Like moneyTotal, but a zero keeps its currency: "€0.00". */
export function moneyAll(items: Amount[]): string {
  const sums = sumByCurrency(items);
  return sums.length ? sums.map(moneyLabel).join(' + ') : '0';
}

export type PlanKind = 'month' | 'quarter' | 'year' | 'lifetime';

/** Google Play's product ids and the site's web_<plan> name one of the packages (the quarter is the site's only). */
export function planOfProduct(product: string): PlanKind | null {
  if (product === 'premium_monthly' || product === 'web_month') return 'month';
  if (product === 'web_quarter') return 'quarter';
  if (product === 'premium_yearly' || product === 'web_year') return 'year';
  if (product === 'premium_lifetime' || product === 'web_lifetime') return 'lifetime';
  return null;
}

/** A fixed, rough rate for the "≈ in euros" total; payouts are worked out from the per-currency sums. */
export const USD_TO_EUR = 0.86;
const TO_EUR: Record<string, number> = { EUR: 1, USD: USD_TO_EUR };

/** Everything in euros: "€26.50", or "≈ €35.10" when another currency had to be converted. */
export function eurTotal(items: Amount[]): string {
  let sum = 0;
  let approx = false;
  for (const { currency, value } of sumByCurrency(items)) {
    if (!value) continue;
    const rate = TO_EUR[currency];
    if (rate === undefined) continue;
    if (currency !== 'EUR') approx = true;
    sum += value * rate;
  }
  return `${approx ? '≈ ' : ''}€${sum.toFixed(2)}`;
}

/** Whether these amounts hold anything but euros, so the per-currency breakdown is worth showing. */
export const mixedCurrency = (items: Amount[]) => sumByCurrency(items).some((a) => a.value !== 0 && a.currency !== 'EUR');
