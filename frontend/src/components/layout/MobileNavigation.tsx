import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth.ts'
import LogoutButton from './LogoutButton.tsx'
import { useAppNavigation } from './useAppNavigation.ts'

const focusClasses =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

export default function MobileNavigation() {
  const { user, isLoading } = useAuth()
  const items = useAppNavigation()

  return (
    <header className="sticky top-0 z-30 border-b border-brand-border bg-canvas/95 backdrop-blur md:hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <Link
          to="/"
          aria-label="Vynkverse home"
          className={`font-brand text-xl leading-tight font-extrabold tracking-[-0.5px] text-brand no-underline transition-colors hover:text-brand-hover ${focusClasses}`}
        >
          vynkverse
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-1">
          {items.map((item) => {
            const Icon = item.icon

            return (
              <Link
                key={item.to}
                to={item.to}
                aria-label={item.label}
                title={item.label}
                aria-current={item.isActive ? 'page' : undefined}
                className={`rounded-full p-2.5 transition-colors duration-150 ${focusClasses} ${
                  item.isActive
                    ? 'bg-brand text-white'
                    : 'text-ink/70 hover:bg-white hover:text-ink'
                }`}
              >
                <Icon className="h-5 w-5" />
              </Link>
            )
          })}

          {isLoading ? null : user ? (
            <LogoutButton
              iconOnly
              className={`rounded-full p-2.5 text-ink/70 transition-colors duration-150 hover:bg-white hover:text-ink disabled:cursor-not-allowed disabled:opacity-60 ${focusClasses}`}
            />
          ) : (
            <Link
              to="/login"
              className={`rounded-full px-3 py-1.5 text-sm font-medium text-ink/75 transition-colors hover:bg-white hover:text-ink ${focusClasses}`}
            >
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
