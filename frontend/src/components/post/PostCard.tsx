import { useEffect, useRef, useState } from 'react'

import type { Post } from '../../types/post.ts'
import { postTypeLabels, postTypeStyles } from '../../utils/postTypes.ts'
import PostEditForm from './PostEditForm.tsx'
import CommentSection from '../comment/CommentSection.tsx'

interface PostCardProps {
  post: Post
  canEdit: boolean
  canDelete: boolean
  isLiking: boolean
  isUpdatingSolved: boolean
  onUpdated: () => void
  onDelete: (post: Post) => void
  onToggleLike: (post: Post) => void
  onToggleSolved: (post: Post) => void
}

const LONG_CONTENT_THRESHOLD = 420

const actionButtonClasses =
  'inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60'

function postShareUrl(postId: string) {
  const { origin, pathname, search } = window.location
  return `${origin}${pathname}${search}#post-${postId}`
}

async function copyToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fall through to the legacy selection-based copy.
    }
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    return copied
  } catch {
    return false
  }
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-[18px] w-[18px]"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
    </svg>
  )
}

function CommentIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-[18px] w-[18px]"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
    </svg>
  )
}

function ShareIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-[18px] w-[18px]"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  )
}

function MoreIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="h-5 w-5"
    >
      <circle cx="12" cy="5" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="12" cy="19" r="1.6" />
    </svg>
  )
}

