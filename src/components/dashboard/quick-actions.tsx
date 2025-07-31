'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { 
  Building2, 
  FileText, 
  Users, 
  Upload, 
  CreditCard, 
  TrendingUp,
  Plus,
  Wallet,
  Settings,
  BarChart3
} from 'lucide-react'
import { UserRole } from '@/types'

interface QuickAction {
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  href: string
}

interface QuickActionsProps {
  userRole: UserRole
}

export default function QuickActions({ userRole }: QuickActionsProps) {
  const router = useRouter()

  const getQuickActions = (): QuickAction[] => {
    switch (userRole) {
      case 'ADMIN':
        return [
          {
            title: 'Gerenciar Empresas',
            description: 'Cadastrar e configurar empresas',
            icon: Building2,
            color: 'from-blue-500 to-indigo-600',
            href: '/companies'
          },
          {
            title: 'Gerenciar Fundings',
            description: 'Configurar fontes de financiamento',
            icon: Wallet,
            color: 'from-purple-500 to-pink-600',
            href: '/fundings'
          },
          {
            title: 'Relatórios',
            description: 'Métricas e relatórios do sistema',
            icon: FileText,
            color: 'from-green-500 to-emerald-600',
            href: '/reports'
          },
          {
            title: 'Configurações',
            description: 'Configurações globais',
            icon: Settings,
            color: 'from-gray-500 to-slate-600',
            href: '/settings'
          }
        ]
      
      case 'COMPANY':
        return [
          {
            title: 'Novo Funcionário',
            description: 'Cadastrar funcionário',
            icon: Users,
            color: 'from-blue-500 to-cyan-600',
            href: '/employees/new'
          },
          {
            title: 'Upload CNAB',
            description: 'Processar folha de pagamento',
            icon: Upload,
            color: 'from-green-500 to-emerald-600',
            href: '/cnab/upload'
          },
          {
            title: 'Adiantamentos',
            description: 'Gerenciar solicitações',
            icon: CreditCard,
            color: 'from-amber-500 to-orange-600',
            href: '/advances'
          },
          {
            title: 'Relatórios',
            description: 'Relatórios da empresa',
            icon: BarChart3,
            color: 'from-purple-500 to-indigo-600',
            href: '/reports'
          }
        ]
      
      case 'FUNDING':
        return [
          {
            title: 'Performance',
            description: 'ROI e métricas de retorno',
            icon: TrendingUp,
            color: 'from-emerald-500 to-green-600',
            href: '/analytics'
          },
          {
            title: 'Portfólio',
            description: 'Empresas financiadas',
            icon: Building2,
            color: 'from-blue-500 to-indigo-600',
            href: '/portfolio'
          },
          {
            title: 'Relatórios',
            description: 'Análise de investimentos',
            icon: FileText,
            color: 'from-purple-500 to-pink-600',
            href: '/reports'
          },
          {
            title: 'Configurações',
            description: 'Parâmetros de financiamento',
            icon: Settings,
            color: 'from-orange-500 to-red-600',
            href: '/funding-settings'
          }
        ]
      
      default:
        return []
    }
  }

  const quickActions = getQuickActions()

  const handleActionClick = (href: string) => {
    router.push(href)
  }

  if (quickActions.length === 0) return null

  return (
    <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Plus className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">
              Ações Rápidas
            </CardTitle>
            <p className="text-gray-600 text-xs">Acesso às funcionalidades</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {quickActions.map((action, index) => {
          const Icon = action.icon
          return (
            <Button
              key={index}
              variant="ghost"
              className="w-full h-auto p-3 justify-start hover:bg-white/60 transition-all duration-200 border border-white/40 hover:border-white/60 hover:shadow-md"
              onClick={() => handleActionClick(action.href)}
            >
              <div className={`p-2 rounded-lg bg-gradient-to-br ${action.color} text-white mr-3 shadow-sm flex-shrink-0`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-left flex-1 min-w-0">
                <div className="font-semibold text-gray-900 text-sm leading-tight truncate">
                  {action.title}
                </div>
                <div className="text-xs text-gray-600 leading-relaxed truncate">
                  {action.description}
                </div>
              </div>
            </Button>
          )
        })}
      </CardContent>
    </Card>
  )
} 