import { formatDate, getUpdateStatus } from '../lib/dateUtils'

export interface PostCardData {
  slug: string
  title: string
  description: string
  pubDate: string
  updatedDate?: string
  tags: string[]
  heroImage?: string
  readingTime?: number
}

interface PostCardProps {
  post: PostCardData
  tagCounts?: Record<string, number>
}

export function PostCard({ post, tagCounts = {} }: PostCardProps) {
  const { showUpdated, isRecent } = getUpdateStatus(post.pubDate, post.updatedDate)

  return (
    <article class="relative overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-brand-500/50">
      <a href={`/blog/${post.slug}`} class="absolute inset-0 z-0" aria-label={post.title}></a>
      {post.heroImage && (
        <img src={post.heroImage} alt={post.title} class="h-48 w-full object-cover" />
      )}
      <div class="p-6">
        <h2 class="mb-2 text-xl font-bold text-gray-900 dark:text-gray-100">{post.title}</h2>
        <p class="mb-3 line-clamp-3 text-sm text-gray-600 dark:text-gray-400">{post.description}</p>
      </div>
      <div class="px-6 pb-6">
        <div class="mb-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-500">
          <time>{formatDate(post.pubDate)}</time>
          {showUpdated && (
            <>
              <span class="mx-1">(更新: <time>{formatDate(post.updatedDate ?? '')}</time>)</span>
              {isRecent && (
                <span class="ml-1 inline-flex items-center rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  最近更新
                </span>
              )}
            </>
          )}
          {post.readingTime != null && (
            <span class="text-xs text-gray-500 dark:text-gray-500">
              📖 {post.readingTime >= 1 ? `約${post.readingTime}分で読めます` : '1分未満で読めます'}
            </span>
          )}
        </div>
        {post.tags.length > 0 && (
          <div class="mt-3 flex flex-wrap gap-1">
            {post.tags.slice(0, 3).map((tag) => {
              const href = `/blog/tag/${encodeURIComponent(tag)}`
              // 記事1件だけのタグページは noindex のため、カードからはリンクしない
              return (tagCounts[tag] ?? 0) >= 2 ? (
                <a href={href} class="relative z-10 rounded bg-gray-100 px-2 py-1 text-xs text-gray-700 transition-colors hover:bg-brand-100 hover:text-brand-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-brand-500/15 dark:hover:text-brand-300">{tag}</a>
              ) : (
                <span class="rounded bg-gray-100 px-2 py-1 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300">{tag}</span>
              )
            })}
          </div>
        )}
      </div>
    </article>
  )
}
