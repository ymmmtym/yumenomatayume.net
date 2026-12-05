import { describe, expect, test } from 'bun:test'
import { countTags, isPublished, normalizeTag, normalizeTags } from './blogMeta'

describe('isPublished', () => {
  test('treats only draft: true as unpublished', () => {
    expect(isPublished(undefined)).toBe(true)
    expect(isPublished({})).toBe(true)
    expect(isPublished({ draft: false })).toBe(true)
    expect(isPublished({ draft: true })).toBe(false)
  })
})

describe('normalizeTag', () => {
  test('trims and lowercases tags', () => {
    expect(normalizeTag('  Cloudflare ')).toBe('cloudflare')
    expect(normalizeTag('AI')).toBe('ai')
  })
})

describe('normalizeTags', () => {
  test('deduplicates tags that only differ in case', () => {
    expect(normalizeTags(['AI', 'ai', ' CLI ', ''])).toEqual(['ai', 'cli'])
  })

  test('returns an empty array for missing tags', () => {
    expect(normalizeTags()).toEqual([])
  })
})

describe('countTags', () => {
  test('counts articles per tag', () => {
    expect(countTags([{ tags: ['ai', 'cli'] }, { tags: ['ai'] }, {}])).toEqual({ ai: 2, cli: 1 })
  })
})
