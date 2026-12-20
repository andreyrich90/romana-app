import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CourseBuy } from '../../components/CourseBuy';
import { LangSwitch } from '../../components/LangSwitch';
import { SharedTools } from '../../components/SharedTools';
import {
  LIFE,
  LIFE_TEST,
  lessonPct,
  lifeCounts,
  modulePct,
  moduleOpen,
  testPct,
  unitPct,
} from '../../content/life';
import { usePalette } from '../../lib/theme';
import { useLifeCourse, useOpenAll } from '../../state/lifeCourse';
import { useProgress } from '../../state/progress';

const UI = {
  ru: {
    back: 'Все курсы',
    kicker: 'A1–B1 · по ситуациям',
    title: 'Премиум-курс румынского',
    sub: 'Уроки о том, что нужно в Румынии каждый день: знакомство, учреждения, работа, врач, жильё. В каждом уроке — слова со звуком, фразы, как это устроено, чтение, диалог, грамматика и практика, в конце юнита — тест.',
    lessons: ['урок', 'урока', 'уроков'],
    tests: ['тест', 'теста', 'тестов'],
    exercises: ['упражнение', 'упражнения', 'упражнений'],
    modules: ['модуль', 'модуля', 'модулей'],
    progress: 'Прогресс курса',
    contents: 'Содержание курса',
    module: 'Модуль',
    unit: 'Юнит',
    test: 'Тест юнита',
    soon: 'в подготовке',
    locked: 'Откроется, когда предыдущий модуль пройден на 95%',
    free: 'бесплатно',
  },
  ua: {
    back: 'Усі курси',
    kicker: 'A1–B1 · за ситуаціями',
    title: 'Преміум-курс румунської',
    sub: 'Уроки про те, що потрібно в Румунії щодня: знайомство, установи, робота, лікар, житло. У кожному уроці — слова зі звуком, фрази, як це влаштовано, читання, діалог, граматика й практика, наприкінці юніта — тест.',
    lessons: ['урок', 'уроки', 'уроків'],
    tests: ['тест', 'тести', 'тестів'],
    exercises: ['вправа', 'вправи', 'вправ'],
    modules: ['модуль', 'модулі', 'модулів'],
    progress: 'Прогрес курсу',
    contents: 'Зміст курсу',
    module: 'Модуль',
    unit: 'Юніт',
    test: 'Тест юніта',
    soon: 'готується',
    locked: 'Відкриється, коли попередній модуль пройдено на 95%',
    free: 'безкоштовно',
  },
};

const pct = (n: number) => `${Math.round(n)}%`;

/** «3 урока», «5 уроков»: Russian and Ukrainian share the rule. */
function count(n: number, [one, few, many]: string[]): string {
  const d = n % 10;
  const h = n % 100;
  const w = d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
  return `${n} ${w}`;
}

