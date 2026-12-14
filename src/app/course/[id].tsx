import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CourseBuy } from "../../components/CourseBuy";
import { LangSwitch } from "../../components/LangSwitch";
import { Button, RichText, SpeakButton } from "../../components/ui";
import type { Lang } from "../../content/types";
import {
  LIFE_PRACTICE,
  findLifeLesson,
  lessonPct,
  lifeLessons,
  unitOfLesson,
  type LifeQuestion,
} from "../../content/life";
import { reading } from "../../engine/phrases";
import { dialogVoices } from "../../lib/speech";
import { usePalette } from "../../lib/theme";
import { useLifeCourse } from "../../state/lifeCourse";
import { useProgress } from "../../state/progress";

export function generateStaticParams(): { id: string }[] {
  return lifeLessons().map((l) => ({ id: l.id }));
}

const UI = {
  ru: {
    back: "К курсу",
    stages: [
      "Слова",
      "Фразы",
      "Теория",
      "Чтение",
      "Аудирование",
      "Грамматика",
      "Практика",
    ],
    inLife: "В жизни",
    showTr: "Показать перевод",
    hideTr: "Скрыть перевод",
    showText: "Показать текст диалога",
    hideText: "Скрыть текст",
    listen: "Слушать диалог",
    listenHint: "Сначала послушайте, не глядя в текст, и ответьте на вопросы.",
    questions: "Вопросы",
    next: "Дальше →",
    practice: "Начать практику",
    practiceSub:
      "Упражнения по словам и фразам урока. Результат идёт в прогресс курса.",
    premium: "Практика этого урока — в премиум-курсе",
    result: "Ваш лучший результат",
    right: "Верно!",
    wrong: "Не совсем.",
    missing: "Урок не найден",
  },
  ua: {
    back: "До курсу",
    stages: [
      "Слова",
      "Фрази",
      "Теорія",
      "Читання",
      "Аудіювання",
      "Граматика",
      "Практика",
    ],
    inLife: "У житті",
    showTr: "Показати переклад",
    hideTr: "Сховати переклад",
    showText: "Показати текст діалогу",
    hideText: "Сховати текст",
    listen: "Слухати діалог",
    listenHint:
      "Спершу послухайте, не дивлячись у текст, і дайте відповіді на запитання.",
    questions: "Запитання",
    next: "Далі →",
    practice: "Почати практику",
    practiceSub:
      "Вправи на слова й фрази уроку. Результат іде в прогрес курсу.",
    premium: "Практика цього уроку — у преміум-курсі",
    result: "Ваш найкращий результат",
    right: "Правильно!",
    wrong: "Не зовсім.",
    missing: "Урок не знайдено",
  },
};

const ICONS = ["🔤", "💬", "💡", "📖", "🎧", "🧩", "✍️"];

