import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Lang } from '../content/types';
import { usePalette } from '../lib/theme';

/** RU | UA, as on the home screen: the interface language, and on articles the version shown. */
export function LangSwitch({ value, onChange }: { value: Lang; onChange: (l: Lang) => void }) {
  const c = usePalette();
  return (
    <View style={[s.seg, { backgroundColor: c.sunk }]}>
      {(['ru', 'ua'] as Lang[]).map((l) => (
        <Pressable
          key={l}
          accessibilityRole="button"
          accessibilityState={{ selected: value === l }}
          accessibilityLabel={l === 'ru' ? 'Русский' : 'Українська'}
          onPress={() => onChange(l)}
          style={[s.btn, value === l && { backgroundColor: c.surface }]}
        >
          <Text style={[s.text, { color: value === l ? c.ink : c.muted }]}>{l.toUpperCase()}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  seg: { flexDirection: 'row', borderRadius: 12, padding: 3, alignSelf: 'flex-start' },
  btn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 9 },
  text: { fontWeight: '700', fontSize: 14 },
});
