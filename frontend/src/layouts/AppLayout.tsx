import { Outlet } from 'react-router'
import LeftSidebar from '../components/layout/LeftSidebar.tsx'
import MobileNavigation from '../components/layout/MobileNavigation.tsx'
import RightSidebar from '../components/layout/RightSidebar.tsx'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <MobileNavigation />

      <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 gap-6 px-4 py-6 md:grid-cols-[220px_minmax(0,1fr)] md:px-6 md:py-8 lg:grid-cols-[230px_minmax(0,1fr)_280px] lg:px-8 xl:grid-cols-[250px_minmax(0,1fr)_300px]">
        <LeftSidebar />

        <main className="min-w-0">
          <Outlet />
        </main>

        <RightSidebar />
      </div>
    </div>
  )
}
