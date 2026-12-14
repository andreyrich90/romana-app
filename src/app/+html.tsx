import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/**
 * The HTML around every page of the static website build (web only, runs in Node at build
 * time). Title, description and canonical come per page from <Seo>; what is shared lives here.
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="ru">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="theme-color" content="#2446A8" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Română" />
        <meta property="og:image" content="https://limba-romana.com/og.png" />
        <meta property="og:locale" content="ru_RU" />
        <meta property="og:locale:alternate" content="uk_UA" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="icon" href="/favicon.ico" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'Română',
              alternateName: 'Румынский язык с нуля',
              url: 'https://limba-romana.com/',
              inLanguage: ['ru', 'uk'],
            }),
          }}
        />
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}
