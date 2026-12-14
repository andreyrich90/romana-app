/// <reference types="node" />
// Opens a monobank invoice for a signed-in buyer: POST /api/mono-checkout {plan} with the
// Supabase access token as a bearer. A pending web_premium row is the invoice's reference, so
// the webhook knows the buyer exactly. Needs MONO_TOKEN and SUPABASE_SERVICE_ROLE_KEY.
import { createClient } from '@supabase/supabase-js';

import { MONO_OFFERS, type WebPlanId } from '../src/engine/webPlans';
import { CCY, MONO_API } from './_mono';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const NAMES: Record<WebPlanId, string> = {
  month: 'Română Premium — 1 місяць',
  year: 'Română Premium — 12 місяців',
  lifetime: 'Română Premium — назавжди',
  course: 'Română — преміум-курс румунської',
};

export async function POST(request: Request): Promise<Response> {
  const token = process.env.MONO_TOKEN ?? '';
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? '';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
  if (!token || !url || !key) return json({ error: 'Not configured' }, 503);

  const bearer = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!bearer) return json({ error: 'Sign in first' }, 401);
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data: who } = await db.auth.getUser(bearer);
  const user = who?.user;
  if (!user) return json({ error: 'Sign in first' }, 401);

  let planId: string | undefined;
  try {
    planId = ((await request.json()) as { plan?: string }).plan;
  } catch {}
  const plan = MONO_OFFERS.find((p) => p.id === planId);
  if (!plan) return json({ error: 'Unknown plan' }, 400);

  const { data: row, error: rowErr } = await db
    .from('web_premium')
    .insert({ user_id: user.id, email: (user.email ?? '').toLowerCase(), plan: plan.id, provider: 'mono' })
    .select('id')
    .single();
  if (rowErr || !row) {
    console.error('[mono] checkout row', rowErr?.message);
    return json({ error: 'Could not start' }, 500);
  }

  const origin = new URL(request.url).origin;
  const res = await fetch(`${MONO_API}/api/merchant/invoice/create`, {
    method: 'POST',
    headers: { 'X-Token': token, 'content-type': 'application/json' },
    body: JSON.stringify({
      amount: Math.round(plan.eur * 100),
      ccy: CCY.EUR,
      merchantPaymInfo: { reference: row.id, destination: NAMES[plan.id], comment: NAMES[plan.id] },
      redirectUrl: plan.id === 'course' ? `${origin}/course?paid=1` : `${origin}/premium?paid=1`,
      webHookUrl: `${origin}/api/mono-webhook`,
      validity: 3600,
    }),
  });
  const body = (await res.json().catch(() => ({}))) as { invoiceId?: string; pageUrl?: string; errText?: string };
  if (!res.ok || !body.pageUrl || !body.invoiceId) {
    console.error('[mono] invoice', res.status, body.errText ?? '');
    await db.from('web_premium').delete().eq('id', row.id);
    return json({ error: 'Payment page unavailable' }, 502);
  }
  await db.from('web_premium').update({ invoice_id: body.invoiceId }).eq('id', row.id);
  return json({ pageUrl: body.pageUrl });
}
