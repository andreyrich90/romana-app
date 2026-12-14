/**
 * Premium sold on the website through Buy Me a Coffee, for everyone who is not in the
 * Android app: computers, iPhones, any browser. One payment, no auto-renewal; paying again
 * before the end adds the time on top. Bought on the site, Premium opens for the account
 * everywhere, the Android app included.
 *
 * The site sells through monobank (api/mono-checkout.ts): an invoice in euros at `eur`, any
 * card, Apple Pay or Google Pay. Buy Me a Coffee came first; its links and `usd` stay so that
 * api/bmc-webhook.ts still recognises a late or refunded payment for one of its extras.
 *
 * The webhook (api/bmc-webhook.ts) recognises a plan only by the extra id in the link,
 * never by the amount: the same Buy Me a Coffee account may sell other things.
 */
export type WebPlanId = 'month' | 'quarter' | 'year' | 'lifetime' | 'course';

export type WebPlan = {
  id: WebPlanId;
  /** Buy Me a Coffee's price, in dollars (still used to recognise its payments). */
  usd: number;
  /** The price on the site, in euros: what the monobank checkout charges. */
  eur: number;
  /** Months of access; null for lifetime. */
  months: number | null;
  payUrl: string | null;
  /**
   * Earlier site prices in euros. An invoice opened at the old price and paid after a price
   * change is still that plan; the webhook accepts the lowest of these and `eur`.
   */
  wasEur?: number[];
};

// Site prices since December 2026: €5.99 / €14.99 / €24.99 / €34.99, and Premium opens the
// premium course too. Google Play keeps its own prices. Earlier buyers keep what they paid for.
// `usd` and `payUrl` are Buy Me a Coffee's (the quarter was never sold there).
export const WEB_PLANS: WebPlan[] = [
  { id: 'year', usd: 19.99, eur: 24.99, months: 12, payUrl: 'https://buymeacoffee.com/seajobs.pro/e/595046', wasEur: [19.99] },
  { id: 'quarter', usd: 14.99, eur: 14.99, months: 3, payUrl: null },
  { id: 'month', usd: 2.99, eur: 5.99, months: 1, payUrl: 'https://buymeacoffee.com/seajobs.pro/e/595044', wasEur: [4.99] },
  { id: 'lifetime', usd: 29.99, eur: 34.99, months: null, payUrl: 'https://buymeacoffee.com/seajobs.pro/e/595047', wasEur: [29.99] },
];

/** The cheapest site plan, for "from €5.99". */
export const WEB_FROM_EUR = Math.min(...WEB_PLANS.map((p) => p.eur));

/** The least an invoice for this plan may have been opened at. */
export const minEur = (plan: WebPlan) => Math.min(plan.eur, ...(plan.wasEur ?? []));

export const WEB_SELLING = WEB_PLANS.some((p) => p.payUrl);

/**
 * The premium course (src/content/life) was briefly offered on its own for €20. It is no longer
 * sold — Premium opens it — but the webhook still knows the plan, so a course invoice opened
 * before the change and paid later is honoured (has_life_course() counts a paid 'course' row).
 */
export const COURSE_OFFER: WebPlan = { id: 'course', usd: 20, eur: 20, months: null, payUrl: null };

/** Every plan the monobank webhook recognises; the checkout sells only WEB_PLANS. */
export const MONO_OFFERS: WebPlan[] = [...WEB_PLANS, COURSE_OFFER];

/** `https://buymeacoffee.com/<page>/e/123456` → 123456. */
export function extraIdOf(url: string | null): number | null {
  const m = /\/e\/(\d+)/.exec(url ?? '');
  return m ? Number(m[1]) : null;
}

/** The plan a payment names, by the extra ids in its body; undefined when it names none of ours. */
export function planForExtraIds(ids: number[]): WebPlan | undefined {
  return WEB_PLANS.find((p) => {
    const id = extraIdOf(p.payUrl);
    return id !== null && ids.includes(id);
  });
}

export const usdLabel = (usd: number) => `$${usd.toFixed(2)}`;
export const eurLabel = (eur: number) => `€${eur.toFixed(2)}`;

/** Adds months, clamping the day: 31 January + 1 month is the end of February. */
export function addMonths(from: Date, months: number): Date {
  const d = new Date(from.getTime());
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d;
}
