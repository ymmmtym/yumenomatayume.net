import { createRoute } from 'honox/factory'
import { TableOfContents } from '../../components/TableOfContents'
import { LinkCard } from '../../components/LinkCard'
import { getBlogPosts } from '../../utils/blog'
import { countTags } from '../../utils/blogMeta'
import { formatDate, getUpdateStatus } from '../../lib/dateUtils'

export default createRoute(async (c) => {
  const slug = c.req.param('slug')
  const module = getBlogPosts().find((post) => post.slug === slug)?.module

  if (!module) return c.notFound()
  
  const { frontmatter = {}, default: Content } = module
  if (!Content) return c.notFound()
  
  const allPosts = getBlogPosts()
    .map(({ slug: postSlug, module: postModule }) => {
      const { title = '', description = '', pubDate = '', tags = [], heroImage = '' } = postModule.frontmatter ?? {}
      return { slug: postSlug, title, description, pubDate, tags, heroImage }
    })
    .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime())
  
  const tagCounts = countTags(allPosts)
  const currentIndex = allPosts.findIndex(post => post.slug === slug)
  const nextPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null
  const prevPost = currentIndex < allPosts.length - 1 ? allPosts[currentIndex + 1] : null
  
  const relatedPosts = allPosts
    .filter(post => 
      post.slug !== slug && 
      post.tags?.some((tag: string) => frontmatter.tags?.includes(tag))
    )
    .slice(0, 3)
  
  const hashtags = frontmatter.tags ? frontmatter.tags.map((tag: string) => `#${tag}`).join(' ') : ''
  const tweetText = `${frontmatter.title} ${hashtags}`
  
  return c.render(
    <>
      <script dangerouslySetInnerHTML={{__html: `
        document.addEventListener('keydown', (e) => {
          if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
          if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
          if (e.key === 'h') {
            if (${prevPost ? `'${prevPost.slug}'` : 'null'}) {
              window.location.href = '/blog/${prevPost?.slug}';
            } else {
              window.history.back();
            }
          } else if (e.key === 'l') {
            if (${nextPost ? `'${nextPost.slug}'` : 'null'}) {
              window.location.href = '/blog/${nextPost?.slug}';
            } else {
              window.history.forward();
            }
          }
        });
        
        // 見出しアンカーリンク機能を初期化
        document.addEventListener('DOMContentLoaded', () => {
          // h2, h3見出しを取得
          const headings = document.querySelectorAll('.prose h2, .prose h3');
          const usedIds = new Set();
          
          headings.forEach((heading) => {
            const text = heading.textContent || '';
            let id = text
              .toLowerCase()
              .replace(/[^\\w\\u3040-\\u309F\\u30A0-\\u30FF\\u4E00-\\u9FAF\\s-]/g, '')
              .replace(/\\s+/g, '-')
              .replace(/-+/g, '-')
              .replace(/^-|-$/g, '');
            
            // 重複IDの場合は連番を付与
            let counter = 1;
            let uniqueId = id;
            while (usedIds.has(uniqueId)) {
              uniqueId = id + '-' + counter;
              counter++;
            }
            usedIds.add(uniqueId);
            
            // IDを設定
            heading.id = uniqueId;
            
            // アンカーリンクボタンを追加
            const anchorLink = document.createElement('a');
            anchorLink.href = '#' + uniqueId;
            anchorLink.className = 'anchor-link';
            
            // 見出しレベルに応じて#の数を変更
            const level = parseInt(heading.tagName.charAt(1));
            anchorLink.innerHTML = '#'.repeat(level);
            
            anchorLink.setAttribute('aria-label', text + 'へのリンク');
            
            // コピー機能
            function copyAnchorLink(e) {
              e.preventDefault();
              e.stopPropagation();
              
              // URLを更新
              const url = new URL(window.location.href);
              url.hash = uniqueId;
              window.history.pushState({}, '', url.toString());
              
              // スムーススクロール
              heading.scrollIntoView({ behavior: 'smooth' });
              
              // URLをクリップボードにコピー
              navigator.clipboard.writeText(url.toString()).then(() => {
                // コピー完了の視覚的フィードバック
                const tooltip = document.createElement('div');
                tooltip.textContent = 'Copied!';
                tooltip.style.cssText = 'position:absolute;top:50%;left:100%;transform:translateY(-50%);margin-left:12px;background:rgba(16,185,129,0.9);color:white;padding:6px 12px;border-radius:6px;font-size:14px;white-space:nowrap;backdrop-filter:blur(4px);opacity:0;transition:opacity 0.3s ease-in-out;z-index:1000;';
                heading.appendChild(tooltip);
                
                // アニメーション開始
                setTimeout(() => {
                  tooltip.style.opacity = '1';
                }, 10);
                
                // 1秒後にツールチップを削除
                setTimeout(() => {
                  tooltip.style.opacity = '0';
                  setTimeout(() => tooltip.remove(), 300);
                }, 1000);
              }).catch(() => {
                console.log('クリップボードへのコピーに失敗しました');
              });
            }
            
            // #アイコンクリック時の処理
            anchorLink.addEventListener('click', copyAnchorLink);
            
            // 見出し全体クリック時の処理
            heading.addEventListener('click', copyAnchorLink);
            heading.style.cursor = 'pointer';
            
            // 見出しにアンカーリンクを追加
            heading.style.position = 'relative';
            heading.appendChild(anchorLink);
          });
          
          // ページ読み込み時にアンカーがある場合はスクロール
          if (window.location.hash) {
            const targetId = window.location.hash.slice(1);
            const targetElement = document.getElementById(targetId);
            if (targetElement) {
              setTimeout(() => {
                targetElement.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }
          }
        });
      `}} />
      <div class="fixed top-20 right-2 md:top-24 md:right-4 z-50 flex flex-col gap-2">
        <button onclick={`navigator.clipboard.writeText('https://yumenomatayume.net/blog/${slug}'); const t=document.createElement('div'); t.textContent='Copied!'; t.style.cssText='position:absolute;bottom:100%;left:50%;transform:translateX(-50%);margin-bottom:8px;background:#10b981;color:white;padding:6px 12px;border-radius:6px;font-size:14px;white-space:nowrap;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1),0 2px 4px -1px rgba(0,0,0,0.06);z-index:1000;opacity:0;transition:opacity 0.3s ease-in-out;'; this.appendChild(t); setTimeout(() => t.style.opacity='1', 10); setTimeout(() => { t.style.opacity='0'; setTimeout(() => t.remove(), 300); }, 1000)`} class="flex items-center justify-center w-9 h-9 md:w-12 md:h-12 rounded-full border border-gray-200 bg-white shadow-sm hover:scale-110 hover:border-brand-400 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900/80 dark:hover:border-brand-500/60 transition-all cursor-pointer relative" title="URLをコピー">
          <span class="text-base md:text-xl">🔗</span>
        </button>
        <a href={`https://twitter.com/intent/tweet?url=https://yumenomatayume.net/blog/${slug}&text=${encodeURIComponent(tweetText)}`} target="_blank" rel="noopener noreferrer" class="flex items-center justify-center w-9 h-9 md:w-12 md:h-12 rounded-full border border-gray-200 bg-white shadow-sm hover:scale-110 hover:border-brand-400 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900/80 dark:hover:border-brand-500/60 transition-all" title="Xでシェア">
          <span class="text-base md:text-xl">𝕏</span>
        </a>
        <a href={`https://www.facebook.com/sharer/sharer.php?u=https://yumenomatayume.net/blog/${slug}`} target="_blank" rel="noopener noreferrer" class="flex items-center justify-center w-9 h-9 md:w-12 md:h-12 rounded-full border border-gray-200 bg-white shadow-sm hover:scale-110 hover:border-brand-400 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900/80 dark:hover:border-brand-500/60 transition-all" title="Facebookでシェア">
          <span class="text-base md:text-xl">📘</span>
        </a>
        <a href={`https://b.hatena.ne.jp/entry/https://yumenomatayume.net/blog/${slug}`} target="_blank" rel="noopener noreferrer" class="flex items-center justify-center w-9 h-9 md:w-12 md:h-12 rounded-full border border-gray-200 bg-white shadow-sm hover:scale-110 hover:border-brand-400 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900/80 dark:hover:border-brand-500/60 transition-all" title="はてブに追加">
          <span class="text-base md:text-xl">📖</span>
        </a>
        <a href={`https://raindrop.io/add?link=https://yumenomatayume.net/blog/${slug}&title=${encodeURIComponent(frontmatter.title ?? '')}`} target="_blank" rel="noopener noreferrer" class="flex items-center justify-center w-9 h-9 md:w-12 md:h-12 rounded-full border border-gray-200 bg-white shadow-sm hover:scale-110 hover:border-brand-400 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900/80 dark:hover:border-brand-500/60 transition-all" title="Raindropに保存">
          <span class="text-base md:text-xl">☁️</span>
        </a>
      </div>
      <div class="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 lg:flex-row">
        <aside class="hidden w-64 flex-shrink-0" aria-label="目次">
          <TableOfContents />
        </aside>
        <main id="main" class="flex-1 min-w-0 max-w-3xl mx-auto">
      <article>
        {frontmatter.heroImage && (
          <div class="mb-8">
            <img 
              src={frontmatter.heroImage} 
              alt={frontmatter.title}
              class="h-64 w-full rounded-xl object-cover shadow-sm"
            />
          </div>
        )}
        <header class="mb-10 border-b border-gray-200 pb-6 dark:border-gray-800">
          <h1 class="mb-4 text-4xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">{frontmatter.title}</h1>
          <div class="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
            <time>{formatDate(frontmatter.pubDate ?? '')}</time>
            {(() => {
              const { showUpdated, isRecent } = getUpdateStatus(frontmatter.pubDate ?? '', frontmatter.updatedDate)
              if (!showUpdated) return null
              return (
                <>
                  <span>(更新: <time>{formatDate(frontmatter.updatedDate ?? '')}</time>)</span>
                  {isRecent && (
                    <span class="inline-flex items-center rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                      最近更新
                    </span>
                  )}
                </>
              )
            })()}
            {frontmatter.readingTime != null && (
              <span>
                📖 {frontmatter.readingTime >= 1 ? `約${frontmatter.readingTime}分で読めます` : '1分未満で読めます'}
              </span>
            )}
          </div>
          {frontmatter.tags && (
            <div class="mt-4 flex flex-wrap gap-2">
              {frontmatter.tags.map((tag: string) => (tagCounts[tag] ?? 0) >= 2 ? (
                <a href={`/blog/tag/${encodeURIComponent(tag)}`} class="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 no-underline transition-colors hover:bg-brand-100 hover:text-brand-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-brand-500/15 dark:hover:text-brand-300">{tag}</a>
              ) : (
                <span class="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300">{tag}</span>
              ))}
            </div>
          )}
        </header>
        <div class="prose dark:prose-invert max-w-none text-gray-800 dark:text-gray-200">
          <Content components={{ LinkCard }} />
        </div>
      </article>

      {(prevPost || nextPost) && (
        <nav class="mt-12 border-t border-gray-200 pt-8 dark:border-gray-800" aria-label="記事ナビゲーション">
          <div class="flex justify-between gap-4">
            {prevPost ? (
              <a href={`/blog/${prevPost.slug}`} class="flex-1 rounded-xl border border-gray-200 bg-white p-4 no-underline shadow-sm transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-brand-500/50">
                <div class="mb-1 text-sm text-gray-500 dark:text-gray-400">← 前の記事</div>
                <div class="font-bold text-gray-900 dark:text-gray-100">{prevPost.title}</div>
              </a>
            ) : <div class="flex-1"></div>}
            {nextPost ? (
              <a href={`/blog/${nextPost.slug}`} class="flex-1 rounded-xl border border-gray-200 bg-white p-4 text-right no-underline shadow-sm transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-brand-500/50">
                <div class="mb-1 text-sm text-gray-500 dark:text-gray-400">次の記事 →</div>
                <div class="font-bold text-gray-900 dark:text-gray-100">{nextPost.title}</div>
              </a>
            ) : <div class="flex-1"></div>}
          </div>
        </nav>
      )}

      {relatedPosts.length > 0 && (
        <section class="mt-12 border-t border-gray-200 pt-8 dark:border-gray-800">
          <h2 class="mb-6 text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-50">関連記事</h2>
          <div class="grid grid-cols-1 gap-4">
            {relatedPosts.map(post => (
              <a href={`/blog/${post.slug}`} class="block rounded-xl border border-gray-200 bg-white p-4 no-underline shadow-sm transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-brand-500/50">
                <p class="mb-2 text-lg font-bold text-gray-900 dark:text-gray-100">{post.title}</p>
                <p class="line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{post.description}</p>
                <time class="mt-2 block text-xs text-gray-500 dark:text-gray-500">{formatDate(post.pubDate)}</time>
              </a>
            ))}
          </div>
        </section>
      )}
    </main>
    </div>
    </>,
    {
      title: frontmatter.title,
      description: frontmatter.description,
      heroImage: frontmatter.heroImage,
      article: {
        pubDate: frontmatter.pubDate,
        updatedDate: frontmatter.updatedDate,
        tags: frontmatter.tags,
      },
    }
  )
})
