import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import PostCard from '../components/post/PostCard.tsx'
import PostComposer from '../components/post/PostComposer.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import {
  deletePost,
  getPosts,
  likePost,
  unlikePost,
  updatePost,
} from '../services/postService.ts'
import type { Pagination, Post, PostType } from '../types/post.ts'
import { parseApiError } from '../utils/formErrors.ts'
import { postTypes, postTypeLabels } from '../utils/postTypes.ts'

const PAGE_SIZE = 10

type TypeFilter = PostType | 'all'

const FILTERS: TypeFilter[] = ['all', ...postTypes]

function normalizeFilter(value: string | null): TypeFilter {
  if (value && postTypes.includes(value as PostType)) {
    return value as PostType
  }

  return 'all'
}

interface FeedViewProps {
  filter: TypeFilter
  onChangeFilter: (next: TypeFilter) => void
}

export default function FeedPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = normalizeFilter(searchParams.get('type'))

  const changeFilter = (next: TypeFilter) => {
    setSearchParams(next === 'all' ? {} : { type: next }, { replace: true })
  }

  return <FeedView key={filter} filter={filter} onChangeFilter={changeFilter} />
}

function FeedView({ filter, onChangeFilter }: FeedViewProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)

  const [posts, setPosts] = useState<Post[]>([])
  const [likingPostIds, setLikingPostIds] = useState<Set<string>>(
    () => new Set(),
  )
  const [solvingPostIds, setSolvingPostIds] = useState<Set<string>>(
    () => new Set(),
  )
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    setIsLoading(true)
    setError('')

    getPosts({
      page,
      limit: PAGE_SIZE,
      type: filter === 'all' ? undefined : filter,
    })
      .then((data) => {
        if (!ignore) {
          setPosts(data.posts)
          setPagination(data.pagination)
        }
      })
      .catch((caught) => {
        if (!ignore) {
          setError(parseApiError(caught).message)
        }
      })
      .finally(() => {
        if (!ignore) {
          setIsLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [filter, page, reloadKey])

  useEffect(() => {
    if (isLoading || !location.hash) {
      return
    }

    const target = document.getElementById(location.hash.slice(1))

    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [isLoading, location.hash])

  const handleCreated = () => {
    setPage(1)
    setReloadKey((key) => key + 1)
  }

  const handleUpdated = () => {
    setReloadKey((key) => key + 1)
  }

  const handleDelete = async (post: Post) => {
    if (!window.confirm('Delete this post? This cannot be undone.')) {
      return
    }

    try {
      await deletePost(post.id)

      if (posts.length === 1 && page > 1) {
        setPage(page - 1)
      }

      setReloadKey((key) => key + 1)
    } catch (caught) {
      setError(parseApiError(caught).message)
    }
  }

  const handleToggleLike = async (post: Post) => {
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }

    if (likingPostIds.has(post.id)) {
      return
    }

    setLikingPostIds((ids) => new Set(ids).add(post.id))

    try {
      const result = post.likedByMe
        ? await unlikePost(post.id)
        : await likePost(post.id)
      setPosts((currentPosts) =>
        currentPosts.map((currentPost) =>
          currentPost.id === post.id
            ? {
                ...currentPost,
                likedByMe: result.liked,
                likeCount: result.likeCount,
              }
            : currentPost,
        ),
      )
    } catch (caught) {
      setError(parseApiError(caught).message)
    } finally {
      setLikingPostIds((ids) => {
        const nextIds = new Set(ids)
        nextIds.delete(post.id)
        return nextIds
      })
    }
  }

  const handleToggleSolved = async (post: Post) => {
    if (solvingPostIds.has(post.id)) {
      return
    }

    setSolvingPostIds((ids) => new Set(ids).add(post.id))

    try {
      const result = await updatePost(post.id, {
        title: post.title,
        content: post.content,
        isSolved: !post.isSolved,
      })
      setPosts((currentPosts) =>
        currentPosts.map((currentPost) =>
          currentPost.id === post.id ? result.post : currentPost,
        ),
      )
    } catch (caught) {
      setError(parseApiError(caught).message)
    } finally {
      setSolvingPostIds((ids) => {
        const nextIds = new Set(ids)
        nextIds.delete(post.id)
        return nextIds
      })
    }
  }

  const totalPages = pagination?.totalPages ?? 1

  return (
    <div className="w-full space-y-6 pb-10">
      {user ? (
        <PostComposer onCreated={handleCreated} />
      ) : (
        <p className="rounded-xl border border-slate-200 bg-white p-5 text-slate-700 shadow-sm">
          <Link to="/login" className="font-medium text-teal-700 hover:underline">
            Log in
          </Link>{' '}
          or{' '}
          <Link to="/register" className="font-medium text-teal-700 hover:underline">
            create an account
          </Link>{' '}
          to share a post.
        </p>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter posts by type">
        {FILTERS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => onChangeFilter(value)}
            aria-pressed={filter === value}
            className={`rounded-full border px-3 py-1 text-sm ${
              filter === value
                ? 'border-teal-700 bg-teal-700 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {value === 'all' ? 'All posts' : postTypeLabels[value]}
          </button>
        ))}
      </div>

      {error ? (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      {isLoading ? (
        <p className="text-center text-slate-500">Loading posts…</p>
      ) : posts.length === 0 ? (
        <p className="text-center text-slate-500">
          No posts here yet. Be the first to share something.
        </p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              canEdit={user?.id === post.author.id}
              // Compare ids: only the author sees the Delete button
              canDelete={user?.id === post.author.id}
              isLiking={likingPostIds.has(post.id)}
              isUpdatingSolved={solvingPostIds.has(post.id)}
              onUpdated={handleUpdated}
              onDelete={handleDelete}
              onToggleLike={handleToggleLike}
              onToggleSolved={handleToggleSolved}
            />
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <nav className="flex items-center justify-between" aria-label="Pagination">
          <button
            type="button"
            onClick={() => setPage(page - 1)}
            disabled={page <= 1 || isLoading}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages || isLoading}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </nav>
      ) : null}
    </div>
  )
}
