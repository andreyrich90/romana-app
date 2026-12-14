import { router, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DayCard } from '../components/DayCard';
import { GetTheApp } from '../components/GetTheApp';
import { PremiumPrices } from '../components/PremiumPrices';
import { SharedTools } from '../components/SharedTools';
import { Button } from '../components/ui';
import { cardOfDay } from '../content/cards';
import type { Lang } from '../content/types';
import { usePalette } from '../lib/theme';
import { useAuth } from '../state/auth';
import { day, walletWords } from '../state/model';
import { usePremium } from '../state/premium';
import { useProgress } from '../state/progress';

type Track = 'game' | 'life';

/**
 * The home page: the two courses side by side with what each gives (the game course at /learn,
 * the premium course at /course), then what both share — the dictionary, the wallet of saved
 * words, the cards — and the rest of the site.
 */
export default function Home() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { progress, t, setLang } = useProgress();
  const auth = useAuth();
  const pay = usePremium();
  const initial = auth.session?.user.email?.[0]?.toUpperCase();
  const lang = progress.lang;
  const walletCount = walletWords(progress).length;
  // Started already: the game course once onboarded, the premium course once a practice or test is done.
  const started: Record<Track, boolean> = {
    game: progress.onboarded,
    life: Object.keys(progress.completed).some((k) => k.startsWith('lp-') || k.startsWith('lt-')),
  };
  const href: Record<Track, Href> = { game: '/learn', life: '/course' };

  const row = (icon: string, title: string, sub: string, to: Href, edge = c.line) => (
    <Pressable
      key={title}
      accessibilityRole="button"
      onPress={() => router.push(to)}
      style={({ pressed }) => [
        s.row,
        { backgroundColor: c.surface, borderColor: edge },
        pressed && { transform: [{ translateY: 2 }] },
      ]}
    >
      <Text style={s.rowIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[s.rowTitle, { color: c.ink }]}>{title}</Text>
        <Text style={[s.rowSub, { color: c.muted }]}>{sub}</Text>
      </View>
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top }}>
      <View style={[s.top, { borderColor: c.line }]}>
        <Pressable onPress={() => router.navigate('/')} accessibilityRole="link" accessibilityLabel="Română" hitSlop={8}>
          <Text style={[s.logo, { color: c.ink }]}>
            Română<Text style={{ color: c.blue }}>.</Text>
          </Text>
        </Pressable>
        <Pressable
          style={s.stats}
          onPress={() => router.push('/profile')}
          accessibilityRole="button"
          accessibilityLabel={t.profile}
        >
          <Text style={[s.stat, { color: c.ochre }]} accessibilityLabel={`${t.streak}: ${progress.streak}`}>
            🔥 {progress.streak}
          </Text>
          <Text style={[s.stat, { color: c.blue }]} accessibilityLabel={`${t.xp}: ${progress.xp}`}>
            ⚡ {progress.xp}
          </Text>
        </Pressable>
        <View style={[s.seg, { backgroundColor: c.sunk }]}>
          {(['ru', 'ua'] as Lang[]).map((l) => (
            <Pressable
              key={l}
              accessibilityRole="button"
              accessibilityState={{ selected: lang === l }}
              onPress={() => setLang(l)}
              style={[s.segBtn, lang === l && { backgroundColor: c.surface }]}
            >
              <Text style={[s.segText, { color: lang === l ? c.ink : c.muted }]}>{l.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>
        {auth.enabled && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.account}
            onPress={() => router.push('/account')}
            style={({ pressed }) => [
              s.avatar,
              initial ? { backgroundColor: c.blue, borderColor: c.blueEdge } : { backgroundColor: c.sunk, borderColor: c.line },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={[s.avatarText, { color: initial ? c.onBlue : c.muted }]}>{initial ?? '👤'}</Text>
          </Pressable>
        )}
      </View>

      <ScrollView contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 32 }]}>
        <GetTheApp />

        <View style={{ gap: 6 }}>
          <Text style={[s.h1, { color: c.ink }]}>{t.trackTitle}</Text>
          <Text style={[s.lead, { color: c.muted }]}>{t.hubSub}</Text>
          {!pay.premium && (
            <Pressable
              onPress={() => router.push('/premium')}
              accessibilityRole="button"
              style={({ pressed }) => [
                s.bothPill,
                { backgroundColor: c.ochreSoft, borderColor: c.ochre },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text style={[s.bothText, { color: c.ink }]}>{t.hubBothShort} ›</Text>
            </Pressable>
          )}
        </View>

        <View style={s.tracks}>
          {(['game', 'life'] as Track[]).map((k) => {
            const tr = t.tracks[k];
            return (
              <View key={k} style={[s.track, { backgroundColor: c.surface, borderColor: k === 'life' ? c.ochre : c.blue }]}>
                <View style={s.trackHead}>
                  <View style={[s.iconWrap, { backgroundColor: c.sunk }]}>
                    <Text style={s.icon}>{tr.icon}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={[s.trackTitle, { color: c.ink }]}>{tr.title}</Text>
                    <View style={[s.chip, { backgroundColor: k === 'life' ? c.ochreSoft : c.blueSoft }]}>
                      <Text style={[s.chipText, { color: k === 'life' ? c.ink : c.blue }]}>{tr.tag}</Text>
                    </View>
                  </View>
                </View>
                <View style={{ gap: 6, flex: 1 }}>
                  {tr.pros.map((pro) => (
                    <View key={pro} style={s.pro}>
                      <Text style={[s.proMark, { color: c.good }]}>✓</Text>
                      <Text style={[s.proText, { color: c.ink }]}>{pro}</Text>
                    </View>
                  ))}
                </View>
                <Button tone="primary" onPress={() => router.push(href[k])}>
                  {started[k] ? t.trackContinue : t.trackGo}
                </Button>
              </View>
            );
          })}
        </View>

        <View style={{ gap: 10 }}>
          <View style={{ gap: 4 }}>
            <Text style={[s.h2, { color: c.ink }]}>{t.hubShared}</Text>
            <Text style={[s.rowSub, { color: c.muted }]}>{t.hubSharedSub}</Text>
          </View>
          <SharedTools />
          {walletCount > 0 &&
            row('👛', t.walletTrain, t.walletTrainSub(walletCount), { pathname: '/lesson/[id]', params: { id: 'wallet' } })}
          <DayCard card={cardOfDay(day(new Date()))} />
        </View>

        <View style={{ gap: 10 }}>
          <Text style={[s.h2, { color: c.ink }]}>{t.hubMore}</Text>
          {row('🇷🇴', `${t.czHome}${pay.premium ? '' : ' · 💎'}`, t.czHomeSub, '/citizenship')}
          {row('📰', t.blogHome, t.blogHomeSub, '/blog')}
        </View>

        <PremiumPrices />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 2 },
  logo: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  stats: { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 14 },
  stat: { fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] },
  seg: { flexDirection: 'row', borderRadius: 12, padding: 3 },
  segBtn: { paddingVertical: 6, paddingHorizontal: 11, borderRadius: 9 },
  segText: { fontWeight: '700', fontSize: 14 },
  avatar: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 16, fontWeight: '800' },
  scroll: { paddingHorizontal: 16, paddingTop: 20, gap: 24, maxWidth: 960, width: '100%', alignSelf: 'center' },
  h1: { fontSize: 26, fontWeight: '900' },
  h2: { fontSize: 20, fontWeight: '900' },
  bothPill: {
    alignSelf: 'flex-start',
    borderWidth: 2,
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  bothText: { fontSize: 15, fontWeight: '800' },
  lead: { fontSize: 15, lineHeight: 21 },
  tracks: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  track: { flexGrow: 1, flexBasis: 320, borderWidth: 2, borderBottomWidth: 5, borderRadius: 20, padding: 16, gap: 14 },
  trackHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  trackTitle: { fontSize: 20, fontWeight: '900' },
  iconWrap: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 30 },
  chip: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  chipText: { fontSize: 12, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  pro: { flexDirection: 'row', gap: 8 },
  proMark: { fontSize: 15, fontWeight: '900', lineHeight: 21 },
  proText: { flex: 1, fontSize: 15, lineHeight: 21 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: 18,
    padding: 14,
  },
  rowIcon: { fontSize: 26 },
  rowTitle: { fontSize: 17, fontWeight: '800' },
  rowSub: { fontSize: 13, lineHeight: 18 },
});
