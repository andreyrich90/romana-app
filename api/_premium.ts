/// <reference types="node" />
// What every web payment does once it is confirmed, whoever took the money (Buy Me a Coffee,
// monobank): open Premium for the checkout's account and count the purchase for its partner.
import type { SupabaseClient } from '@supabase/supabase-js';

import { addMonths, type WebPlan } from '../src/engine/webPlans';

export type PremiumRow = { id: string; user_id: string };

/** Marks the checkout paid; paying again before the end adds the time on top of what is left. */
export async function markPaid(
  db: SupabaseClient,
  row: PremiumRow,
  plan: WebPlan,
  ref: string,
  amount: number | null,
  currency: string | null,
): Promise<string | null> {
  let paidUntil: string | null = null;
  if (plan.months !== null) {
    const { data: active } = await db
      .from('web_premium')
      .select('paid_until')
      .eq('user_id', row.user_id)
      .eq('status', 'paid')
      .not('paid_until', 'is', null)
      .order('paid_until', { ascending: false })
      .limit(1);
    const left = active?.[0]?.paid_until ? new Date(active[0].paid_until) : null;
    const start = left && left.getTime() > Date.now() ? left : new Date();
    paidUntil = addMonths(start, plan.months).toISOString();
  }
  const { error } = await db
    .from('web_premium')
    .update({ status: 'paid', paid_at: new Date().toISOString(), paid_until: paidUntil, paid_ref: ref, amount, currency })
    .eq('id', row.id);
  return error ? error.message : null;
}

export async function markRefunded(db: SupabaseClient, row: PremiumRow) {
  await db.from('web_premium').update({ status: 'refunded', paid_until: new Date().toISOString() }).eq('id', row.id);
}

/** Counts the purchase for the partner whose link brought this account, if any; the database works out the share. */
export async function creditPartner(db: SupabaseClient, row: PremiumRow, plan: WebPlan, amount: number, currency: string) {
  const { data: ref } = await db
    .from('ref_events')
    .select('code')
    .eq('user_id', row.user_id)
    .order('created_at', { ascending: false })
    .limit(1);
  const code = ref?.[0]?.code;
  if (!code) return;
  await db.from('ref_events').upsert(
    {
      code,
      kind: 'purchase',
      device: `web:${row.id}`,
      user_id: row.user_id,
      product: `web_${plan.id}`,
      source: 'web',
      amount,
      currency,
    },
    { onConflict: 'code,kind,device', ignoreDuplicates: true },
  );
}
