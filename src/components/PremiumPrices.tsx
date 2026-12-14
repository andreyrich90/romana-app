import { router } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { eurLabel, WEB_PLANS, type WebPlanId } from '../engine/webPlans';
import { usePalette } from '../lib/theme';
import { usePremium } from '../state/premium';
import { useProgress } from '../state/progress';
import { Button } from './ui';

const WEB_ORDER: WebPlanId[] = ['month', 'quarter', 'year', 'lifetime'];

/**
 * Premium on the home page: what it opens and what it costs. The site shows its own prices in
 * euros; the Android app shows Google Play's (never the site's — Play forbids pointing to
 * another way to pay), or no prices while Play has not answered.
 */
export function PremiumPrices() {
  const c = usePalette();
  const { t } = useProgress();
  const pay = usePremium();

  const web = Platform.OS === 'web';
  const planName = (id: string) =>
    id === 'year' || id === 'premium_yearly'
      ? t.planYearly
      : id === 'quarter'
        ? t.planQuarter
        : id === 'month' || id === 'premium_monthly'
          ? t.planMonthly
          : t.planLifetime;
  const planNote = (id: string) =>
    web
      ? id === 'year'
        ? t.webYear
        : id === 'quarter'
          ? t.webQuarter
          : id === 'month'
            ? t.webMonth
            : t.once
      : id === 'premium_yearly'
        ? t.perYear
        : id === 'premium_monthly'
          ? t.perMonth
          : t.once;
  const rows: { id: string; price: string }[] = web
    ? WEB_ORDER.map((id) => WEB_PLANS.find((p) => p.id === id))
        .filter((p) => p !== undefined)
        .map((p) => ({ id: p.id, price: eurLabel(p.eur) }))
    : pay.plans.map((p) => ({ id: p.id, price: p.price }));

  return (
    <View style={[s.box, { backgroundColor: c.surface, borderColor: c.blue }]}>
      <Text style={[s.title, { color: c.ink }]}>💎 {t.hubPricesTitle}</Text>
      <Text style={[s.both, { backgroundColor: c.ochreSoft, color: c.ink }]}>{t.hubBoth}</Text>
      <View style={{ gap: 6 }}>
        {t.premiumPerks.map((perk) => (
          <Text key={perk} style={[s.perk, { color: c.ink }]}>
            {perk}
          </Text>
        ))}
      </View>
      {pay.premium ? (
        <Text style={[s.active, { color: c.good }]}>{t.premiumActive}</Text>
      ) : (
        <>
          {rows.length > 0 && (
            <View style={[s.table, { borderColor: c.line }]}>
              {rows.map((r, i) => (
                <View key={r.id} style={[s.row, i > 0 && { borderTopWidth: 1, borderTopColor: c.line }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.plan, { color: c.ink }]}>{planName(r.id)}</Text>
                    <Text style={[s.note, { color: c.muted }]}>{planNote(r.id)}</Text>
                  </View>
                  {(r.id === 'year' || r.id === 'premium_yearly') && (
                    <Text style={[s.best, { backgroundColor: c.ochre, color: c.onBlue }]}>{t.best}</Text>
                  )}
                  <Text style={[s.price, { color: c.ink }]}>{r.price}</Text>
                </View>
              ))}
            </View>
          )}
          <Button tone="primary" onPress={() => router.push('/premium')}>
            {t.hubPricesBtn}
          </Button>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  box: { borderWidth: 2, borderBottomWidth: 5, borderRadius: 20, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '900' },
  both: { fontSize: 15, lineHeight: 21, fontWeight: '700', borderRadius: 12, padding: 10, overflow: 'hidden' },
  perk: { fontSize: 15, lineHeight: 21 },
  active: { fontSize: 16, fontWeight: '800' },
  table: { borderWidth: 2, borderRadius: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 12 },
  plan: { fontSize: 16, fontWeight: '800' },
  note: { fontSize: 12 },
  best: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  price: { fontSize: 17, fontWeight: '800' },
});
