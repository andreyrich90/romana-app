import { router } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';

import type { Lang } from '../content/types';
import { eurLabel, WEB_FROM_EUR } from '../engine/webPlans';
import { usePalette } from '../lib/theme';
import { useLifeCourse } from '../state/lifeCourse';
import { Button } from './ui';

// The site's price; the Android app shows Google Play's own prices on the Premium screen.
const FROM = Platform.OS === 'web' ? ` · от ${eurLabel(WEB_FROM_EUR)}` : '';
const FROM_UA = Platform.OS === 'web' ? ` · від ${eurLabel(WEB_FROM_EUR)}` : '';

const UI = {
  ru: {
    title: '🔒 Урок из премиум-курса',
    signIn: 'Войдите в аккаунт и оформите Premium, чтобы открыть все уроки и тесты курса.',
    signInBtn: 'Войти',
    buy: 'Премиум-курс входит в Premium: все уроки, тесты и новые модули курса, а ещё уровни B1–B2, карточки и подготовка к гражданству.',
    buyBtn: `Оформить Premium${FROM}`,
  },
  ua: {
    title: '🔒 Урок із преміум-курсу',
    signIn: 'Увійдіть в акаунт і оформіть Premium, щоб відкрити всі уроки й тести курсу.',
    signInBtn: 'Увійти',
    buy: 'Преміум-курс входить у Premium: усі уроки, тести й нові модулі курсу, а ще рівні B1–B2, картки та підготовка до громадянства.',
    buyBtn: `Оформити Premium${FROM_UA}`,
  },
};

/**
 * What a reader without the course sees in place of a locked lesson: sign in, then Premium,
 * which opens the course. The Premium screen sells through Google Play in the Android app and
 * through the site's checkout in a browser, so this panel shows no payment button of its own.
 */
export function CourseBuy({ lang, title = true }: { lang: Lang; title?: boolean }) {
  const c = usePalette();
  const ui = UI[lang];
  const { signedIn } = useLifeCourse();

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
      ) : (
        <>
          <Text style={[s.text, { color: c.ink }]}>{ui.buy}</Text>
          <Button tone="primary" onPress={() => router.push({ pathname: '/premium', params: { reason: 'lesson' } })}>
            {ui.buyBtn}
          </Button>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  box: { borderWidth: 2, borderRadius: 18, padding: 16, gap: 12 },
  title: { fontSize: 18, fontWeight: '900' },
  text: { fontSize: 15, lineHeight: 22 },
});
