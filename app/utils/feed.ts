import type { BlogPost } from './blog'
import { resolvePostDate, resolvePubDate } from '../lib/dateUtils'

export const FEED_BASE_URL = 'https://yumenomatayume.net'
export const FEED_ITEM_LIMIT = 20

export interface FeedItem {
  slug: string
  title: string
  description: string
  date: Date
  published: Date
  tags: string[]
}

export function getFeedItems(posts: BlogPost[], limit = FEED_ITEM_LIMIT): FeedItem[] {
  return posts
    .flatMap(({ slug, module }) => {
      const { title = '', description = '', pubDate = '', updatedDate, tags = [] } = module.frontmatter ?? {}
      const date = resolvePostDate(pubDate, updatedDate)
      const published = resolvePubDate(pubDate, updatedDate)
      return date && published ? [{ slug, title, description, date, published, tags }] : []
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, limit)
}

function cdata(value: string): string {
  return `<![CDATA[${value.replaceAll(']]>', ']]]]><![CDATA[>')}]]>`
}

export function renderFeed(items: FeedItem[], baseUrl = FEED_BASE_URL): string {
  // リクエスト時刻を使うと RSS リーダーが常に更新ありと判定するため、最新記事の日付に固定する
  const lastBuildDate = (items[0]?.date ?? new Date()).toUTCString()

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>yumenomatayume</title>
    <description>SRE／インフラエンジニアが、自宅ラボと実務で検証したインフラ・クラウド・開発環境の知見を、手順と結果つきで公開する技術ブログです。</description>
    <link>${baseUrl}</link>
    <atom:link href="${baseUrl}/feed" rel="self" type="application/rss+xml"/>
    <language>ja</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    ${items.map(item => `
    <item>
      <title>${cdata(item.title)}</title>
      <description>${cdata(item.description)}</description>
      <link>${baseUrl}/blog/${item.slug}</link>
      <guid>${baseUrl}/blog/${item.slug}</guid>
      <pubDate>${item.published.toUTCString()}</pubDate>
      <atom:updated>${item.date.toISOString()}</atom:updated>${item.tags.map(tag => `
      <category>${cdata(tag)}</category>`).join('')}
    </item>`).join('')}
  </channel>
</rss>`
}
