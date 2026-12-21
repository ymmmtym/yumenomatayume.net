import { describe, expect, test } from 'bun:test'
import type { BlogPost } from './blog'
import { FEED_ITEM_LIMIT, getFeedItems, renderFeed } from './feed'

function post(slug: string, frontmatter: Record<string, unknown>): BlogPost {
  return { path: `../content/blog/${slug}.md`, slug, module: { frontmatter } }
}

describe('getFeedItems', () => {
  test('sorts by the resolved date and keeps publication dates separate', () => {
    const items = getFeedItems([
      post('old', { title: 'Old', pubDate: '2024-01-01' }),
      post('updated', { title: 'Updated', pubDate: '2024-02-01', updatedDate: '2024-03-01' }),
      post('new', { title: 'New', pubDate: '2024-04-01' }),
    ])

    expect(items.map((item) => item.slug)).toEqual(['new', 'updated', 'old'])
    expect(items[1].date.toISOString()).toBe('2024-03-01T00:00:00.000Z')
    expect(items[1].published.toISOString()).toBe('2024-02-01T00:00:00.000Z')
  })

  test('skips posts without a valid date and defaults tags to an empty list', () => {
    const items = getFeedItems([
      post('invalid', { title: 'Invalid', pubDate: 'not-a-date' }),
      post('valid', { title: 'Valid', pubDate: '2024-01-01' }),
    ])

    expect(items.map((item) => item.slug)).toEqual(['valid'])
    expect(items[0].tags).toEqual([])
  })

  test('limits the number of items', () => {
    const posts = Array.from({ length: FEED_ITEM_LIMIT + 5 }, (_, index) =>
      post(`post-${index}`, { title: `Post ${index}`, pubDate: `2024-01-${String(index + 1).padStart(2, '0')}` })
    )

    expect(getFeedItems(posts)).toHaveLength(FEED_ITEM_LIMIT)
  })
})

describe('renderFeed', () => {
  const items = getFeedItems([
    post('first', { title: 'First', description: 'Desc', pubDate: '2024-01-01', tags: ['Cloudflare', 'TypeScript'] }),
    post('second', { title: 'Second', pubDate: '2024-05-01', updatedDate: '2024-06-01' }),
  ])

  test('fixes lastBuildDate to the latest post date instead of the request time', () => {
    const first = renderFeed(items)
    const second = renderFeed(items)
    const lastBuildDate = /<lastBuildDate>(.+)<\/lastBuildDate>/.exec(first)?.[1]

    expect(lastBuildDate).toBe('Sat, 01 Jun 2024 00:00:00 GMT')
    expect(second).toBe(first)
  })

  test('outputs article tags as categories', () => {
    const rss = renderFeed(items)

    expect(rss).toContain('<category><![CDATA[Cloudflare]]></category>')
    expect(rss).toContain('<category><![CDATA[TypeScript]]></category>')
    expect(rss.match(/<category>/g)).toHaveLength(2)
  })

  test('escapes CDATA terminators in text values', () => {
    const rss = renderFeed(getFeedItems([post('edge', { title: 'a ]]> b', pubDate: '2024-01-01' })]))

    expect(rss).toContain('<![CDATA[a ]]]]><![CDATA[> b]]>')
  })
})
