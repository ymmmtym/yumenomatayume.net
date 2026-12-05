import { createRoute } from 'honox/factory'
import { PostCard, type PostCardData } from '../../components/PostCard'
import { FEATURED_SLUGS } from '../../data/featuredPosts'
import { getBlogPosts } from '../../utils/blog'
import { countTags } from '../../utils/blogMeta'

const VISIBLE_LIMIT = 24

export default createRoute(async (c) => {
  const posts: PostCardData[] = getBlogPosts().map(({ slug, module }) => {
    const { title = '', description = '', pubDate = '', updatedDate, tags = [], heroImage = '', readingTime } = module.frontmatter ?? {}
    return { slug, title, description, pubDate, updatedDate, tags, heroImage, readingTime }
  }).sort((a, b) =>
    new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  )

  const tagCounts = countTags(posts)
  // 記事1件だけのタグページは noindex なので、索引には2件以上のタグだけ出す
  const allTags = Object.entries(tagCounts)
    .filter(([, count]) => count >= 2)
    .map(([tag]) => tag)
    .sort()

  const featuredPosts = FEATURED_SLUGS
    .map((slug) => posts.find((post) => post.slug === slug))
    .filter((post): post is PostCardData => post !== undefined)

  const visiblePosts = posts.slice(0, VISIBLE_LIMIT)
  const remainingPosts = posts.slice(VISIBLE_LIMIT)

  return c.render(
    <main id="main" class="mx-auto max-w-6xl px-4 py-10">
      <div class="mb-8">
        <h1 class="text-4xl font-extrabold tracking-tight">Blog</h1>
        <p class="mt-2 text-lg text-gray-500 dark:text-gray-400">{posts.length}件の記事</p>
      </div>

      {featuredPosts.length > 0 && (
        <section class="mb-12">
          <h2 class="mb-6 text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-50">注目記事</h2>
          <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredPosts.map((post) => <PostCard post={post} tagCounts={tagCounts} key={post.slug} />)}
          </div>
        </section>
      )}

      {allTags.length > 0 && (
        <details class="mb-10 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/60">
          <summary class="cursor-pointer text-sm font-semibold text-gray-700 transition-colors hover:text-brand-600 dark:text-gray-300 dark:hover:text-brand-300">タグ一覧を表示 ({allTags.length}個)</summary>
          <div class="mt-3 flex flex-wrap gap-2">
            {allTags.map(tag => (
              <a href={`/blog/tag/${encodeURIComponent(tag)}`} class="rounded-full bg-white px-3 py-1 text-sm text-gray-800 shadow-sm transition-colors hover:bg-brand-50 hover:text-brand-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-brand-500/15 dark:hover:text-brand-300">{tag}</a>
            ))}
          </div>
        </details>
      )}

      <section>
        <h2 class="mb-6 text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-50">新着記事</h2>
        <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visiblePosts.map((post) => <PostCard post={post} tagCounts={tagCounts} key={post.slug} />)}
        </div>
      </section>

      {remainingPosts.length > 0 && (
        <details class="mt-10 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/60">
          <summary class="cursor-pointer text-sm font-semibold text-gray-700 transition-colors hover:text-brand-600 dark:text-gray-300 dark:hover:text-brand-300">
            すべての記事を表示（残り{remainingPosts.length}件）
          </summary>
          <div class="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {remainingPosts.map((post) => <PostCard post={post} tagCounts={tagCounts} key={post.slug} />)}
          </div>
        </details>
      )}
    </main>,
    { title: 'Blog', description: 'SRE／インフラエンジニアが、自宅ラボと実務で検証したインフラ・クラウド・開発環境の知見を、手順と結果つきで公開する技術ブログです。' }
  )
})
