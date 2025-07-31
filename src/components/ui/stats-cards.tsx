'use client'

import React from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface StatCard {
  title: string
  value: string | number
  change?: {
    value: string
    type: 'up' | 'down'
    color?: string
  }
  icon: React.ReactNode
  bgColor: string
}

interface StatsCardsProps {
  stats: StatCard[]
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const getTrendIcon = (type: 'up' | 'down') => {
    switch (type) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-600" />
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-600" />
    }
  }

  const getChangeColor = (type: 'up' | 'down', customColor?: string) => {
    if (customColor) return customColor
    switch (type) {
      case 'up':
        return 'text-green-600'
      case 'down':
        return 'text-red-600'
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index} className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.bgColor} rounded-xl flex items-center justify-center shadow-lg`}>
                {stat.icon}
              </div>
              {stat.change && (
                <div className="flex items-center gap-1">
                  {getTrendIcon(stat.change.type)}
                  <span className={`text-sm font-medium ${getChangeColor(stat.change.type, stat.change.color)}`}>
                    {stat.change.value}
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
      ))}
    </div>
  )
} 