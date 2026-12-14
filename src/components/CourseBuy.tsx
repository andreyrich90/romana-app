import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';

import type { Lang } from '../content/types';
import { COURSE_OFFER, eurLabel } from '../engine/webPlans';
import { usePalette } from '../lib/theme';
import { useAuth } from '../state/auth';
import { useLifeCourse } from '../state/lifeCourse';
import { Button } from './ui';

const PRICE = eurLabel(COURSE_OFFER.eur).replace('.00', '');

const UI = {
  ru: {
    title: '🔒 Урок из премиум-курса',
    signIn: `Войдите в аккаунт и купите премиум-курс за ${PRICE}, чтобы открыть все уроки и тесты. С Premium курс уже открыт.`,
    signInBtn: 'Войти',
    buy: `Один платёж ${PRICE} — и все уроки, тесты и новые модули курса открыты навсегда. Оплата картой, Apple Pay или Google Pay.`,
    buyBtn: `Купить премиум-курс · ${PRICE}`,
    app: 'Этот урок откроется после покупки премиум-курса.',
    waiting: 'Ждём подтверждения оплаты… Страница откроет курс сама.',
    error: 'Не получилось открыть оплату. Попробуйте ещё раз.',
  },
  ua: {
    title: '🔒 Урок із преміум-курсу',
    signIn: `Увійдіть в акаунт і купіть преміум-курс за ${PRICE}, щоб відкрити всі уроки й тести. З Premium курс уже відкритий.`,
    signInBtn: 'Увійти',
    buy: `Один платіж ${PRICE} — і всі уроки, тести й нові модулі курсу відкриті назавжди. Оплата карткою, Apple Pay або Google Pay.`,
    buyBtn: `Купити преміум-курс · ${PRICE}`,
    app: 'Цей урок відкриється після купівлі преміум-курсу.',
    waiting: 'Чекаємо підтвердження оплати… Сторінка відкриє курс сама.',
    error: 'Не вдалося відкрити оплату. Спробуйте ще раз.',
  },
};

/**
 * What a reader without the course sees in place of a locked lesson: sign in, then buy.
 * The purchase is offered on the website only — never in the Android app, where Google Play
 * forbids pointing to another way to pay.
 */
export function CourseBuy({ lang, title = true }: { lang: Lang; title?: boolean }) {
  const c = usePalette();
  const ui = UI[lang];
  const { session } = useAuth();
  const { signedIn, refresh } = useLifeCourse();
  const { paid } = useLocalSearchParams<{ paid?: string }>();
  const [waiting, setWaiting] = useState(paid === '1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  // Back from the payment page: ask every few seconds until the webhook has opened the course.
  useEffect(() => {
    if (!waiting || !signedIn) return;
    const until = Date.now() + 15 * 60 * 1000;
    const timer = setInterval(async () => {
      if (Date.now() > until || (await refresh())) {
        clearInterval(timer);
        setWaiting(false);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [waiting, signedIn, refresh]);

  const buy = async () => {
    if (!session || busy) return;
    setError(false);
    setBusy(true);
    // Open the tab first: a browser blocks a window opened after an await.
    const tab = window.open('', '_blank');
    try {
      const res = await fetch('/api/mono-checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ plan: COURSE_OFFER.id }),
      });
      const body = (await res.json()) as { pageUrl?: string };
      if (!res.ok || !body.pageUrl) throw new Error('checkout');
      if (tab) tab.location.assign(body.pageUrl);
      else window.location.assign(body.pageUrl);
      setWaiting(true);
    } catch {
      tab?.close();
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[s.box, { backgroundColor: c.ochreSoft, borderColor: c.ochre }]}>
      {title && <Text style={[s.title, { color: c.ink }]}>{ui.title}</Text>}
      {!signedIn ? (
        <>
          <Text style={[s.text, { color: c.ink }]}>{ui.signIn}</Text>
          <Button tone="primary" onPress={() => router.push('/account')}>
            {ui.signInBtn}
          </Button>
        </>
      ) : Platform.OS !== 'web' ? (
        <Text style={[s.text, { color: c.ink }]}>{ui.app}</Text>
      ) : (
        <>
          <Text style={[s.text, { color: c.ink }]}>{ui.buy}</Text>
          <Button tone="primary" disabled={busy} onPress={buy}>
            {busy ? '…' : ui.buyBtn}
          </Button>
          {waiting && (
            <View style={s.wait}>
              <ActivityIndicator color={c.blue} />
              <Text style={[s.small, { color: c.muted, flex: 1 }]}>{ui.waiting}</Text>
            </View>
          )}
          {error && <Text style={[s.small, { color: c.bad }]}>{ui.error}</Text>}
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  box: { borderWidth: 2, borderRadius: 18, padding: 16, gap: 12 },
  title: { fontSize: 18, fontWeight: '900' },
  text: { fontSize: 15, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 18 },
  wait: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
