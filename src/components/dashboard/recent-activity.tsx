'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { 
  CheckCircle, 
  UserPlus, 
  Upload, 
  Clock,
  CreditCard,
  AlertCircle,
  ArrowRight
} from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

interface ActivityItem {
  id: string
  type: string
  description: string
  amount?: number
  timestamp: string
  user: string
}

interface RecentActivityProps {
  activities: ActivityItem[]
  maxItems?: number
}

export default function RecentActivity({ activities, maxItems = 8 }: RecentActivityProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'advance_approved':
        return { icon: CheckCircle, color: 'text-emerald-600', bgColor: 'bg-emerald-100' }
      case 'advance_requested':
        return { icon: Clock, color: 'text-amber-600', bgColor: 'bg-amber-100' }
      case 'advance_rejected':
        return { icon: AlertCircle, color: 'text-red-600', bgColor: 'bg-red-100' }
      case 'employee_added':
        return { icon: UserPlus, color: 'text-blue-600', bgColor: 'bg-blue-100' }
      case 'cnab_uploaded':
        return { icon: Upload, color: 'text-purple-600', bgColor: 'bg-purple-100' }
      case 'payment_processed':
        return { icon: CreditCard, color: 'text-emerald-600', bgColor: 'bg-emerald-100' }
      default:
        return { icon: AlertCircle, color: 'text-gray-600', bgColor: 'bg-gray-100' }
    }
  }

  const getActivityBadge = (type: string) => {
    switch (type) {
      case 'advance_approved':
        return { label: 'Aprovado', variant: 'default' as const, color: 'bg-emerald-100 text-emerald-700 border-emerald-200' }
      case 'advance_requested':
        return { label: 'Pendente', variant: 'secondary' as const, color: 'bg-amber-100 text-amber-700 border-amber-200' }
      case 'advance_rejected':
        return { label: 'Rejeitado', variant: 'destructive' as const, color: 'bg-red-100 text-red-700 border-red-200' }
      case 'employee_added':
        return { label: 'Novo', variant: 'default' as const, color: 'bg-blue-100 text-blue-700 border-blue-200' }
      case 'cnab_uploaded':
        return { label: 'Processado', variant: 'default' as const, color: 'bg-purple-100 text-purple-700 border-purple-200' }
      case 'payment_processed':
        return { label: 'Pago', variant: 'default' as const, color: 'bg-emerald-100 text-emerald-700 border-emerald-200' }
      default:
        return { label: 'Atividade', variant: 'outline' as const, color: 'bg-gray-100 text-gray-700 border-gray-200' }
    }
  }

  const displayedActivities = activities.slice(0, maxItems)

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between text-xl font-bold text-gray-900">
          <span>Atividade Recente</span>
          <Badge variant="outline" className="text-xs font-medium px-3 py-1 bg-gray-50 text-gray-600 border-gray-200">
            {activities.length} atividades
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {displayedActivities.length === 0 ? (
          <div className="text-center py-12 px-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 font-medium">Nenhuma atividade recente</p>
            <p className="text-sm text-gray-400 mt-1">As atividades aparecerão aqui quando ocorrerem</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {displayedActivities.map((activity, index) => {
              const { icon: Icon, color, bgColor } = getActivityIcon(activity.type)
              const badge = getActivityBadge(activity.type)
              
              return (
                <div 
                  key={activity.id} 
                  className={`px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer group ${
                    index === 0 ? 'bg-blue-50/30' : ''
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    {/* Icon */}
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full ${bgColor} flex items-center justify-center shadow-sm`}>
                      <Icon className={`w-5 h-5 ${color}`} />
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-gray-900 leading-tight">
                            {activity.description}
                          </p>
                          <div className="flex items-center space-x-3 mt-2">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badge.color}`}>
                              {badge.label}
                            </span>
                            {activity.amount && (
                              <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                                {formatCurrency(activity.amount)}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {/* Arrow indicator */}
                        <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-gray-400 transition-colors flex-shrink-0 mt-1" />
                      </div>
                      
                      {/* Footer */}
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-2">
                          <Avatar className="w-6 h-6 border-2 border-white shadow-sm">
                            <AvatarFallback className="text-xs bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700 font-semibold">
                              {activity.user.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-gray-600">
                            {activity.user}
                          </span>
                        </div>
                        <span className="text-gray-400 font-medium">
                          {formatDate(activity.timestamp, 'datetime')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
        
        {activities.length > maxItems && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
            <button className="w-full text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors flex items-center justify-center space-x-2 py-2">
              <span>Ver todas as atividades</span>
              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-600 border-blue-200">
                +{activities.length - maxItems}
              </Badge>
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  )
} 