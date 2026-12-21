import { createRoute } from 'honox/factory'
import { getBlogPosts } from '../utils/blog'
import { getFeedItems, renderFeed } from '../utils/feed'

export default createRoute(async (c) => {
  const rss = renderFeed(getFeedItems(getBlogPosts()))

  return c.text(rss, 200, {
    'Content-Type': 'application/rss+xml; charset=utf-8',
    'Cache-Control': 'public, max-age=600'
  })
})
