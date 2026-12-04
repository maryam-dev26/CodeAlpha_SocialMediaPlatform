import { Link, Outlet } from 'react-router'

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-brand-border bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            aria-label="Vynkverse home"
            className="font-brand text-[23px] leading-[1.2] font-extrabold tracking-[-0.7px] text-brand no-underline transition-colors hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            vynkverse
          </Link>
          <Link
            to="/"
            className="rounded-md px-3 py-1.5 text-sm font-medium text-ink/70 transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Back to feed
          </Link>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  )
}
