import Head from 'expo-router/head';

const SITE = 'https://limba-romana.com';

type Props = {
  title: string;
  description?: string;
  /** The page's own path, for the canonical address: '/cards'. */
  path?: string;
  /** Pages with nothing for a search engine (a lesson, the account) stay out of the index. */
  noindex?: boolean;
};

/** Title, description and canonical address of a page on the website; nothing in the apps. */
export function Seo({ title, description, path, noindex }: Props) {
  return (
    <Head>
      <title>{title}</title>
      {description ? <meta name="description" content={description} /> : null}
      {description ? <meta property="og:description" content={description} /> : null}
      <meta property="og:title" content={title} />
      {path !== undefined ? <link rel="canonical" href={`${SITE}${path}`} /> : null}
      {path !== undefined ? <meta property="og:url" content={`${SITE}${path}`} /> : null}
      {noindex ? <meta name="robots" content="noindex" /> : null}
    </Head>
  );
}
