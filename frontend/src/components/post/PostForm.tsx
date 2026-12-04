import { useEffect, useState } from 'react'
import type { SyntheticEvent } from 'react'
import { createPost } from '../../services/postService.ts'
import type { PostType } from '../../types/post.ts'
import { parseApiError } from '../../utils/formErrors.ts'
import type { FieldErrors } from '../../utils/formErrors.ts'
import { postTypes, postTypeLabels } from '../../utils/postTypes.ts'

interface PostFormProps {
  onCreated: () => void
  onCancel?: () => void
  onDirtyChange?: (dirty: boolean) => void
  onSubmittingChange?: (submitting: boolean) => void
}

const TITLE_MAX_LENGTH = 120
const CONTENT_MAX_LENGTH = 5000

const postTypeDescriptions: Record<PostType, string> = {
  journey: "Track your progress and share what you're learning.",
  help: 'Stuck on something? Ask the community for guidance.',
  showcase: "Show off something you've built or shipped.",
  resource: 'Recommend guides, tools, or articles worth reading.',
}

function PostTypeIcon({ type }: { type: PostType }) {
  const className = 'h-5 w-5'

  switch (type) {
    case 'journey':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <circle cx="6" cy="19" r="2" />
          <circle cx="18" cy="5" r="2" />
          <path d="M8 19h5a4 4 0 0 0 4-4V9" />
          <path d="M13 5H8a4 4 0 0 0-4 4v2" />
        </svg>
      )
    case 'help':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9a2.5 2.5 0 1 1 3.6 2.3c-.7.4-1.1 1-1.1 1.7v.5" />
          <path d="M12 17h.01" />
        </svg>
      )
    case 'showcase':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
          <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
        </svg>
      )
    case 'resource':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" />
          <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5Z" />
          <path d="M8 7h8M8 11h5" />
        </svg>
      )
  }
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-3.5 w-3.5"
    >
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-[18px] w-[18px]"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

export default function PostForm({
  onCreated,
  onCancel,
  onDirtyChange,
  onSubmittingChange,
}: PostFormProps) {
  const [type, setType] = useState<PostType>('journey')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  const isDirty = title.trim() !== '' || content.trim() !== ''

  useEffect(() => {
    onDirtyChange?.(isDirty)
  }, [isDirty, onDirtyChange])

  useEffect(() => {
    onSubmittingChange?.(isSubmitting)
  }, [isSubmitting, onSubmittingChange])

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    setFormError('')
    setFieldErrors({})
    setIsSubmitting(true)

    try {
      await createPost({ type, title, content })
      setTitle('')
      setContent('')
      onCreated()
    } catch (error) {
      const parsed = parseApiError(error)
      setFormError(parsed.message)
      setFieldErrors(parsed.fields)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-brand-border bg-white shadow-[0_24px_60px_-20px_rgba(15,76,76,0.35)] sm:max-h-[88vh] sm:rounded-2xl"
    >
      <header className="flex items-start justify-between gap-4 border-b border-brand-border/70 px-5 py-5 sm:px-6">
        <div className="min-w-0">
          <h2
            id="create-post-heading"
            className="text-lg font-semibold tracking-[-0.01em] text-ink sm:text-xl"
          >
            Create a Post
          </h2>
          <p
            id="create-post-description"
            className="mt-1 text-sm leading-6 text-slate-500"
          >
            Share what you&apos;re learning, ask for help, or showcase your work.
          </p>
        </div>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Close composer"
            className="shrink-0 rounded-full p-2 text-slate-400 transition-colors duration-150 hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CloseIcon />
          </button>
        ) : null}
      </header>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
        {formError ? (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            {formError}
          </p>
        ) : null}

        <fieldset>
          <legend className="text-sm font-semibold text-ink">Post type</legend>
          <p className="mt-0.5 text-xs text-slate-500">
            Choose the format that best fits your post.
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {postTypes.map((value) => {
              const isSelected = type === value

              return (
                <label key={value} className="relative block cursor-pointer">
                  <input
                    type="radio"
                    name="post-type"
                    value={value}
                    checked={isSelected}
                    onChange={() => setType(value)}
                    className="peer sr-only"
                  />
                  <span className="flex h-full items-start gap-3 rounded-xl border border-brand-border bg-white p-3.5 transition-colors duration-150 peer-checked:border-brand peer-checked:bg-brand/[0.04] peer-checked:ring-1 peer-checked:ring-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand hover:border-brand/40 hover:bg-canvas/70">
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 transition-colors duration-150 ${
                        isSelected
                          ? 'bg-brand text-white ring-brand'
                          : 'bg-canvas text-slate-500 ring-brand-border'
                      }`}
                    >
                      <PostTypeIcon type={value} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">
                        {postTypeLabels[value]}
                      </span>
                      <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                        {postTypeDescriptions[value]}
                      </span>
                    </span>
                    {isSelected ? (
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white"
                      >
                        <CheckIcon />
                      </span>
                    ) : null}
                  </span>
                </label>
              )
            })}
          </div>

          {fieldErrors.type ? (
            <p className="mt-2 text-sm text-red-700">{fieldErrors.type}</p>
          ) : null}
        </fieldset>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="post-title" className="text-sm font-semibold text-ink">
              Title
            </label>
            <span aria-hidden="true" className="text-xs tabular-nums text-slate-400">
              {title.length}/{TITLE_MAX_LENGTH}
            </span>
          </div>
          <input
            id="post-title"
            type="text"
            value={title}
            maxLength={TITLE_MAX_LENGTH}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Give your post a clear, inviting title"
            aria-invalid={fieldErrors.title ? true : undefined}
            aria-describedby={fieldErrors.title ? 'post-title-error' : undefined}
            className={`mt-2 block w-full rounded-xl border bg-white px-4 py-3 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/20 ${
              fieldErrors.title
                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                : 'border-brand-border focus:border-brand'
            }`}
          />
          {fieldErrors.title ? (
            <p id="post-title-error" className="mt-1.5 text-sm text-red-700">
              {fieldErrors.title}
            </p>
          ) : null}
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="post-content" className="text-sm font-semibold text-ink">
              Content
            </label>
            <span aria-hidden="true" className="text-xs tabular-nums text-slate-400">
              {content.length}/{CONTENT_MAX_LENGTH}
            </span>
          </div>
          <textarea
            id="post-content"
            rows={7}
            value={content}
            maxLength={CONTENT_MAX_LENGTH}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Write your post here. Add context, details, and anything that helps others understand."
            aria-invalid={fieldErrors.content ? true : undefined}
            aria-describedby={fieldErrors.content ? 'post-content-error' : undefined}
            className={`mt-2 block min-h-[180px] w-full resize-y rounded-xl border bg-white px-4 py-3 text-[15px] leading-7 text-ink placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/20 ${
              fieldErrors.content
                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                : 'border-brand-border focus:border-brand'
            }`}
          />
          {fieldErrors.content ? (
            <p id="post-content-error" className="mt-1.5 text-sm text-red-700">
              {fieldErrors.content}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col-reverse items-stretch gap-3 border-t border-brand-border/70 bg-canvas/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-xs leading-5 text-slate-500">
          Be kind, stay on topic, and add enough detail to help others respond.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
              />
              Publishing…
            </>
          ) : (
            'Publish post'
          )}
        </button>
      </div>
    </form>
  )
}
