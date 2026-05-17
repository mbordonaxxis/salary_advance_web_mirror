'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRouter } from 'next/navigation'
import { 
  LayoutDashboard, 
  Building2, 
  Wallet, 
  FileText, 
  Users, 
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
  Bell,
  TrendingUp,
  BarChart3,
  Upload,
  DollarSign,
  Handshake,
  Settings
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { useSidebar } from '@/stores/ui-store'
import { UserRole, Company, Funding, PartnerMe } from '@/types'
import { companiesAPI, fundingsAPI } from '@/lib/client'
import { partnerAPI } from '@/lib/api'

interface MenuItem {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  href: string
  roles: UserRole[]
  badge?: string
}

const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    href: '/dashboard',
    roles: ['ADMIN', 'COMPANY', 'FUNDING', 'PROVIDER']
  },
  {
    id: 'bank-account',
    label: 'Conta / Extrato',
    icon: Wallet,
    href: '/bank-account',
    roles: ['COMPANY', 'FUNDING', 'PROVIDER']
  },
  {
    id: 'companies',
    label: 'Empresas',
    icon: Building2,
    href: '/companies',
    roles: ['ADMIN']
  },
  {
    id: 'fundings',
    label: 'Fundings',
    icon: Wallet,
    href: '/fundings',
    roles: ['ADMIN']
  },
  {
    id: 'providers',
    label: 'Parceiros',
    icon: Handshake,
    href: '/providers',
    roles: ['ADMIN']
  },
  {
    id: 'employees',
    label: 'Funcionários',
    icon: Users,
    href: '/employees',
    roles: ['COMPANY']
  },
  {
    id: 'employees-upload',
    label: 'Upload Funcionários (CSV)',
    icon: Upload,
    href: '/employees/upload',
    roles: ['COMPANY']
  },
  {
    id: 'cnab-upload',
    label: 'Upload Folha Pagto (CNAB)',
    icon: Upload,
    href: '/cnab/upload',
    roles: ['COMPANY']
  },
  {
    id: 'company-users',
    label: 'Usuários',
    icon: User,
    href: '/company/users',
    roles: ['COMPANY']
  },
  {
    id: 'advances',
    label: 'Adiantamentos',
    icon: DollarSign,
    href: '/advances',
    roles: ['FUNDING']
  },
  {
    id: 'funding-companies',
    label: 'Empresas Financiadas',
    icon: Building2,
    href: '/funding/companies',
    roles: ['FUNDING']
  },
  {
    id: 'funding-users',
    label: 'Usuários',
    icon: User,
    href: '/funding/users',
    roles: ['FUNDING']
  },
  {
    id: 'provider-users',
    label: 'Usuários',
    icon: User,
    href: '/provider/users',
    roles: ['PROVIDER']
  },
  {
    id: 'partner-statement',
    label: 'Extrato',
    icon: FileText,
    href: '/partner/statement',
    roles: ['CORPORATE_PARTNER']
  },
  {
    id: 'partner-company',
    label: 'Empresa',
    icon: Building2,
    href: '/partner/company',
    roles: ['CORPORATE_PARTNER']
  },
  // Temporarily hidden
  /*
  {
    id: 'funding-performance',
    label: 'Performance',
    icon: TrendingUp,
    href: '/funding/performance',
    roles: ['FUNDING']
  },
  */
  // Temporarily hidden
  /*
  {
    id: 'funding-analytics',
    label: 'Analytics',
    icon: BarChart3,
    href: '/funding/analytics',
    roles: ['FUNDING']
  },
  */
  {
    id: 'reports',
    label: 'Relatórios Consolidados',
    icon: FileText,
    href: '/reports',
    roles: ['ADMIN']
  },
  {
    id: 'settings',
    label: 'Configurações',
    icon: Settings,
    href: '/settings',
    roles: ['ADMIN']
  },
  // Temporarily hidden
  /*
  {
    id: 'alerts',
    label: 'Alertas',
    icon: AlertTriangle,
    href: '/alerts',
    roles: ['ADMIN', 'COMPANY', 'FUNDING']
  }
  */
]

