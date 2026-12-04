import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../../hooks/useAuth.ts'
import { parseApiError } from '../../utils/formErrors.ts'
import { LogoutIcon } from './icons.tsx'

interface LogoutButtonProps {
  className?: string
  iconOnly?: boolean
}

export default function LogoutButton({
  className,
  iconOnly = false,
}: LogoutButtonProps) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const handleLogout = async () => {
    if (isLoggingOut) {
      return
    }

    setLogoutError('')
    setIsLoggingOut(true)

    try {
      await logout()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(parseApiError(error).message)
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className={iconOnly ? 'contents' : 'space-y-1'}>
      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        aria-label={iconOnly ? 'Log out' : undefined}
        title={iconOnly ? 'Log out' : undefined}
        className={className}
      >
        <LogoutIcon className="h-5 w-5 shrink-0" />
        {iconOnly ? null : (
          <span>{isLoggingOut ? 'Logging out…' : 'Log out'}</span>
        )}
      </button>
      {logoutError && !iconOnly ? (
        <p role="alert" className="px-3 text-xs text-red-700">
          {logoutError}
        </p>
      ) : null}
    </div>
  )
}
