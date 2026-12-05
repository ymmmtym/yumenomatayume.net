export interface ExternalPost {
  title: string
  link: string
  pubDate: string
  source: string
  icon: string
}

export const LOCAL_SOURCE = '個人ブログ'

function byDateDesc(a: ExternalPost, b: ExternalPost): number {
  const aTime = Date.parse(a.pubDate)
  const bTime = Date.parse(b.pubDate)
  return (Number.isFinite(bTime) ? bTime : 0) - (Number.isFinite(aTime) ? aTime : 0)
}

/**
 * 自ブログを優先しつつ外部フィードを補助的に混ぜる。
 * - 外部ソースは 1 ソースあたり externalSourceLimit 件まで
 * - 自ブログは 2 件ごとに外部を 1 件挟み、同一ソースが 3 件以上連続しないようにする
 */
export function mergeAndSortPosts(
  localPosts: ExternalPost[],
  externalPosts: ExternalPost[],
  maxPosts: number,
  externalSourceLimit = 2,
): ExternalPost[] {
  const local = [...localPosts].sort(byDateDesc)
  const seen = new Map<string, number>()
  const external = [...externalPosts].sort(byDateDesc).filter((post) => {
    const count = seen.get(post.source) ?? 0
    if (count >= externalSourceLimit) return false
    seen.set(post.source, count + 1)
    return true
  })

  const localQuota = Math.max(1, Math.ceil(maxPosts * 0.6))
  const primary = local.slice(0, localQuota)
  const secondary = local.slice(localQuota)

  const result: ExternalPost[] = []
  let primaryIndex = 0
  let externalIndex = 0
  let secondaryIndex = 0

  while (result.length < maxPosts) {
    if (primaryIndex < primary.length) {
      result.push(primary[primaryIndex++])
      if (primaryIndex % 2 === 0 && externalIndex < external.length && result.length < maxPosts) {
        result.push(external[externalIndex++])
      }
      continue
    }
    if (externalIndex < external.length) {
      result.push(external[externalIndex++])
      continue
    }
    if (secondaryIndex < secondary.length) {
      result.push(secondary[secondaryIndex++])
      continue
    }
    break
  }

  return result
}
