import { Link, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LangSwitch } from '../../components/LangSwitch';
import { ARTICLES } from '../../content/articles';
import { usePalette } from '../../lib/theme';
import { useProgress } from '../../state/progress';

/** Articles about learning Romanian; the reader's interface language comes first. */
export default function BlogIndex() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { progress, t, setLang } = useProgress();
  const lang = progress.lang;
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  // Only the articles in the reader's language; the switch at the top shows the others.
  const shown = ARTICLES.filter((a) => a.lang === lang);
  return (
    <ScrollView
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={[s.body, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 40 }]}
    >
      <View style={s.top}>
        <Pressable onPress={goBack} hitSlop={10} accessibilityRole="button">
          <Text style={[s.back, { color: c.muted }]}>← {t.back}</Text>
        </Pressable>
        <LangSwitch value={lang} onChange={setLang} />
      </View>
      <Text role="heading" aria-level={1} style={[s.title, { color: c.ink }]}>
        {t.blogTitle}
      </Text>
      <Text style={[s.sub, { color: c.muted }]}>{t.blogSub}</Text>
      {shown.map((a) => (
        <Link key={a.slug} href={`/blog/${a.slug}`} asChild>
          <Pressable style={StyleSheet.flatten([s.card, { backgroundColor: c.surface, borderColor: c.line }])}>
            <Text style={[s.cardTitle, { color: c.ink }]}>{a.title}</Text>
            <Text style={[s.cardSub, { color: c.muted }]} numberOfLines={3}>
              {a.description}
            </Text>
          </Pressable>
        </Link>
      ))}
      <View style={{ height: 8 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  body: { paddingHorizontal: 16, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { fontSize: 15, fontWeight: '700' },
  title: { fontSize: 28, fontWeight: '900' },
  sub: { fontSize: 16, lineHeight: 22 },
  card: { borderWidth: 2, borderBottomWidth: 4, borderRadius: 18, padding: 16, gap: 6 },
  cardTitle: { fontSize: 19, fontWeight: '800' },
  cardSub: { fontSize: 15, lineHeight: 21 },
});
