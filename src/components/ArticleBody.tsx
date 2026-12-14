import { Link } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { usePalette } from '../lib/theme';

/** **bold**, *italic* and [text](/path) inside one paragraph or list item. */
function Inline({ text }: { text: string }) {
  const c = usePalette();
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = out.length;
    if (m[1]) out.push(<Text key={k} style={{ fontWeight: '800' }}>{m[1]}</Text>);
    else if (m[2]) out.push(<Text key={k} style={{ fontStyle: 'italic' }}>{m[2]}</Text>);
    else
      out.push(
        <Link key={k} href={m[4] as never} style={{ color: c.blue, fontWeight: '700', textDecorationLine: 'underline' }}>
          {m[3]}
        </Link>,
      );
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** The small Markdown subset of src/content/articles.ts. */
export function ArticleBody({ body }: { body: string }) {
  const c = usePalette();
  const blocks = body.trim().split(/\n\s*\n/);
  return (
    <View style={{ gap: 14 }}>
      {blocks.map((b, i) => {
        if (b.startsWith('## '))
          return (
            <Text key={i} role="heading" aria-level={2} style={[s.h2, { color: c.ink }]}>
              {b.slice(3)}
            </Text>
          );
        if (b.startsWith('### '))
          return (
            <Text key={i} role="heading" aria-level={3} style={[s.h3, { color: c.ink }]}>
              {b.slice(4)}
            </Text>
          );
        if (b.startsWith('- '))
          return (
            <View key={i} style={{ gap: 8 }}>
              {b.split('\n').map((li, j) => (
                <View key={j} style={s.li}>
                  <Text style={[s.dot, { color: c.blue }]}>•</Text>
                  <Text style={[s.p, { color: c.ink, flex: 1 }]}>
                    <Inline text={li.replace(/^- /, '')} />
                  </Text>
                </View>
              ))}
            </View>
          );
        return (
          <Text key={i} style={[s.p, { color: c.ink }]}>
            <Inline text={b} />
          </Text>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  h2: { fontSize: 22, fontWeight: '900', marginTop: 10 },
  h3: { fontSize: 18, fontWeight: '800', marginTop: 6 },
  p: { fontSize: 17, lineHeight: 26 },
  li: { flexDirection: 'row', gap: 10 },
  dot: { fontSize: 17, lineHeight: 26, fontWeight: '900' },
});
