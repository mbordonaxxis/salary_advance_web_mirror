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
  Wallet
} from 'lucide-react'

interface StatCard {
  title: string
  value: string
  change?: {
    value: number
    type: 'increase' | 'decrease' | 'neutral'
    formatted: string
  }
  icon: React.ComponentType<{ className?: string }>
  color: string
  bgColor: string
}

export default function StatsCards() {
  // Dados mocados para os cards principais
  const statsData: StatCard[] = [
    {
      title: 'Total de Adiantamentos',
      value: '18.930',
      change: {
        value: 12.3,
        type: 'increase',
        formatted: '+12.3%'
      },
      icon: CreditCard,
      color: 'text-blue-600',
      bgColor: 'from-blue-500 to-indigo-600'
    },
    {
      title: 'Volume Financeiro',
      value: 'R$ 14.5M',
      change: {
        value: 8.7,
        type: 'increase',
        formatted: '+8.7%'
      },
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'from-green-500 to-emerald-600'
    },
    {
      title: 'Empresas Ativas',
      value: '89',
      change: {
        value: 5.2,
        type: 'increase',
        formatted: '+5.2%'
      },
      icon: Building2,
      color: 'text-purple-600',
      bgColor: 'from-purple-500 to-pink-600'
    },
    {
      title: 'Funcionários Ativos',
      value: '5.420',
      change: {
        value: 15.8,
        type: 'increase',
        formatted: '+15.8%'
      },
      icon: Users,
      color: 'text-orange-600',
      bgColor: 'from-orange-500 to-red-600'
    },
    {
      title: 'Taxa de Aprovação',
      value: '94.5%',
      change: {
        value: 2.3,
        type: 'increase',
        formatted: '+2.3%'
      },
      icon: CheckCircle,
      color: 'text-emerald-600',
      bgColor: 'from-emerald-500 to-green-600'
    },
    {
      title: 'Tempo Médio',
      value: '2.4h',
      change: {
        value: -12.5,
        type: 'decrease',
        formatted: '-12.5%'
      },
      icon: Clock,
      color: 'text-cyan-600',
      bgColor: 'from-cyan-500 to-blue-600'
    }
  ]

  const getTrendIcon = (type: 'increase' | 'decrease' | 'neutral') => {
    switch (type) {
      case 'increase':
        return <TrendingUp className="w-4 h-4 text-green-600" />
      case 'decrease':
        return <TrendingDown className="w-4 h-4 text-red-600" />
      default:
        return <TrendingUp className="w-4 h-4 text-gray-600" />
    }
  }

  const getChangeColor = (type: 'increase' | 'decrease' | 'neutral') => {
    switch (type) {
      case 'increase':
        return 'text-green-600'
      case 'decrease':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
      {statsData.map((stat, index) => {
        const Icon = stat.icon
        
        return (
          <Card key={index} className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className={`w-12 h-12 bg-gradient-to-br ${stat.bgColor} rounded-xl flex items-center justify-center shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                {stat.change && (
                  <div className="flex items-center gap-1">
                    {getTrendIcon(stat.change.type)}
                    <span className={`text-sm font-medium ${getChangeColor(stat.change.type)}`}>
                      {stat.change.formatted}
                    </span>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
} 