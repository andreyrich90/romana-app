import { usePathname } from 'expo-router';

import { findArticle } from '../content/articles';
import { findLifeLesson } from '../content/life';
import { findCard } from '../content/cards';
import { Seo } from './Seo';

const PAGES: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Румынский язык с нуля — два курса на русском и украинском | Română',
    description:
      'Учите румынский на русском или украинском: игровой курс с нуля до B2 с короткими уроками по 5 минут и премиум-курс по жизненным ситуациям в Румынии. Словарь, карточки и подготовка к гражданству.',
  },
  '/learn': {
    title: 'Игровой курс румынского с нуля до B2 — уроки по 5 минут | Română',
    description:
      'Курс румынского языка с нуля до B2 на русском или украинском: 131 короткий урок, произношение, очки и серии дней. Уровни A0–A2 бесплатно.',
  },
  '/cards': {
    title: 'Румынские слова и фразы на каждый день — карточки | Română',
    description:
      'Карточки с румынскими словами и фразами для жизни в Румынии: врач, документы, банк, работа, аренда, магазин, транспорт. С переводом на русский и украинский и произношением.',
  },
  '/citizenship': {
    title: 'Присяга и интервью на гражданство Румынии — подготовка | Română',
    description:
      'Текст присяги, первый куплет гимна, вопросы о государстве, истории и географии Румынии и фразы для интервью на гражданство — с переводом и произношением.',
  },
  '/premium': {
    title: 'Română Premium — все уроки румынского до B2',
    description: 'Premium открывает уровни B1–B2, все карточки, безлимитную практику и подготовку к присяге на гражданство Румынии.',
  },
  '/words': {
    title: 'Словарь румынского языка курса | Română',
    description: 'Все слова курса румынского языка с переводом на русский и украинский.',
  },
  '/blog': {
    title: 'Статьи о румынском языке — как учить, фразы, гражданство | Română',
    description:
      'Статьи о румынском языке на русском и украинском: как выучить румынский с нуля, алфавит и произношение, нужные фразы для жизни в Румынии, подготовка к гражданству.',
  },
  '/course': {
    title: 'Премиум-курс румынского языка — уроки по ситуациям и тесты | Română',
    description:
      'Курс румынского для жизни в Румынии на русском и украинском: знакомство, учреждения, работа, врач, жильё. Слова с озвучкой, диалоги, чтение, грамматика и тесты.',
  },
  '/privacy': { title: 'Политика конфиденциальности | Română', description: 'Как Română обращается с вашими данными.' },
};

/** Pages a search engine should not index: lessons, the account, partner and service screens. */
const HIDDEN = /^\/(lesson|account|profile|partner|welcome|auth-callback|delete-account|r)(\/|$)/;

/** Title, description and canonical address for the page being shown, on the website only. */
export function RouteSeo() {
  const path = usePathname() || '/';
  const card = path.startsWith('/card/') ? findCard(decodeURIComponent(path.slice(6))) : undefined;
  if (card) {
    const text = `${card.ro} — ${card.tr.ru}. ${card.meaning.ru}`;
    return (
      <Seo
        title={`${card.ro} — ${card.tr.ru} по-румынски | Română`}
        description={text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text}
        path={`/card/${card.id}`}
      />
    );
  }
  const article = path.startsWith('/blog/') ? findArticle(decodeURIComponent(path.slice(6))) : undefined;
  if (article) return <Seo title={`${article.title} | Română`} description={article.description} path={`/blog/${article.slug}`} />;
  const life = path.startsWith('/course/') ? findLifeLesson(decodeURIComponent(path.slice(8))) : undefined;
  if (life) {
    return (
      <Seo
        title={`${life.title.ru} — премиум-курс румынского | Română`}
        description={life.summary.ru}
        path={`/course/${life.id}`}
      />
    );
  }
  const page = PAGES[path];
  if (page) return <Seo title={page.title} description={page.description} path={path} />;
  return <Seo title="Română — румынский язык" noindex={HIDDEN.test(path) || !path.startsWith('/')} />;
}
