import type { ComponentType, SVGProps } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { useAuth } from '../../hooks/useAuth.ts'
import { HomeIcon, LifeBuoyIcon, UserIcon } from './icons.tsx'

export interface AppNavItem {
  to: string
  label: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
  isActive: boolean
}

export function useAppNavigation(): AppNavItem[] {
  const { user } = useAuth()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const onFeed = location.pathname === '/'
  const onHelp = onFeed && searchParams.get('type') === 'help'

  const items: AppNavItem[] = [
    {
      to: '/',
      label: 'Home',
      icon: HomeIcon,
      isActive: onFeed && !onHelp,
    },
    {
      to: '/?type=help',
      label: 'Ask for help',
      icon: LifeBuoyIcon,
      isActive: onHelp,
    },
  ]

  if (user) {
    items.push({
      to: '/profile',
      label: 'My profile',
      icon: UserIcon,
      isActive: location.pathname === '/profile',
    })
  }

  return items
}
