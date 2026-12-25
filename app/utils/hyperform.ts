// HyperForm のフォーム送信先は https://hyperform.jp/api/{id} 形式のカスタムURLです。
// 設定ミスで個人情報を別オリジンへ送らないよう、hyperform.jp の /api/ 配下だけを許可します。
const HYPERFORM_ORIGIN = 'https://hyperform.jp'

export function hyperformFormAction(configuredUrl: string | undefined): string | null {
  const value = configuredUrl?.trim()
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.origin !== HYPERFORM_ORIGIN) return null
    if (!url.pathname.startsWith('/api/')) return null
    return url.toString()
  } catch {
    return null
  }
}

// 送信内容が不正と判定された場合、HyperForm は ?missing_fields[0]=email の形式で
// 不足していた項目名を付けてリダイレクトしてきます。
const MISSING_FIELD_PATTERN = /^missing_fields\[(\d+)\]$/

export function missingFieldNames(params: URLSearchParams): string[] {
  const found: { index: number; name: string }[] = []
  for (const [key, value] of params) {
    const match = MISSING_FIELD_PATTERN.exec(key)
    if (match) found.push({ index: Number(match[1]), name: value })
  }
  return found.sort((a, b) => a.index - b.index).map((entry) => entry.name)
}
