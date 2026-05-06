'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Settings, 
  Wifi, 
  Database, 
  Shield, 
  Clock,
  CheckCircle,
  AlertTriangle,
  Activity
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { dashboardAdminAPI } from '@/lib/client'

interface SystemStatus {
  service: string
  status: 'online' | 'offline' | 'warning'
  lastCheck: string
  responseTime?: string
}

export default function SystemStatus() {
  const { user } = useAuthStore()
  const [systemStatus, setSystemStatus] = useState<SystemStatus[]>([])
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const mapUpDown = (value: any): 'online' | 'offline' => {
    return String(value).toLowerCase() === 'up' ? 'online' : 'offline'
  }

  useEffect(() => {
    const load = async () => {
      try {
        if (user?.role === 'ADMIN') {
          const resp: any = await dashboardAdminAPI.getSystemStatus()
          const now = new Date()
          const items: SystemStatus[] = [
            { service: 'BFF', status: mapUpDown(resp?.bff), lastCheck: now.toLocaleTimeString('pt-BR') },
            { service: 'API SalaryAdvance', status: mapUpDown(resp?.salary_advance_api), lastCheck: now.toLocaleTimeString('pt-BR') },
            { service: 'Base de Dados', status: mapUpDown(resp?.db), lastCheck: now.toLocaleTimeString('pt-BR') },
            { service: 'Kafka', status: mapUpDown(resp?.kafka), lastCheck: now.toLocaleTimeString('pt-BR') },
            { service: 'S3', status: mapUpDown(resp?.s3), lastCheck: now.toLocaleTimeString('pt-BR') },
          ]
          setSystemStatus(items)
          setLastUpdated(now)
        } else {
          // Fallback simples para não ADMIN
          setSystemStatus([
            { service: 'Portal Web', status: 'online', lastCheck: new Date().toLocaleTimeString('pt-BR'), responseTime: '—' }
          ])
          setLastUpdated(new Date())
        }
      } catch {
        // Em erro, manter estado mínimo
        setSystemStatus([
          { service: 'Status indisponível', status: 'offline', lastCheck: new Date().toLocaleTimeString('pt-BR') }
        ])
        setLastUpdated(new Date())
      }
    }
    load()

    const interval = setInterval(load, 30000)
    return () => clearInterval(interval)
  }, [user])

  const getStatusIcon = (status: SystemStatus['status']) => {
    switch (status) {
      case 'online':
        return <CheckCircle className="w-3 h-3 text-green-600" />
      case 'warning':
        return <AlertTriangle className="w-3 h-3 text-yellow-600" />
      case 'offline':
        return <AlertTriangle className="w-3 h-3 text-red-600" />
      default:
        return <CheckCircle className="w-3 h-3 text-gray-600" />
    }
  }

  const getStatusColor = (status: SystemStatus['status']) => {
    switch (status) {
      case 'online':
        return 'bg-green-100 text-green-700 border-green-200'
      case 'warning':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'offline':
        return 'bg-red-100 text-red-700 border-red-200'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getStatusLabel = (status: SystemStatus['status']) => {
    switch (status) {
      case 'online':
        return 'Online'
      case 'warning':
        return 'Lento'
      case 'offline':
        return 'Offline'
      default:
        return 'Desconhecido'
    }
  }

  const getServiceIcon = (service: string) => {
    if (service.includes('API')) return <Wifi className="w-3 h-3 text-blue-600" />
    if (service.includes('Base de Dados')) return <Database className="w-3 h-3 text-purple-600" />
    if (service.includes('Kafka')) return <Activity className="w-3 h-3 text-green-600" />
    if (service.includes('S3')) return <Shield className="w-3 h-3 text-orange-600" />
    return <Settings className="w-3 h-3 text-gray-600" />
  }

  const overallStatus = systemStatus.length > 0 && systemStatus.every(s => s.status === 'online') 
    ? 'online' 
    : systemStatus.some(s => s.status === 'offline') 
    ? 'offline' 
    : 'warning'

  return (
    <Card className="bg-white border border-gray-100 shadow-sm h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-lg ${
            overallStatus === 'online' 
              ? 'bg-gradient-to-br from-green-500 to-emerald-600 shadow-green-500/25' 
              : overallStatus === 'warning'
              ? 'bg-gradient-to-br from-yellow-500 to-orange-600 shadow-yellow-500/25'
              : 'bg-gradient-to-br from-red-500 to-pink-600 shadow-red-500/25'
          }`}>
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">
              Status do Sistema
            </CardTitle>
            <p className="text-gray-600 text-xs">Monitoramento em tempo real</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5 h-[calc(100%-80px)] overflow-y-auto">
        <div className="flex items-center justify-between p-2 bg-white/60 rounded-lg border border-white/40">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${
              overallStatus === 'online' 
                ? 'bg-green-500 animate-pulse' 
                : overallStatus === 'warning'
                ? 'bg-yellow-500 animate-pulse'
                : 'bg-red-500 animate-pulse'
            }`} />
            <span className="text-xs font-medium text-gray-700">Status Geral</span>
          </div>
          <Badge className={`text-xs ${getStatusColor(overallStatus)}`}>
            {getStatusLabel(overallStatus)}
          </Badge>
        </div>

        <div className="space-y-1">
          {systemStatus.map((status, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-white/40 rounded-lg border border-white/30 hover:bg-white/60 transition-all duration-200">
              <div className="flex items-center gap-2">
                {getServiceIcon(status.service)}
                <div>
                  <p className="text-xs font-medium text-gray-900">{status.service}</p>
                  <p className="text-xs text-gray-600">
                    {status.lastCheck}{status.responseTime ? ` • ${status.responseTime}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {getStatusIcon(status.status)}
                <Badge className={`text-xs ${getStatusColor(status.status)}`}>
                  {getStatusLabel(status.status)}
                </Badge>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-white/40 space-y-1">
          <div className="flex items-center justify-between p-2 bg-white/40 rounded-lg border border-white/30 hover:bg-white/60 transition-all duration-200">
            <div className="flex items-center gap-2">
              <Clock className="w-3 h-3 text-blue-600" />
              <div>
                <p className="text-xs font-medium text-gray-900">Última Verificação</p>
                <p className="text-xs text-gray-600">{lastUpdated.toLocaleString('pt-BR')}</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 