export default function PostCard({
  post,
  canEdit,
  canDelete,
  isLiking,
  isUpdatingSolved,
  onUpdated,
  onDelete,
  onToggleLike,
  onToggleSolved,
}: PostCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const [shareNotice, setShareNotice] = useState('')

  const menuContainerRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const firstActionRef = useRef<HTMLButtonElement>(null)

  const date = new Date(post.createdAt)
  const dateLabel = date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
  const fullDate = date.toLocaleString('en-US')
  const isLong = post.content.length > LONG_CONTENT_THRESHOLD
  const authorInitial = post.author.name.trim().charAt(0).toUpperCase() || '?'
  const showAvatar = Boolean(post.author.avatarUrl) && !avatarFailed

  useEffect(() => {
    if (!isMenuOpen) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

  useEffect(() => {
    if (isMenuOpen) {
      firstActionRef.current?.focus()
    }
  }, [isMenuOpen])

  useEffect(() => {
    if (!shareNotice) {
      return
    }

    const timer = window.setTimeout(() => setShareNotice(''), 3000)
    return () => window.clearTimeout(timer)
  }, [shareNotice])

  const handleShare = async () => {
    const url = postShareUrl(post.id)
    const shareData = {
      title: post.title,
      text: `${post.author.name} shared "${post.title}" on Vynkverse`,
      url,
    }

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData)
        setShareNotice('Shared.')
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }
      }
    }

    const copied = await copyToClipboard(url)
    setShareNotice(
      copied
        ? 'Link copied to clipboard.'
        : 'Could not copy automatically. Copy the post link from your browser address bar.',
    )
  }

  return (
    <article
      id={`post-${post.id}`}
      className="scroll-mt-24 rounded-2xl border border-brand-border bg-white p-5 shadow-[0_1px_2px_rgba(36,51,51,0.04)] transition-shadow duration-200 hover:shadow-[0_10px_30px_-18px_rgba(15,76,76,0.35)] sm:p-6"
    >
      <header className="flex items-start gap-3">
        <div className="shrink-0">
          {showAvatar ? (
            <img
              src={post.author.avatarUrl}
              alt=""
              aria-hidden="true"
              loading="lazy"
              onError={() => setAvatarFailed(true)}
              className="h-10 w-10 rounded-full object-cover ring-1 ring-brand-border"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-sm font-semibold text-brand ring-1 ring-brand-border select-none"
            >
              {authorInitial}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-[13px] font-semibold text-ink">
              {post.author.name}
            </span>
            <span className="truncate text-xs text-slate-500">
              @{post.author.username}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <time
              dateTime={post.createdAt}
              title={fullDate}
              className="text-xs text-slate-500"
            >
              {dateLabel}
            </time>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${postTypeStyles[post.type]}`}
            >
              {postTypeLabels[post.type]}
            </span>
            {post.type === 'help' ? (
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${
                  post.isSolved
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100'
                    : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
                }`}
              >
                {post.isSolved ? 'Solved' : 'Unsolved'}
              </span>
            ) : null}
          </div>
        </div>

        {canEdit || canDelete ? (
          <div ref={menuContainerRef} className="relative shrink-0">
            <button
              ref={menuButtonRef}
              type="button"
              aria-label="Post actions"
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="rounded-full p-2 text-slate-400 transition-colors duration-150 hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <MoreIcon />
            </button>

            {isMenuOpen ? (
              <div
                role="menu"
                aria-label="Post actions"
                className="absolute right-0 z-20 mt-1 w-40 overflow-hidden rounded-xl border border-brand-border bg-white py-1 shadow-lg shadow-slate-900/5"
              >
                {canEdit ? (
                  <button
                    ref={firstActionRef}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMenuOpen(false)
                      setIsEditing(true)
                    }}
                    className="block w-full px-3 py-2 text-left text-sm text-ink transition-colors hover:bg-canvas focus-visible:bg-canvas focus-visible:outline-none"
                  >
                    Edit post
                  </button>
                ) : null}
                {canDelete ? (
                  <button
                    ref={!canEdit ? firstActionRef : undefined}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMenuOpen(false)
                      onDelete(post)
                    }}
                    className="block w-full px-3 py-2 text-left text-sm text-red-700 transition-colors hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none"
                  >
                    Delete post
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </header>

      {isEditing ? (
        <PostEditForm
          post={post}
          onCancel={() => setIsEditing(false)}
          onUpdated={() => {
            setIsEditing(false)
            onUpdated()
          }}
        />
      ) : (
        <div className="mt-4">
          <h2 className="break-words text-[19px] leading-snug font-semibold tracking-[-0.01em] text-ink sm:text-xl">
            {post.title}
          </h2>

          <p
            className={`mt-2 whitespace-pre-wrap break-words text-[15px] leading-7 text-ink/80 ${
              isLong && !isExpanded ? 'line-clamp-6' : ''
            }`}
          >
            {post.content}
          </p>

          {isLong ? (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              className="mt-1.5 inline-flex items-center rounded text-sm font-medium text-brand transition-colors hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {isExpanded ? 'Show less' : 'Read more'}
            </button>
          ) : null}
        </div>
      )}

      <footer className="mt-5 flex flex-wrap items-center gap-1 border-t border-brand-border/70 pt-3">
        <button
          type="button"
          onClick={() => onToggleLike(post)}
          disabled={isLiking}
          aria-pressed={post.likedByMe}
          aria-label={`${post.likedByMe ? 'Unlike' : 'Like'} post. ${post.likeCount} ${
            post.likeCount === 1 ? 'like' : 'likes'
          }.`}
          className={`${actionButtonClasses} ${
            post.likedByMe
              ? 'text-brand hover:bg-canvas'
              : 'text-slate-600 hover:bg-canvas hover:text-ink'
          }`}
        >
          <HeartIcon filled={post.likedByMe} />
          <span className="tabular-nums">{post.likeCount}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowComments((prev) => !prev)}
          aria-expanded={showComments}
          aria-controls={`comments-${post.id}`}
          className={`${actionButtonClasses} text-slate-600 hover:bg-canvas hover:text-ink`}
        >
          <CommentIcon />
          <span>{showComments ? 'Hide comments' : 'Comments'}</span>
        </button>

        {post.type === 'help' && canEdit ? (
          <button
            type="button"
            onClick={() => onToggleSolved(post)}
            disabled={isUpdatingSolved}
            className={`${actionButtonClasses} ${
              post.isSolved
                ? 'text-emerald-700 hover:bg-emerald-50'
                : 'text-slate-600 hover:bg-canvas hover:text-ink'
            }`}
          >
            <span>{post.isSolved ? 'Mark as unsolved' : 'Mark as solved'}</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={handleShare}
          className={`${actionButtonClasses} ml-auto text-slate-600 hover:bg-canvas hover:text-ink`}
        >
          <ShareIcon />
          <span>Share</span>
        </button>
      </footer>

      {shareNotice ? (
        <p role="status" className="mt-2 pl-1 text-xs text-slate-500">
          {shareNotice}
        </p>
      ) : null}

      <div id={`comments-${post.id}`}>
        {showComments ? (
          <CommentSection postId={post.id} postAuthorId={post.author.id} />
        ) : null}
      </div>
    </article>
  )
}
