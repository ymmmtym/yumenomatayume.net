import { describe, expect, test } from 'bun:test'
import { hyperformFormAction, missingFieldNames } from './hyperform'

describe('hyperformFormAction', () => {
  test('accepts a hyperform custom URL', () => {
    expect(hyperformFormAction('https://hyperform.jp/api/gw2gB2pg')).toBe('https://hyperform.jp/api/gw2gB2pg')
  })

  test('trims surrounding whitespace', () => {
    expect(hyperformFormAction('  https://hyperform.jp/api/abc123\n')).toBe('https://hyperform.jp/api/abc123')
  })

  test('falls back when unset or blank', () => {
    expect(hyperformFormAction(undefined)).toBeNull()
    expect(hyperformFormAction('')).toBeNull()
    expect(hyperformFormAction('   ')).toBeNull()
  })

  test('rejects URLs outside hyperform.jp so a typo cannot leak submissions', () => {
    for (const url of [
      'https://example.com/api/abc123',
      'https://hyperform.jp.evil.example/api/abc123',
      'https://api.hyperform.jp/api/abc123',
      'http://hyperform.jp/api/abc123',
      'https://hyperform.jp/other/abc123',
      'javascript:alert(1)',
      'not a url'
    ]) {
      expect(hyperformFormAction(url)).toBeNull()
    }
  })
})

describe('missingFieldNames', () => {
  test('returns field names in index order', () => {
    const params = new URLSearchParams('missing_fields[1]=email&missing_fields[0]=name')
    expect(missingFieldNames(params)).toEqual(['name', 'email'])
  })

  test('ignores other query parameters', () => {
    const params = new URLSearchParams('utm_source=google&missing_fields[0]=message')
    expect(missingFieldNames(params)).toEqual(['message'])
  })

  test('returns an empty list when nothing is missing', () => {
    expect(missingFieldNames(new URLSearchParams(''))).toEqual([])
  })
})