/** The course map: modules → units → lessons and the unit test, each with its progress. */
export default function CourseScreen() {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { progress, setLang } = useProgress();
  const course = useLifeCourse();
  const openAll = useOpenAll();
  const premium = course.access;
  const lang = progress.lang;
  const ui = UI[lang];
  const done = progress.completed;
  const counts = lifeCounts();
  const [openModule, setOpenModule] = useState<string | null>(LIFE[0].id);
  const [openUnit, setOpenUnit] = useState<string | null>(LIFE[0].units[0]?.id ?? null);
  // The home page with both courses, wherever the reader came from.
  const goBack = () => router.navigate('/');
  const ready = LIFE.filter((m) => m.units.length);
  const total = ready.length ? ready.reduce((a, m) => a + modulePct(done, m), 0) / ready.length : 0;

  const bar = (value: number, color: string) => (
    <View style={[s.track, { backgroundColor: c.sunk }]}>
      <View style={[s.fill, { width: `${Math.min(100, value)}%`, backgroundColor: color }]} />
    </View>
  );

  return (
    <ScrollView
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={[s.body, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 40 }]}
    >
      <View style={s.top}>
        <Pressable onPress={goBack} hitSlop={10} accessibilityRole="button">
          <Text style={[s.back, { color: c.muted }]}>← {ui.back}</Text>
        </Pressable>
        <LangSwitch value={lang} onChange={setLang} />
      </View>

      <View style={[s.hero, { backgroundColor: c.blue, borderColor: c.blueEdge }]}>
        <Text style={[s.heroKicker, { color: c.onBlue }]}>{ui.kicker}</Text>
        <Text role="heading" aria-level={1} style={[s.heroTitle, { color: c.onBlue }]}>
          {ui.title}
        </Text>
        <Text style={s.heroFlag}>🇷🇴</Text>
      </View>

      <Text style={[s.sub, { color: c.ink }]}>{ui.sub}</Text>
      <Text style={[s.counts, { color: c.muted }]}>
        📖 {count(counts.lessons, ui.lessons)} · 🎓 {count(counts.tests, ui.tests)} · 🧩 {count(counts.exercises, ui.exercises)} · 🗂 {count(counts.modules, ui.modules)}
      </Text>
      <View style={{ gap: 6 }}>
        <View style={s.row}>
          <Text style={[s.label, { color: c.ink }]}>{ui.progress}</Text>
          <Text style={[s.label, { color: c.blue }]}>{pct(total)}</Text>
        </View>
        {bar(total, c.blue)}
      </View>

      {course.ready && !course.access && <CourseBuy lang={lang} title={false} />}

      <SharedTools achievements={false} />

      <Text role="heading" aria-level={2} style={[s.h2, { color: c.ink }]}>
        {ui.contents}
      </Text>

      {LIFE.map((m, mi) => {
        const planned = !m.units.length;
        const open = openAll || moduleOpen(done, mi);
        const expanded = openModule === m.id && !planned;
        return (
          <View key={m.id} style={[s.module, { backgroundColor: c.surface, borderColor: c.line }]}>
            <Pressable
              accessibilityRole="button"
              onPress={() => !planned && setOpenModule(expanded ? null : m.id)}
              style={s.moduleHead}
            >
              <Text style={s.icon}>{planned ? '🕓' : open ? '📘' : '🔒'}</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[s.moduleTitle, { color: c.ink }]}>
                  {ui.module} {mi + 1}. {m.title[lang]}
                </Text>
                <Text style={[s.small, { color: c.muted }]}>{planned ? ui.soon : m.summary[lang]}</Text>
              </View>
              {!planned && <Text style={[s.pct, { color: c.blue }]}>{pct(modulePct(done, m))}</Text>}
            </Pressable>
            {expanded && bar(modulePct(done, m), c.blue)}
            {expanded && !open && <Text style={[s.small, { color: c.muted }]}>{ui.locked}</Text>}
            {expanded &&
              m.units.map((u, ui2) => {
                const uOpen = openUnit === u.id;
                const up = unitPct(done, u);
                return (
                  <View key={u.id} style={{ gap: 8 }}>
                    <Pressable accessibilityRole="button" onPress={() => setOpenUnit(uOpen ? null : u.id)} style={s.unitHead}>
                      <View style={[s.dotBig, { backgroundColor: up >= 95 ? c.good : c.blue }]} />
                      <Text style={[s.unitTitle, { color: c.ink }]}>
                        {ui.unit} {ui2 + 1}. {u.title[lang]}
                      </Text>
                      <Text style={[s.pct, { color: up >= 95 ? c.good : c.muted }]}>{pct(up)}</Text>
                    </Pressable>
                    {uOpen && bar(up, c.good)}
                    {uOpen &&
                      [
                        ...u.lessons.map((l, li) => ({
                          key: l.id,
                          title: `${li + 1}. ${l.title[lang]}`,
                          p: lessonPct(done, l.id),
                          locked: !open || (!premium && !l.free),
                          free: !!l.free,
                          go: () => router.push({ pathname: '/course/[id]', params: { id: l.id } }),
                        })),
                        {
                          key: LIFE_TEST + u.id,
                          title: ui.test,
                          p: testPct(done, u.id),
                          locked: !open || !premium,
                          free: false,
                          go: () => router.push({ pathname: '/lesson/[id]', params: { id: LIFE_TEST + u.id } }),
                        },
                      ].map((item) => (
                        <Pressable
                          key={item.key}
                          accessibilityRole="button"
                          onPress={() => (open ? item.go() : null)}
                          style={({ pressed }) => [s.item, { borderColor: c.line }, pressed && { opacity: 0.7 }]}
                        >
                          <Text style={s.itemIcon}>{item.locked ? '🔒' : item.key.startsWith(LIFE_TEST) ? '📝' : '📄'}</Text>
                          <Text style={[s.itemTitle, { color: item.locked ? c.muted : c.ink }]}>{item.title}</Text>
                          {item.free && !premium ? (
                            <Text style={[s.small, { color: c.good }]}>{ui.free}</Text>
                          ) : (
                            <Text style={[s.small, { color: c.muted }]}>{pct(item.p)}</Text>
                          )}
                          <Text style={[s.check, { color: item.p >= 80 ? c.good : c.line }]}>{item.p >= 80 ? '✓' : '○'}</Text>
                        </Pressable>
                      ))}
                  </View>
                );
              })}
          </View>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  body: { paddingHorizontal: 16, gap: 14, maxWidth: 760, width: '100%', alignSelf: 'center' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { fontSize: 15, fontWeight: '700' },
  hero: { borderWidth: 2, borderBottomWidth: 5, borderRadius: 22, padding: 22, minHeight: 150, justifyContent: 'center', gap: 6 },
  heroKicker: { fontSize: 13, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', opacity: 0.85 },
  heroTitle: { fontSize: 30, fontWeight: '900' },
  heroFlag: { position: 'absolute', right: 18, bottom: 14, fontSize: 40 },
  sub: { fontSize: 16, lineHeight: 23 },
  counts: { fontSize: 14, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 15, fontWeight: '800' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  h2: { fontSize: 22, fontWeight: '900', marginTop: 6 },
  module: { borderWidth: 2, borderRadius: 18, padding: 14, gap: 10 },
  moduleHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { fontSize: 24 },
  moduleTitle: { fontSize: 17, fontWeight: '800' },
  small: { fontSize: 13, lineHeight: 18 },
  pct: { fontSize: 15, fontWeight: '800' },
  unitHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 6 },
  dotBig: { width: 12, height: 12, borderRadius: 6 },
  unitTitle: { flex: 1, fontSize: 16, fontWeight: '800' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingLeft: 10, borderTopWidth: 1 },
  itemIcon: { fontSize: 18 },
  itemTitle: { flex: 1, fontSize: 15, fontWeight: '600' },
  check: { fontSize: 18, fontWeight: '900', width: 22, textAlign: 'center' },
});