/** One lesson of the life course, in stages: words → phrases → theory → reading → listening → grammar → practice. */
export default function LifeLessonPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { progress, setLang } = useProgress();
  const course = useLifeCourse();
  const lang = progress.lang;
  const ui = UI[lang];
  const lesson = findLifeLesson(String(id));
  const unit = unitOfLesson(String(id));
  const scroll = useRef<ScrollView>(null);
  const [stage, setStage] = useState(0);
  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace("/course");

  if (!lesson || !unit) {
    return (
      <View style={[s.center, { backgroundColor: c.bg }]}>
        <Text style={{ color: c.ink, fontSize: 18 }}>{ui.missing}</Text>
        <Button onPress={() => router.replace("/course")}>{ui.back}</Button>
      </View>
    );
  }

  const stages = [
    true,
    lesson.phrases.length > 0,
    lesson.theory.length > 0,
    !!lesson.reading,
    !!lesson.dialog,
    !!lesson.grammar,
    true,
  ];
  const visible = stages.map((on, i) => (on ? i : -1)).filter((i) => i >= 0);
  const go = (i: number) => {
    setStage(i);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const nextStage = visible[visible.indexOf(stage) + 1];
  const index = unit.lessons.findIndex((l) => l.id === lesson.id);
  const pct = lessonPct(progress.completed, lesson.id);
  const canPractice = course.access || !!lesson.free;
  // A paid lesson shows its title and summary to everyone, its content only to a buyer.
  const locked = !lesson.free && !course.access;

  return (
    <ScrollView
      ref={scroll}
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={[
        s.body,
        { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 40 },
      ]}
    >
      <View style={s.top}>
        <Pressable onPress={goBack} hitSlop={10} accessibilityRole="button">
          <Text style={[s.back, { color: c.muted }]}>← {ui.back}</Text>
        </Pressable>
        <LangSwitch value={lang} onChange={setLang} />
      </View>

      <Text style={[s.kicker, { color: c.ochre }]}>
        {unit.title[lang]} · {index + 1}/{unit.lessons.length}
      </Text>
      <Text role="heading" aria-level={1} style={[s.title, { color: c.ink }]}>
        {lesson.title[lang]}
      </Text>
      <Text style={[s.sub, { color: c.muted }]}>{lesson.summary[lang]}</Text>

      {locked ? (
        course.ready && <CourseBuy lang={lang} />
      ) : (
        <>
          <View style={s.chips}>
            {visible.map((i, n) => {
              const on = i === stage;
              return (
                <Pressable
                  key={i}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  onPress={() => go(i)}
                  style={[
                    s.chip,
                    {
                      backgroundColor: on ? c.blue : c.surface,
                      borderColor: on ? c.blueEdge : c.line,
                    },
                  ]}
                >
                  <Text style={[s.chipText, { color: on ? c.onBlue : c.ink }]}>
                    {n + 1} {ICONS[i]} {ui.stages[i]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {stage === 0 &&
            lesson.words.map((w) => (
              <View
                key={w.ro}
                style={[
                  s.card,
                  { backgroundColor: c.surface, borderColor: c.line },
                ]}
              >
                <View style={s.wordRow}>
                  <SpeakButton text={w.ro} size={40} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[s.ro, { color: c.ink }]}>{w.ro}</Text>
                    <Text style={[s.say, { color: c.muted }]}>
                      [{reading(w.ro, lang)}]
                    </Text>
                    <Text style={[s.tr, { color: c.blue }]}>{w.tr[lang]}</Text>
                  </View>
                </View>
                {w.ex && (
                  <View style={[s.example, { backgroundColor: c.sunk }]}>
                    <SpeakButton text={w.ex.ro} size={32} slow />
                    <View style={{ flex: 1 }}>
                      <Text style={[s.exRo, { color: c.ink }]}>{w.ex.ro}</Text>
                      <Text style={[s.exTr, { color: c.muted }]}>
                        {w.ex.tr[lang]}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            ))}

          {stage === 1 &&
            lesson.phrases.map((p) => (
              <View
                key={p.ro}
                style={[
                  s.card,
                  { backgroundColor: c.surface, borderColor: c.line },
                ]}
              >
                <View style={s.wordRow}>
                  <SpeakButton text={p.ro} size={40} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[s.ro, { color: c.ink }]}>{p.ro}</Text>
                    <Text style={[s.say, { color: c.muted }]}>
                      [{reading(p.ro, lang)}]
                    </Text>
                    <Text style={[s.tr, { color: c.blue }]}>{p.tr[lang]}</Text>
                  </View>
                </View>
                {p.note && (
                  <Text style={[s.note, { color: c.muted }]}>
                    💡 {p.note[lang]}
                  </Text>
                )}
              </View>
            ))}

          {stage === 2 &&
            lesson.theory.map((t) => (
              <View
                key={t.title.ru}
                style={[
                  s.card,
                  { backgroundColor: c.surface, borderColor: c.line },
                ]}
              >
                <Text style={[s.h2, { color: c.ink }]}>{t.title[lang]}</Text>
                {t.body[lang].split("\n\n").map((para, i) => (
                  <RichText key={i}>{para}</RichText>
                ))}
                {t.tip && (
                  <View
                    style={[
                      s.tip,
                      { backgroundColor: c.ochreSoft, borderColor: c.ochre },
                    ]}
                  >
                    <Text style={[s.tipLabel, { color: c.ochreEdge }]}>
                      🧭 {ui.inLife}
                    </Text>
                    <RichText>{t.tip[lang]}</RichText>
                  </View>
                )}
              </View>
            ))}

          {stage === 3 && lesson.reading && (
            <Reading lang={lang} ui={ui} r={lesson.reading} />
          )}

          {stage === 4 && lesson.dialog && (
            <Dialog lang={lang} ui={ui} d={lesson.dialog} />
          )}

          {stage === 5 && lesson.grammar && (
            <View
              style={[
                s.card,
                { backgroundColor: c.surface, borderColor: c.line },
              ]}
            >
              <Text style={[s.h2, { color: c.ink }]}>
                {lesson.grammar.title[lang]}
              </Text>
              {lesson.grammar.body[lang].split("\n\n").map((para, i) => (
                <RichText key={i}>{para}</RichText>
              ))}
              {lesson.grammar.examples.map((e) => (
                <View
                  key={e.ro}
                  style={[s.example, { backgroundColor: c.sunk }]}
                >
                  <SpeakButton text={e.ro} size={32} />
                  <View style={{ flex: 1 }}>
                    <Text style={[s.exRo, { color: c.ink }]}>{e.ro}</Text>
                    <Text style={[s.exTr, { color: c.muted }]}>
                      {e.tr[lang]}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {stage === 6 && (
            <View
              style={[
                s.card,
                {
                  backgroundColor: c.surface,
                  borderColor: c.line,
                  alignItems: "center",
                },
              ]}
            >
              <Text style={{ fontSize: 44 }}>✍️</Text>
              <Text style={[s.h2, { color: c.ink, textAlign: "center" }]}>
                {canPractice ? ui.practice : ui.premium}
              </Text>
              <Text style={[s.sub, { color: c.muted, textAlign: "center" }]}>
                {lesson.practice.length} · {ui.practiceSub}
              </Text>
              {pct > 0 && (
                <Text style={[s.tr, { color: c.good }]}>
                  {ui.result}: {Math.round(pct)}%
                </Text>
              )}
              <Button
                tone="primary"
                style={{ alignSelf: "stretch" }}
                onPress={() =>
                  canPractice
                    ? router.push({
                        pathname: "/lesson/[id]",
                        params: { id: LIFE_PRACTICE + lesson.id },
                      })
                    : router.push("/course")
                }
              >
                {canPractice ? ui.practice : "🔒"}
              </Button>
            </View>
          )}

          {nextStage !== undefined && (
            <Button tone="primary" onPress={() => go(nextStage)}>
              {ui.next} {ui.stages[nextStage]}
            </Button>
          )}
        </>
      )}
    </ScrollView>
  );
}

type Ui = (typeof UI)["ru"];

function Reading({
  lang,
  ui,
  r,
}: {
  lang: Lang;
  ui: Ui;
  r: {
    title: { ru: string; ua: string };
    text: string;
    tr: { ru: string; ua: string };
    questions: LifeQuestion[];
  };
}) {
  const c = usePalette();
  const [tr, setTr] = useState(false);
  return (
    <>
      <View
        style={[s.card, { backgroundColor: c.surface, borderColor: c.line }]}
      >
        <View style={s.wordRow}>
          <Text style={[s.h2, { color: c.ink, flex: 1 }]}>{r.title[lang]}</Text>
          <SpeakButton text={r.text} size={40} />
          <SpeakButton text={r.text} size={40} slow />
        </View>
        {r.text.split("\n\n").map((p, i) => (
          <Text key={i} style={[s.readText, { color: c.ink }]}>
            {p}
          </Text>
        ))}
        <Pressable onPress={() => setTr(!tr)} accessibilityRole="button">
          <Text style={[s.link, { color: c.blue }]}>
            {tr ? ui.hideTr : ui.showTr}
          </Text>
        </Pressable>
        {tr &&
          r.tr[lang].split("\n\n").map((p, i) => (
            <Text key={i} style={[s.exTr, { color: c.muted }]}>
              {p}
            </Text>
          ))}
      </View>
      <Questions lang={lang} ui={ui} qs={r.questions} />
    </>
  );
}

function Dialog({
  lang,
  ui,
  d,
}: {
  lang: Lang;
  ui: Ui;
  d: {
    title: { ru: string; ua: string };
    lines: { who: string; ro: string; tr: { ru: string; ua: string } }[];
    questions: LifeQuestion[];
  };
}) {
  const c = usePalette();
  const [shown, setShown] = useState(false);
  const speakers = [...new Set(d.lines.map((l) => l.who))];
  const voiced = dialogVoices(d.lines);
  return (
    <>
      <View
        style={[s.card, { backgroundColor: c.surface, borderColor: c.line }]}
      >
        <Text style={[s.h2, { color: c.ink }]}>{d.title[lang]}</Text>
        <Text style={[s.exTr, { color: c.muted }]}>{ui.listenHint}</Text>
        <View style={s.wordRow}>
          <SpeakButton lines={voiced} size={48} />
          <SpeakButton lines={voiced} size={48} slow />
          <Text style={[s.tr, { color: c.ink, flex: 1 }]}>{ui.listen}</Text>
        </View>
        <Pressable onPress={() => setShown(!shown)} accessibilityRole="button">
          <Text style={[s.link, { color: c.blue }]}>
            {shown ? ui.hideText : ui.showText}
          </Text>
        </Pressable>
        {shown &&
          d.lines.map((l, i) => {
            const left = speakers.indexOf(l.who) % 2 === 0;
            return (
              <View
                key={i}
                style={[
                  s.bubble,
                  left
                    ? { alignSelf: "flex-start", backgroundColor: c.sunk }
                    : { alignSelf: "flex-end", backgroundColor: c.blueSoft },
                ]}
              >
                <Text style={[s.who, { color: c.ochre }]}>{l.who}</Text>
                <View style={s.wordRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.exRo, { color: c.ink }]}>{l.ro}</Text>
                    <Text style={[s.exTr, { color: c.muted }]}>
                      {l.tr[lang]}
                    </Text>
                  </View>
                  <SpeakButton text={l.ro} who={voiced[i].who} size={30} />
                </View>
              </View>
            );
          })}
      </View>
      <Questions lang={lang} ui={ui} qs={d.questions} />
    </>
  );
}

function Questions({
  lang,
  ui,
  qs,
}: {
  lang: Lang;
  ui: Ui;
  qs: LifeQuestion[];
}) {
  const c = usePalette();
  const [picked, setPicked] = useState<Record<number, number>>({});
  if (!qs.length) return null;
  return (
    <View style={[s.card, { backgroundColor: c.surface, borderColor: c.line }]}>
      <Text style={[s.h2, { color: c.ink }]}>❓ {ui.questions}</Text>
      {qs.map((q, qi) => {
        const p = picked[qi];
        const done = p !== undefined;
        return (
          <View key={qi} style={{ gap: 8 }}>
            <Text style={[s.q, { color: c.ink }]}>
              {qi + 1}. {q.q[lang]}
            </Text>
            {q.options.map((o, oi) => {
              const right = oi === q.correct;
              const mine = p === oi;
              const bg =
                done && right ? c.goodBg : done && mine ? c.badBg : c.bg;
              const border =
                done && right ? c.good : done && mine ? c.bad : c.line;
              return (
                <Pressable
                  key={oi}
                  disabled={done}
                  accessibilityRole="button"
                  onPress={() => setPicked({ ...picked, [qi]: oi })}
                  style={[
                    s.option,
                    { backgroundColor: bg, borderColor: border },
                  ]}
                >
                  <Text style={[s.optText, { color: c.ink }]}>{o[lang]}</Text>
                </Pressable>
              );
            })}
            {done && (
              <Text
                style={[s.exTr, { color: p === q.correct ? c.good : c.bad }]}
              >
                {p === q.correct ? ui.right : ui.wrong} {q.why?.[lang] ?? ""}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  body: {
    paddingHorizontal: 16,
    gap: 14,
    maxWidth: 760,
    width: "100%",
    alignSelf: "center",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 24,
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  back: { fontSize: 15, fontWeight: "700" },
  kicker: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  title: { fontSize: 27, fontWeight: "900" },
  sub: { fontSize: 15, lineHeight: 21 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 2,
    borderBottomWidth: 3,
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  chipText: { fontSize: 14, fontWeight: "800" },
  card: {
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  wordRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  ro: { fontSize: 19, fontWeight: "800" },
  say: { fontSize: 14, fontStyle: "italic" },
  tr: { fontSize: 16, fontWeight: "700" },
  example: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    padding: 10,
  },
  exRo: { fontSize: 15, fontWeight: "600" },
  exTr: { fontSize: 14, lineHeight: 20 },
  note: { fontSize: 14, lineHeight: 20 },
  h2: { fontSize: 19, fontWeight: "900" },
  tip: { borderWidth: 1.5, borderRadius: 12, padding: 12, gap: 6 },
  tipLabel: { fontSize: 13, fontWeight: "900", textTransform: "uppercase" },
  readText: { fontSize: 17, lineHeight: 26 },
  link: { fontSize: 15, fontWeight: "800" },
  bubble: { maxWidth: "88%", borderRadius: 14, padding: 10, gap: 4 },
  who: { fontSize: 12, fontWeight: "900" },
  q: { fontSize: 16, fontWeight: "700" },
  option: {
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  optText: { fontSize: 15 },
});