export default function Sidebar() {
  const router = useRouter()
  const { user, logout } = useAuthStore()
  const { collapsed, toggle } = useSidebar()
  const pathname = usePathname()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [companyData, setCompanyData] = useState<Company | null>(null)
  const [fundingData, setFundingData] = useState<Funding | null>(null)
  const [partnerData, setPartnerData] = useState<PartnerMe | null>(null)
  const [loading, setLoading] = useState(false)

  // Fetch company or funding data based on user role
  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return

      setLoading(true)
      try {
        if (user.role === 'COMPANY' && user.company_id) {
          const company = await companiesAPI.get(user.company_id)
          setCompanyData(company)
        } else if (user.role === 'FUNDING' && user.funding_id) {
          const funding = await fundingsAPI.get(user.funding_id)
          setFundingData(funding)
        } else if (user.role === 'CORPORATE_PARTNER') {
          const partner = await partnerAPI.me()
          setPartnerData(partner)
        }
      } catch (error) {
        console.error('Erro ao buscar dados do usuário:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [user])

  if (!user) return null

  const filteredMenuItems = menuItems.filter(item => {
    if (!item || !item.roles || !Array.isArray(item.roles)) {
      return false
    }
    // Verificar se o role do usuário está na lista de roles permitidos
    const userRole = user.role?.toString().toUpperCase()
    const hasRole = userRole && item.roles.some(role => role.toString().toUpperCase() === userRole)
    return hasRole
  })

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  // Helper functions for display
  const getDisplayName = () => {
    if (user.role === 'ADMIN') {
      return 'BNS'
    } else if (user.role === 'COMPANY' && companyData) {
      const name = companyData.trade_name || companyData.name || 'Empresa'
      return truncateText(name, 11)
    } else if (user.role === 'FUNDING' && fundingData) {
      const name = fundingData.name || 'Funding'
      return truncateText(name, 11)
    } else if (user.role === 'CORPORATE_PARTNER' && partnerData) {
      const name = partnerData.trade_name || partnerData.name || 'Parceiro'
      return truncateText(name, 11)
    }
    return 'BNS'
  }

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  const getSubtitle = () => {
    if (user.role === 'ADMIN') {
      return 'Financial System'
    } else if (user.role === 'COMPANY') {
      return 'Empresa'
    } else if (user.role === 'FUNDING') {
      return 'Funding Partner'
    } else if (user.role === 'PROVIDER') {
      return 'Partner'
    } else if (user.role === 'CORPORATE_PARTNER') {
      return 'Parceiro Corporativo'
    }
    return 'Financial System'
  }

  const getFullName = () => {
    if (user.role === 'ADMIN') {
      return 'BNS Financial System'
    } else if (user.role === 'COMPANY' && companyData) {
      return companyData.trade_name || companyData.name || 'Empresa'
    } else if (user.role === 'FUNDING' && fundingData) {
      return fundingData.name || 'Funding'
    } else if (user.role === 'CORPORATE_PARTNER' && partnerData) {
      return partnerData.trade_name || partnerData.name || 'Parceiro'
    }
    return 'BNS'
  }

  const getInitials = () => {
    if (user.role === 'ADMIN') {
      return 'A'
    } else if (user.role === 'COMPANY' && companyData) {
      const name = companyData.name || companyData.trade_name || ''
      return getCompanyInitials(name)
    } else if (user.role === 'FUNDING' && fundingData) {
      const name = fundingData.name || ''
      return getFundingInitials(name)
    } else if (user.role === 'CORPORATE_PARTNER' && partnerData) {
      const name = partnerData.trade_name || partnerData.name || ''
      return getCompanyInitials(name)
    }
    return 'A'
  }

  const getCompanyInitials = (name: string) => {
    if (!name) return 'E'
    const words = name.trim().split(' ')
    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase()
    }
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase()
  }

  const getFundingInitials = (name: string) => {
    if (!name) return 'F'
    const words = name.trim().split(' ')
    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase()
    }
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase()
  }

  return (
    <>
      {/* Sidebar */}
      <div className={`fixed left-0 top-0 h-screen bg-slate-800 transition-all duration-300 z-30 flex flex-col ${
        collapsed ? 'w-16' : 'w-64'
      }`}>
        
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-700 flex-shrink-0">
          {!collapsed && (
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  {loading ? '...' : getInitials()}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <span 
                  className="font-bold text-lg text-white block truncate" 
                  title={getFullName()}
                >
                  {loading ? 'Carregando...' : getDisplayName()}
                </span>
                <p className="text-xs text-slate-400 truncate">{getSubtitle()}</p>
              </div>
            </div>
          )}
          
          <button
            onClick={toggle}
            className="w-8 h-8 rounded-lg hover:bg-slate-700 flex items-center justify-center transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4 text-slate-300" />
            ) : (
              <ChevronLeft className="w-4 h-4 text-slate-300" />
            )}
          </button>
        </div>

        {/* Navigation - Flex grow to take available space */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <ul className="space-y-1">
            {filteredMenuItems && filteredMenuItems.length > 0 ? (
              filteredMenuItems.map((item) => {
                if (!item) return null

                const Icon = item.icon
                // Resolver href dinamicamente para provider users
                let href = item.href
                if (item.id === 'provider-users' && user?.provider_id) {
                  href = `/providers/${user.provider_id}/users`
                }
                const isActive = pathname === href || pathname.startsWith(href)

                return (
                  <li key={item.id}>
                    <Link
                      href={href}
                      className={`flex items-center px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200 group ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                          : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${collapsed ? 'mx-auto' : 'mr-3'} ${
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                      }`} />
                      {!collapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                      {!collapsed && item.badge && (
                        <span className="ml-auto bg-slate-600 text-slate-200 text-xs px-2 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })
            ) : (
              <li className="text-slate-400 text-sm px-3 py-3">
                Nenhum menu disponível
              </li>
            )}
          </ul>
        </nav>

        {/* User Profile - Fixed at bottom */}
        <div className="border-t border-slate-700 p-3 flex-shrink-0">
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className={`w-full flex items-center px-3 py-3 rounded-lg hover:bg-slate-700 transition-colors ${
                collapsed ? 'justify-center' : ''
              }`}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white font-semibold text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              {!collapsed && (
                <div className="ml-3 flex-1 text-left">
                  <p className="text-sm font-medium text-white truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    {user.role === 'ADMIN' ? 'Administrador' :
                     user.role === 'COMPANY' ? 'Empresa' :
                     user.role === 'FUNDING' ? 'Funding Partner' :
                     user.role === 'PROVIDER' ? 'Partner' :
                     user.role === 'CORPORATE_PARTNER' ? 'Parceiro Corporativo' : 'Usuário'}
                  </p>
                </div>
              )}
            </button>

            {/* Profile Dropdown */}
            {isProfileOpen && !collapsed && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-slate-700 rounded-lg shadow-xl border border-slate-600 py-2">
                <button className="w-full flex items-center px-4 py-2 text-sm text-slate-200 hover:bg-slate-600">
                  <User className="w-4 h-4 mr-3 text-slate-400" />
                  Profile Settings
                </button>
                <button className="w-full flex items-center px-4 py-2 text-sm text-slate-200 hover:bg-slate-600">
                  <Bell className="w-4 h-4 mr-3 text-slate-400" />
                  Notificações
                </button>
                <hr className="my-2 border-slate-600" />
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-2 text-sm text-red-400 hover:bg-slate-600"
                >
                  <LogOut className="w-4 h-4 mr-3" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {!collapsed && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-25 z-20 lg:hidden"
          onClick={toggle}
        />
      )}
    </>
  )
} 