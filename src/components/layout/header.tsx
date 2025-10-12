'use client'

import React, { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { 
  Search, 
  Bell, 
  ChevronRight,
  Home,
  Menu
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuthStore } from '@/stores/auth-store'
import { useSidebar } from '@/stores/ui-store'
import { BreadcrumbItem } from '@/types'

interface HeaderProps {
  breadcrumbs?: BreadcrumbItem[]
  showSearch?: boolean
}

export default function Header({ showSearch = true }: HeaderProps) {
  const { user } = useAuthStore()
  const { toggle } = useSidebar()
  const pathname = usePathname()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [notifications] = useState(3) // Mock notification count

  // Generate breadcrumbs from pathname
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    const pathSegments = pathname.split('/').filter(segment => segment !== '')
    
    const breadcrumbs: BreadcrumbItem[] = [
      { label: 'Início', href: '/dashboard' }
    ]

    const routeLabels: Record<string, string> = {
      'dashboard': 'Dashboard',
      'companies': 'Empresas',
      'fundings': 'Fundings',
      'employees': 'Funcionários',
      'reports': 'Relatórios',
      'alerts': 'Alertas',
      'settings': 'Configurações'
    }

    pathSegments.forEach((segment, index) => {
      if (!segment) return

      const href = '/' + pathSegments.slice(0, index + 1).join('/')
      const label = routeLabels[segment] || (segment.charAt(0).toUpperCase() + segment.slice(1))

      if (segment !== 'dashboard') {
        breadcrumbs.push({ label, href })
      }
    })

    return breadcrumbs
  }

  const breadcrumbs = generateBreadcrumbs()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Search:', searchQuery)
  }

  if (!user) return null

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 h-16 bg-white/95 backdrop-blur-sm border-b border-gray-200 z-20">
      <div className="flex items-center justify-between h-full px-6">
        
        {/* Left Section */}
        <div className="flex items-center space-x-4">
          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggle}
            className="lg:hidden p-2"
          >
            <Menu className="w-5 h-5" />
          </Button>

          {/* Breadcrumbs */}
          <nav className="hidden sm:flex items-center space-x-2">
            {breadcrumbs.map((crumb, index) => (
              <div key={crumb.href} className="flex items-center space-x-2">
                {index === 0 && (
                  <Home className="w-4 h-4 text-gray-400" />
                )}
                {index > 0 && (
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                )}
                {index === breadcrumbs.length - 1 ? (
                  <span className="text-sm font-medium text-gray-900">
                    {crumb.label}
                  </span>
                ) : (
                  <button
                    onClick={() => crumb.href && router.push(crumb.href)}
                    className="text-sm font-medium text-gray-500 hover:text-gray-700 cursor-pointer transition-colors"
                  >
                    {crumb.label}
                  </button>
                )}
              </div>
            ))}
          </nav>

          {/* Page Title for Mobile */}
          <h1 className="sm:hidden text-lg font-semibold text-gray-900">
            {breadcrumbs[breadcrumbs.length - 1]?.label || 'Dashboard'}
          </h1>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          
          {/* Search - Temporariamente desabilitado */}
          {/* {showSearch && (
            <form onSubmit={handleSearch} className="hidden md:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Buscar funcionários, empresas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 w-80 bg-gray-50 border-gray-200 focus:bg-white focus:border-blue-300 focus:ring-blue-200"
                />
              </div>
            </form>
          )} */}

          {/* Notifications - Temporariamente desabilitado */}
          {/* <Button variant="ghost" size="sm" className="relative p-2">
            <Bell className="w-5 h-5 text-gray-600" />
            {notifications > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                {notifications > 9 ? '9+' : notifications}
              </span>
            )}
          </Button> */}
        </div>
      </div>
    </header>
  )
} 