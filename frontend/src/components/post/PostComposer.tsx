import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useAuth } from '../../hooks/useAuth.ts'
import PostForm from './PostForm.tsx'

interface PostComposerProps {
  onCreated: () => void
}

export default function PostComposer({ onCreated }: PostComposerProps) {
  const { user } = useAuth()

  const [isOpen, setIsOpen] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const isDirtyRef = useRef(false)
  const isSubmittingRef = useRef(false)

  const closeComposer = useCallback(() => {
    setIsOpen(false)
    window.setTimeout(() => triggerRef.current?.focus(), 0)
  }, [])

  const requestClose = useCallback(() => {
    if (isSubmittingRef.current) {
      return
    }

    if (
      isDirtyRef.current &&
      !window.confirm('Discard this draft? Your post will not be saved.')
    ) {
      return
    }

    closeComposer()
  }, [closeComposer])

  const openComposer = useCallback(() => {
    isDirtyRef.current = false
    isSubmittingRef.current = false
    setIsOpen(true)
  }, [])

  const handleCreated = useCallback(() => {
    closeComposer()
    onCreated()
  }, [closeComposer, onCreated])

  const handleDirtyChange = useCallback((dirty: boolean) => {
    isDirtyRef.current = dirty
  }, [])

  const handleSubmittingChange = useCallback((submitting: boolean) => {
    isSubmittingRef.current = submitting
  }, [])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => {
      const titleField = dialogRef.current?.querySelector<HTMLElement>('#post-title')
      titleField?.focus()
    }, 0)

    return () => {
      document.body.style.overflow = previousOverflow
      window.clearTimeout(focusTimer)
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        requestClose()
        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return
      }

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )

      if (focusable.length === 0) {
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, requestClose])

  const authorInitial = user?.name.trim().charAt(0).toUpperCase() || '?'
  const showAvatar = Boolean(user?.avatarUrl) && !avatarFailed

  return (
    <>
      <div className="rounded-2xl border border-brand-border bg-white p-3 shadow-[0_1px_2px_rgba(36,51,51,0.04)] sm:p-4">
        <div className="flex items-center gap-3">
          <div className="shrink-0">
            {showAvatar ? (
              <img
                src={user?.avatarUrl}
                alt=""
                aria-hidden="true"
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

          <button
            ref={triggerRef}
            type="button"
            onClick={openComposer}
            aria-haspopup="dialog"
            className="min-h-11 flex-1 rounded-full border border-brand-border/80 bg-canvas px-4 text-left text-[15px] text-slate-500 transition-colors duration-150 hover:border-brand/30 hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            What&apos;s on your mind?
          </button>
        </div>
      </div>

      {isOpen
        ? createPortal(
            <div
              className="vynk-overlay-in fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  requestClose()
                }
              }}
            >
              <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-post-heading"
                aria-describedby="create-post-description"
                className="vynk-dialog-in w-full max-w-2xl"
              >
                <PostForm
                  onCreated={handleCreated}
                  onCancel={requestClose}
                  onDirtyChange={handleDirtyChange}
                  onSubmittingChange={handleSubmittingChange}
                />
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
