import Head from 'expo-router/head';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArticleBody } from '../../components/ArticleBody';
import { LangSwitch } from '../../components/LangSwitch';
import { Button } from '../../components/ui';
import { ARTICLES, findArticle, twinOf } from '../../content/articles';
import { usePalette } from '../../lib/theme';
import { useProgress } from '../../state/progress';

const SITE = 'https://limba-romana.com';

/** The website builds one page per article. */
export function generateStaticParams(): { slug: string }[] {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

const UI = {
  ru: { back: 'Все статьи', start: 'Начать учить румынский бесплатно', other: 'Читати українською' },
  ua: { back: 'Усі статті', start: 'Почати вчити румунську безкоштовно', other: 'Читать по-русски' },
};

/** One article in its own language, linked to its twin in the other. */
export default function ArticleScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { setLang } = useProgress();
  const a = findArticle(slug);
  if (!a) return null;
  const twin = twinOf(a);
  const ui = UI[a.lang];
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/blog'));
  return (
    <ScrollView
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={[s.body, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 40 }]}
    >
      <Head>
        <html lang={a.lang === 'ua' ? 'uk' : 'ru'} />
        <link rel="alternate" hrefLang={a.lang === 'ua' ? 'uk' : 'ru'} href={`${SITE}/blog/${a.slug}`} />
        {twin ? <link rel="alternate" hrefLang={twin.lang === 'ua' ? 'uk' : 'ru'} href={`${SITE}/blog/${twin.slug}`} /> : null}
        <meta property="og:type" content="article" />
        <meta property="og:locale" content={a.lang === 'ua' ? 'uk_UA' : 'ru_RU'} />
      </Head>
      <View style={s.top}>
        <Pressable onPress={goBack} hitSlop={10} accessibilityRole="button">
          <Text style={[s.back, { color: c.muted }]}>← {ui.back}</Text>
        </Pressable>
        {twin ? (
          <LangSwitch
            value={a.lang}
            onChange={(l) => {
              if (l === a.lang) return;
              setLang(l);
              router.replace(`/blog/${twin.slug}`);
            }}
          />
        ) : null}
      </View>
      <Text role="heading" aria-level={1} style={[s.title, { color: c.ink }]}>
        {a.title}
      </Text>
      {twin ? (
        <Link href={`/blog/${twin.slug}`} style={StyleSheet.flatten([s.twin, { color: c.blue }])}>
          {ui.other} →
        </Link>
      ) : null}
      <ArticleBody body={a.body} />
      <View style={[s.cta, { backgroundColor: c.blueSoft, borderColor: c.blueEdge }]}>
        <Text style={[s.ctaText, { color: c.ink }]}>Română</Text>
        <Button tone="primary" onPress={() => router.push('/')}>
          {ui.start}
        </Button>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  body: { paddingHorizontal: 16, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { fontSize: 15, fontWeight: '700' },
  title: { fontSize: 30, fontWeight: '900', lineHeight: 36 },
  twin: { fontSize: 15, fontWeight: '700' },
  cta: { borderWidth: 2, borderRadius: 18, padding: 16, gap: 12, marginTop: 8 },
  ctaText: { fontSize: 20, fontWeight: '900', textAlign: 'center' },
});
