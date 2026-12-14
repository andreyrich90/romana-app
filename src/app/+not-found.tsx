import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { usePalette } from '../lib/theme';

/** Any address the site does not have. The website build also copies it to 404.html. */
export default function NotFound() {
  const c = usePalette();
  return (
    <View style={[s.wrap, { backgroundColor: c.bg }]}>
      <Text style={s.flag}>🇷🇴</Text>
      <Text role="heading" aria-level={1} style={[s.title, { color: c.ink }]}>
        Страница не найдена
      </Text>
      <Text style={[s.sub, { color: c.muted }]}>Сторінку не знайдено</Text>
      <Link href="/" style={StyleSheet.flatten([s.link, { color: c.blue }])}>
        На главную · На головну →
      </Link>
      <Link href="/blog" style={StyleSheet.flatten([s.link, { color: c.blue }])}>
        Статьи о румынском · Статті про румунську →
      </Link>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  flag: { fontSize: 56 },
  title: { fontSize: 28, fontWeight: '900', textAlign: 'center' },
  sub: { fontSize: 18, textAlign: 'center' },
  link: { fontSize: 17, fontWeight: '700', marginTop: 6 },
});
