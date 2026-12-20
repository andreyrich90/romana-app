import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../../components/ui';
import { cleanCode, playLinkFor, rememberCode, trackRef } from '../../lib/referral';
import { usePalette } from '../../lib/theme';
import { useProgress } from '../../state/progress';

/**
 * A partner's link. The click is recorded and the code kept, and the visitor chooses: get the
 * app (Google Play, with the code in `referrer`) or stay and learn on the site, where a sign-in
 * and a purchase still count for the partner. Nobody is sent to the store without asking:
 * visitors from TikTok and the like wanted the site and were bounced to Play.
 */
export default function PartnerLink() {
  const { code: raw } = useLocalSearchParams<{ code: string }>();
  const code = cleanCode(raw);
  const c = usePalette();
  const { t } = useProgress();

  useEffect(() => {
    if (!code) return;
    rememberCode(code);
    trackRef(code, 'click');
  }, [code]);

  if (!code || Platform.OS !== 'web') return <Redirect href="/" />;

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={s.wrap}>
      <Text style={s.flag}>🇷🇴</Text>
      <Text style={[s.title, { color: c.ink }]}>Română</Text>
      <Text style={[s.sub, { color: c.muted }]}>{t.refSub}</Text>
      <View style={[s.card, { backgroundColor: c.surface, borderColor: c.line }]}>
        <Text style={[s.cardTitle, { color: c.blue }]}>{t.refPerksTitle}</Text>
        {t.refPerks.map(([icon, head, body]) => (
          <View key={head} style={s.perk}>
            <View style={[s.icon, { backgroundColor: c.blueSoft }]}>
              <Text style={s.iconText}>{icon}</Text>
            </View>
            <View style={s.perkText}>
              <Text style={[s.perkHead, { color: c.ink }]}>{head}</Text>
              <Text style={[s.perkBody, { color: c.muted }]}>{body}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={s.buttons}>
        <Button tone="primary" onPress={() => router.replace('/')}>
          {t.refOnSite}
        </Button>
        <Button onPress={() => Linking.openURL(playLinkFor(code))}>{t.refGetApp}</Button>
      </View>
      <View style={[s.note, { backgroundColor: c.ochreSoft }]}>
        <Text style={[s.noteText, { color: c.ink }]}>ℹ️ {t.refAppNote}</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  flag: { fontSize: 56 },
  title: { fontSize: 32, fontWeight: '800' },
  sub: { fontSize: 16, textAlign: 'center', maxWidth: 420, lineHeight: 22 },
  buttons: { alignSelf: 'stretch', maxWidth: 420, width: '100%', gap: 10, marginTop: 4 },
  card: { width: '100%', maxWidth: 420, borderWidth: 1, borderRadius: 20, padding: 18, gap: 14, marginTop: 8 },
  cardTitle: { fontSize: 13, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  perk: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 20 },
  perkText: { flex: 1, gap: 2 },
  perkHead: { fontSize: 16, fontWeight: '700' },
  perkBody: { fontSize: 14, lineHeight: 20 },
  note: { width: '100%', maxWidth: 420, borderRadius: 14, padding: 12 },
  noteText: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
