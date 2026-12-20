import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';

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
    <View style={[s.wrap, { backgroundColor: c.bg }]}>
      <Text style={s.flag}>🇷🇴</Text>
      <Text style={[s.title, { color: c.ink }]}>Română</Text>
      <Text style={[s.sub, { color: c.muted }]}>{t.refSub}</Text>
      <View style={s.buttons}>
        <Button tone="primary" onPress={() => router.replace('/')}>
          {t.refOnSite}
        </Button>
        <Button onPress={() => Linking.openURL(playLinkFor(code))}>{t.refGetApp}</Button>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  flag: { fontSize: 56 },
  title: { fontSize: 32, fontWeight: '800' },
  sub: { fontSize: 16, textAlign: 'center', maxWidth: 420, lineHeight: 22 },
  buttons: { alignSelf: 'stretch', maxWidth: 420, width: '100%', gap: 10, marginTop: 12 },
});
