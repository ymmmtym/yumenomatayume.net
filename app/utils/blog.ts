import type { FC } from 'hono/jsx'
import { isPublished, normalizeTags } from './blogMeta'

export interface BlogFrontmatter {
  title?: string
  description?: string
  pubDate?: string
  updatedDate?: string
  tags?: string[]
  heroImage?: string
  readingTime?: number
  draft?: boolean
}

export interface BlogModule {
  frontmatter?: BlogFrontmatter
  default?: FC
}

export interface BlogPost {
  path: string
  slug: string
  module: BlogModule
}

const modules = import.meta.glob<BlogModule>('../content/blog/*.{md,mdx}', { eager: true })

export function getBlogPosts(): BlogPost[] {
  return Object.entries(modules)
    .map(([path, module]) => ({
      path,
      slug: path.split('/').pop()?.replace(/\.(md|mdx)$/, '') ?? '',
      module,
    }))
    .filter(({ module }) => isPublished(module.frontmatter))
    .map((post) => ({
      ...post,
      module: post.module.frontmatter
        ? {
            ...post.module,
            frontmatter: {
              ...post.module.frontmatter,
              tags: normalizeTags(post.module.frontmatter.tags),
            },
          }
        : post.module,
    }))
}
