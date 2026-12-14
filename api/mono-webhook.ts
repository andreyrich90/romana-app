/// <reference types="node" />
// monobank → Premium on the website. POST /api/mono-webhook, signed by monobank (x-sign, ECDSA).
// The invoice's reference is the web_premium row the checkout opened, so nothing is guessed.
// Every status change is recorded; `success` opens Premium, `reversed` closes it.
import { createClient } from '@supabase/supabase-js';

import { minEur, MONO_OFFERS } from '../src/engine/webPlans';
import { creditPartner, markPaid, markRefunded } from './_premium';
import { CCY, verifyMonoSign } from './_mono';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

type Invoice = {
  invoiceId?: string;
  status?: string;
  amount?: number;
  ccy?: number;
  finalAmount?: number;
  modifiedDate?: string;
  reference?: string;
};

export async function POST(request: Request): Promise<Response> {
  const token = process.env.MONO_TOKEN ?? '';
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? '';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
  if (!token || !url || !key) return json({ error: 'Not configured' }, 503);

  const raw = await request.text();
  if (!(await verifyMonoSign(raw, request.headers.get('x-sign'), token))) return json({ error: 'Bad signature' }, 401);
  let inv: Invoice;
  try {
    inv = JSON.parse(raw) as Invoice;
  } catch {
    return json({ error: 'Bad JSON' }, 400);
  }
  if (!inv.invoiceId || !inv.reference || !inv.status) return json({ ok: true, ignored: 'incomplete' });

  const db = createClient(url, key, { auth: { persistSession: false } });
  const currency = inv.ccy === CCY.EUR ? 'EUR' : inv.ccy === CCY.USD ? 'USD' : inv.ccy === CCY.UAH ? 'UAH' : String(inv.ccy ?? '');
  const amount = typeof inv.amount === 'number' ? inv.amount / 100 : null;

  // Every delivery on record; one row per status change, so a retried delivery is a no-op.
  const { error: evErr } = await db.from('web_payment_events').insert({
    event_key: `mono:${inv.invoiceId}:${inv.status}:${inv.modifiedDate ?? ''}`,
    event_type: `mono.${inv.status}`,
    amount,
    currency,
    payload: inv,
  });
  if (evErr && evErr.code !== '23505') {
    console.error('[mono] event insert', evErr.message);
    return json({ error: 'Could not record' }, 500);
  }

  const { data: row } = await db
    .from('web_premium')
    .select('id, user_id, plan, status, invoice_id')
    .eq('id', inv.reference)
    .maybeSingle();
  if (!row || row.invoice_id !== inv.invoiceId) return json({ ok: true, matched: false });
  const plan = MONO_OFFERS.find((p) => p.id === row.plan);
  if (!plan) return json({ ok: true, matched: false });
  await db
    .from('web_payment_events')
    .update({ premium_id: row.id, matched: true })
    .eq('event_key', `mono:${inv.invoiceId}:${inv.status}:${inv.modifiedDate ?? ''}`);

  if (inv.status === 'reversed' && row.status === 'paid') {
    await markRefunded(db, row);
    return json({ ok: true, refunded: true });
  }
  if (inv.status !== 'success' || row.status !== 'pending') return json({ ok: true, status: inv.status });

  // The invoice was made for this plan's price (or an earlier one, if it was opened before a
  // price change); anything less is not this plan.
  if (inv.ccy !== CCY.EUR || (inv.amount ?? 0) < Math.round(minEur(plan) * 100)) {
    console.error('[mono] amount mismatch', inv.invoiceId, inv.amount, inv.ccy);
    return json({ ok: true, matched: false, reason: 'amount' });
  }
  const err = await markPaid(db, row, plan, `mono:${inv.invoiceId}`, amount, 'EUR');
  if (err) {
    console.error('[mono] premium update', err);
    return json({ error: 'Could not update' }, 500);
  }
  await creditPartner(db, row, plan, amount ?? plan.eur, 'EUR');
  return json({ ok: true, paid: true, plan: plan.id });
}
