export interface DraftableFrontmatter {
  draft?: boolean
}

export function isPublished(frontmatter?: DraftableFrontmatter): boolean {
  return frontmatter?.draft !== true
}

/** タグは小文字に正規化して同一概念のページ分裂を防ぐ */
export function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase()
}

export function normalizeTags(tags?: string[]): string[] {
  if (!tags) return []
  return [...new Set(tags.map(normalizeTag).filter(Boolean))]
}

export function countTags(posts: Array<{ tags?: string[] }>): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const post of posts) {
    for (const tag of post.tags ?? []) {
      counts[tag] = (counts[tag] ?? 0) + 1
    }
  }
  return counts
}
