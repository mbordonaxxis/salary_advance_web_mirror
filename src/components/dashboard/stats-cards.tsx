'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  TrendingUp, 
  TrendingDown, 
  Building2, 
  Users, 
  CreditCard, 
  DollarSign,
  CheckCircle,
  Clock,
  Wallet,
  FileText,
  Target,
  Activity
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'

type Role = 'ADMIN' | 'COMPANY' | 'FUNDING'

interface AdminStatsProps {
  companies?: number
  employees?: number
  advances?: number
  total_amount?: number
  total_fees?: number
  approval_rate?: number
  pending_today?: number
}

interface CompanyStatsProps {
  active_employees?: number
  payroll_amount?: number
  advances_month?: number
  amount_month?: number
  total_fees?: number
  pending_approvals?: number
}

interface FundingStatsProps {
  roi?: number
  total_invested?: number
  active_advances?: number
  default_rate?: number
  total_fees?: number
}

export default function StatsCards({
  roleOverride,
  admin,
  company,
  funding,
}: {
  roleOverride?: Role
  admin?: AdminStatsProps
  company?: CompanyStatsProps
  funding?: FundingStatsProps
}) {
  const { user } = useAuthStore()
  const role: Role | undefined = roleOverride || (user?.role as Role)

  const formatMoney = (v?: number) =>
    typeof v === 'number' ? `R$ ${v.toLocaleString('pt-BR')}` : '—'

  const formatPercent = (v?: number) =>
    typeof v === 'number' ? `${v.toFixed(1)}%` : '—'

  const getStatsData = () => {
    switch (role) {
      case 'COMPANY':
        return [
          { title: 'Adiantamentos do Mês', value: String(company?.advances_month ?? '—'), icon: CheckCircle, bgColor: 'from-emerald-500 to-green-600' },
          { title: 'Valor no Mês', value: formatMoney(company?.amount_month), icon: DollarSign, bgColor: 'from-green-500 to-emerald-600' },
          { title: 'Funcionários Ativos', value: String(company?.active_employees ?? '—'), icon: Users, bgColor: 'from-blue-500 to-indigo-600' },
          { title: 'Folha (mês)', value: formatMoney(company?.payroll_amount), icon: Wallet, bgColor: 'from-purple-500 to-pink-600' },
          { title: 'Tarifas Totais', value: formatMoney(company?.total_fees), icon: CreditCard, bgColor: 'from-orange-500 to-red-600' },
          { title: 'Pendências de Aprovação', value: String(company?.pending_approvals ?? '—'), icon: FileText, bgColor: 'from-cyan-500 to-blue-600' },
        ]
      case 'ADMIN':
        return [
          { title: 'Total de Adiantamentos', value: String(admin?.advances ?? '—'), icon: CreditCard, bgColor: 'from-blue-500 to-indigo-600' },
          { title: 'Volume Financeiro', value: formatMoney(admin?.total_amount), icon: DollarSign, bgColor: 'from-green-500 to-emerald-600' },
          { title: 'Empresas', value: String(admin?.companies ?? '—'), icon: Building2, bgColor: 'from-purple-500 to-pink-600' },
          { title: 'Funcionários', value: String(admin?.employees ?? '—'), icon: Users, bgColor: 'from-orange-500 to-red-600' },
          { title: 'Taxa de Aprovação', value: formatPercent(admin?.approval_rate), icon: CheckCircle, bgColor: 'from-emerald-500 to-green-600' },
          { title: 'Pendentes Hoje', value: String(admin?.pending_today ?? '—'), icon: Clock, bgColor: 'from-cyan-500 to-blue-600' },
        ]
      case 'FUNDING':
        return [
          { title: 'ROI Total', value: formatPercent(funding?.roi), icon: TrendingUp, bgColor: 'from-green-500 to-emerald-600' },
          { title: 'Total Investido', value: formatMoney(funding?.total_invested), icon: Wallet, bgColor: 'from-blue-500 to-indigo-600' },
          { title: 'Adiantamentos Ativos', value: String(funding?.active_advances ?? '—'), icon: Activity, bgColor: 'from-purple-500 to-pink-600' },
          { title: 'Inadimplência', value: formatPercent(funding?.default_rate), icon: Target, bgColor: 'from-emerald-500 to-green-600' },
          { title: 'Tarifas Totais', value: formatMoney(funding?.total_fees), icon: DollarSign, bgColor: 'from-orange-500 to-red-600' },
        ]
      default:
        return []
    }
  }

  const statsData = getStatsData()

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {statsData.map((stat, index) => {
        const Icon = stat.icon
        return (
          <Card key={index} className="bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 bg-gradient-to-br ${stat.bgColor} rounded-lg flex items-center justify-center shadow-sm`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div>
                <p className="text-xs font-medium text-gray-600 mb-1">{stat.title}</p>
                <p className="text-lg font-bold text-gray-900">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
} 