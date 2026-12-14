import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { usePalette } from '../lib/theme';
import { walletWords } from '../state/model';
import { useProgress } from '../state/progress';

/**
 * What both courses share: the dictionary, the wallet of saved words, the cards and the
 * achievements. Shown on the home page and in the premium course; the game course has its own row.
 */
export function SharedTools({ achievements = true }: { achievements?: boolean }) {
  const c = usePalette();
  const { progress, t } = useProgress();
  const walletCount = walletWords(progress).length;
  const items: [string, string, Href][] = [
    ['📖', t.dictionary, '/words'],
    ['👛', walletCount ? `${t.wallet} · ${walletCount}` : t.wallet, { pathname: '/words', params: { tab: 'wallet' } }],
    ['🗂', t.cards, '/cards'],
  ];
  if (achievements) items.push(['🏆', t.achievements, '/profile']);
  return (
    <View style={s.links}>
      {items.map(([icon, label, to]) => (
        <Pressable
          key={icon}
          accessibilityRole="button"
          onPress={() => router.push(to)}
          // Three tiles fit one phone-width row; four go two by two.
          style={({ pressed }) => [
            s.link,
            { flexBasis: items.length > 3 ? 120 : 90, backgroundColor: c.surface, borderColor: c.line },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Text style={s.linkIcon}>{icon}</Text>
          <Text style={[s.linkText, { color: c.ink }]} numberOfLines={1} adjustsFontSizeToFit>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  link: {
    flexGrow: 1,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 2,
  },
  linkIcon: { fontSize: 22 },
  linkText: { fontSize: 14, fontWeight: '700' },
});
