import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import Avatar from '../common/Avatar.tsx'
import { getPosts } from '../../services/postService.ts'
import type { Post } from '../../types/post.ts'
import { postTypeLabels, postTypes } from '../../utils/postTypes.ts'
import {
  CompassIcon,
  MessageCircleIcon,
  ShieldCheckIcon,
} from './icons.tsx'

const RECENT_LIMIT = 4

const cardClasses =
  'rounded-2xl border border-brand-border/70 bg-white/70 p-4'

const focusClasses =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

export default function RightSidebar() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const onFeed = location.pathname === '/'
  const activeType = onFeed ? searchParams.get('type') : null

  const [recentPosts, setRecentPosts] = useState<Post[]>([])
  const [isLoadingRecent, setIsLoadingRecent] = useState(true)

  useEffect(() => {
    let ignore = false

    getPosts({ page: 1, limit: RECENT_LIMIT })
      .then((data) => {
        if (!ignore) {
          setRecentPosts(data.posts)
        }
      })
      .catch(() => {
        if (!ignore) {
          setRecentPosts([])
        }
      })
      .finally(() => {
        if (!ignore) {
          setIsLoadingRecent(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [])

  return (
    <aside aria-label="Community discovery" className="hidden lg:block">
      <div className="sticky top-6 flex max-h-[calc(100vh-4rem)] flex-col gap-4 overflow-y-auto pb-4">
        <section className={cardClasses}>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <CompassIcon className="h-4 w-4 text-brand" />
            Explore topics
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/"
              aria-current={onFeed && !activeType ? 'true' : undefined}
              className={`rounded-full px-3 py-1 text-xs font-medium ring-1 transition-colors ${focusClasses} ${
                onFeed && !activeType
                  ? 'bg-brand text-white ring-brand'
                  : 'bg-canvas text-ink/70 ring-brand-border hover:bg-teal-50 hover:text-brand'
              }`}
            >
              All posts
            </Link>
            {postTypes.map((type) => {
              const isActive = onFeed && activeType === type

              return (
                <Link
                  key={type}
                  to={`/?type=${type}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`rounded-full px-3 py-1 text-xs font-medium ring-1 transition-colors ${focusClasses} ${
                    isActive
                      ? 'bg-brand text-white ring-brand'
                      : 'bg-canvas text-ink/70 ring-brand-border hover:bg-teal-50 hover:text-brand'
                  }`}
                >
                  {postTypeLabels[type]}
                </Link>
              )
            })}
          </div>
        </section>

        <section className={cardClasses}>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <MessageCircleIcon className="h-4 w-4 text-brand" />
            Recent discussions
          </h2>

          {isLoadingRecent ? (
            <p className="mt-3 text-sm text-slate-500">Loading…</p>
          ) : recentPosts.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              No discussions yet. Start the first one.
            </p>
          ) : (
            <ul className="mt-1 divide-y divide-brand-border/70">
              {recentPosts.map((post) => (
                <li key={post.id}>
                  <Link
                    to={`/#post-${post.id}`}
                    className={`group block py-3 ${focusClasses}`}
                  >
                    <span className="text-[11px] font-medium tracking-wide text-brand/70 uppercase">
                      {postTypeLabels[post.type]}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-sm leading-5 font-medium text-ink transition-colors group-hover:text-brand">
                      {post.title}
                    </span>
                    <span className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <Avatar
                        name={post.author.name}
                        avatarUrl={post.author.avatarUrl}
                        className="h-5 w-5 text-[10px]"
                      />
                      <span className="truncate">{post.author.name}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={cardClasses}>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <ShieldCheckIcon className="h-4 w-4 text-brand" />
            Community guidelines
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-ink/70">
            <li>Be respectful and assume good intent.</li>
            <li>Give feedback that helps others grow.</li>
            <li>Share context so questions get useful answers.</li>
          </ul>
        </section>
      </div>
    </aside>
  )
}
