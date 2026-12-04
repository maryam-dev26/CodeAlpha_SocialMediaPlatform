import { Link } from 'react-router'
import Avatar from '../common/Avatar.tsx'
import { useAuth } from '../../hooks/useAuth.ts'
import LogoutButton from './LogoutButton.tsx'
import { useAppNavigation } from './useAppNavigation.ts'

const focusClasses =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

export default function LeftSidebar() {
  const { user, isLoading } = useAuth()
  const items = useAppNavigation()

  return (
    <aside aria-label="Primary navigation" className="hidden md:block">
      <div className="sticky top-6 flex h-[calc(100vh-4rem)] flex-col gap-6 overflow-y-auto pb-4">
        <Link
          to="/"
          aria-label="Vynkverse home"
          className={`shrink-0 px-3 font-brand text-2xl leading-tight font-extrabold tracking-[-0.7px] text-brand no-underline transition-colors hover:text-brand-hover ${focusClasses}`}
        >
          vynkverse
        </Link>

        <nav aria-label="Main navigation" className="flex flex-col gap-1">
          {items.map((item) => {
            const Icon = item.icon

            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={item.isActive ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${focusClasses} ${
                  item.isActive
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-ink/75 hover:bg-white hover:text-ink'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-brand-border bg-white p-4 shadow-[0_1px_2px_rgba(36,51,51,0.04)]">
          {isLoading ? (
            <p className="text-sm text-slate-500">Loading…</p>
          ) : user ? (
            <div className="space-y-3">
              <Link
                to="/profile"
                className={`flex items-center gap-3 rounded-lg transition-colors hover:bg-canvas ${focusClasses}`}
              >
                <Avatar
                  name={user.name}
                  avatarUrl={user.avatarUrl}
                  className="h-10 w-10 text-sm"
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">
                    {user.name}
                  </span>
                  <span className="block truncate text-xs text-slate-500">
                    @{user.username}
                  </span>
                </span>
              </Link>
              <LogoutButton
                className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border border-brand-border px-3 py-2 text-sm font-medium text-ink/75 transition-colors hover:bg-canvas hover:text-ink disabled:cursor-not-allowed disabled:opacity-60 ${focusClasses}`}
              />
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-ink">Join the community</p>
              <Link
                to="/login"
                className={`block w-full rounded-lg border border-brand-border px-3 py-2 text-center text-sm font-medium text-ink/75 transition-colors hover:bg-canvas hover:text-ink ${focusClasses}`}
              >
                Log in
              </Link>
              <Link
                to="/register"
                className={`block w-full rounded-lg bg-brand px-3 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-hover ${focusClasses}`}
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
