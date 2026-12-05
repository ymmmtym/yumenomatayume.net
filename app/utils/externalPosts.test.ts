import { describe, expect, test } from 'bun:test'
import { mergeAndSortPosts, type ExternalPost } from './externalPosts'

function post(source: string, title: string, pubDate: string): ExternalPost {
  return { source, title, pubDate, link: `https://example.com/${title}`, icon: '' }
}

function longestRun(posts: ExternalPost[]): number {
  let longest = 0
  let current = 0
  let previous = ''
  for (const item of posts) {
    current = item.source === previous ? current + 1 : 1
    previous = item.source
    longest = Math.max(longest, current)
  }
  return longest
}

describe('mergeAndSortPosts', () => {
  const local = Array.from({ length: 10 }, (_, index) =>
    post('個人ブログ', `local-${index}`, `2026-11-${String(20 - index).padStart(2, '0')}`)
  )
  const external = [
    post('Zenn', 'zenn-1', '2026-12-05'),
    post('Zenn', 'zenn-2', '2026-12-04'),
    post('Zenn', 'zenn-3', '2026-12-03'),
    post('Qiita', 'qiita-1', '2026-12-02'),
    post('Qiita', 'qiita-2', '2026-12-01'),
    post('Qiita', 'qiita-3', '2026-11-30'),
    post('はてな', 'hatena-1', '2026-11-29'),
  ]

  test('limits each external source and keeps the own blog first', () => {
    const merged = mergeAndSortPosts(local, external, 10)

    expect(merged).toHaveLength(10)
    expect(merged[0].source).toBe('個人ブログ')
    expect(merged.filter((item) => item.source === 'Zenn')).toHaveLength(2)
    expect(merged.filter((item) => item.source === 'Qiita')).toHaveLength(2)
    expect(merged.filter((item) => item.source === '個人ブログ').length).toBeGreaterThanOrEqual(5)
  })

  test('never places three posts from the same source in a row', () => {
    expect(longestRun(mergeAndSortPosts(local, external, 10))).toBeLessThan(3)
  })

  test('works when the own blog has fewer posts than the quota', () => {
    const merged = mergeAndSortPosts(local.slice(0, 2), external, 6)

    expect(merged).toHaveLength(6)
    expect(longestRun(merged)).toBeLessThan(3)
    expect(merged.filter((item) => item.source === 'Zenn')).toHaveLength(2)
  })

  test('works when there are no external posts', () => {
    const merged = mergeAndSortPosts(local, [], 5)

    expect(merged.map((item) => item.title)).toEqual(['local-0', 'local-1', 'local-2', 'local-3', 'local-4'])
  })
})
