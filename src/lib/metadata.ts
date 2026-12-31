import type { Metadata } from 'next'

export const siteTitle = 'Tramalfadore Blog'

export function pageMetadata(title: string, description: string, publishedTime?: string): Metadata {
  return {
    title: `${title} | ${siteTitle}`,
    description,
    openGraph: {
      title,
      description,
      siteName: siteTitle,
      ...(publishedTime ? { type: 'article', publishedTime } : { type: 'website' }),
    },
    twitter: {
      card: 'summary',
      creator: '@mrjimmy410',
      title,
      description,
    },
  }
}
