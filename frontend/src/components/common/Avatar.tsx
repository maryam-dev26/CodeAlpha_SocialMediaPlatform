import { useState } from 'react'

interface AvatarProps {
  name: string
  avatarUrl?: string
  className?: string
}

export default function Avatar({
  name,
  avatarUrl,
  className = 'h-10 w-10 text-sm',
}: AvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  const initial = name.trim().charAt(0).toUpperCase() || '?'
  const showAvatar = Boolean(avatarUrl) && failedUrl !== avatarUrl

  if (avatarUrl && showAvatar) {
    return (
      <img
        src={avatarUrl}
        alt=""
        aria-hidden="true"
        loading="lazy"
        onError={() => setFailedUrl(avatarUrl)}
        className={`${className} shrink-0 rounded-full object-cover ring-1 ring-brand-border`}
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className={`${className} flex shrink-0 items-center justify-center rounded-full bg-teal-50 font-semibold text-brand ring-1 ring-brand-border select-none`}
    >
      {initial}
    </div>
  )
}
