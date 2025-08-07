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

interface SystemStatus {
  service: string
  status: 'online' | 'offline' | 'warning'
  lastCheck: string
  responseTime?: string
}

export default function SystemStatus() {
  const [systemStatus, setSystemStatus] = useState<SystemStatus[]>([
    {
      service: 'API Principal',
      status: 'online',
      lastCheck: 'Há 1min',
      responseTime: '124ms'
    },
    {
      service: 'Base de Dados',
      status: 'online',
      lastCheck: 'Há 1min',
      responseTime: '199ms'
    },
    {
      service: 'CNAB',
      status: 'online',
      lastCheck: 'Há 3min',
      responseTime: '175ms'
    },
    {
      service: 'Pagamentos',
      status: 'warning',
      lastCheck: 'Há 5min',
      responseTime: '194ms'
    }
  ])

  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  useEffect(() => {
    // Simular atualizações periódicas do status
    const interval = setInterval(() => {
      setSystemStatus(prev => prev.map(status => ({
        ...status,
        lastCheck: `Há ${Math.floor(Math.random() * 5) + 1}min`,
        responseTime: `${Math.floor(Math.random() * 200) + 10}ms`
      })))
      setLastUpdated(new Date())
    }, 30000) // Atualiza a cada 30 segundos

    return () => clearInterval(interval)
  }, [])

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
    if (service.includes('CNAB')) return <Activity className="w-3 h-3 text-green-600" />
    if (service.includes('Pagamentos')) return <Shield className="w-3 h-3 text-orange-600" />
    return <Settings className="w-3 h-3 text-gray-600" />
  }

  const overallStatus = systemStatus.every(s => s.status === 'online') 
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
        
        {/* Status Geral */}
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

        {/* Serviços Individuais */}
        <div className="space-y-1">
          {systemStatus.map((status, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-white/40 rounded-lg border border-white/30 hover:bg-white/60 transition-all duration-200">
              <div className="flex items-center gap-2">
                {getServiceIcon(status.service)}
                <div>
                  <p className="text-xs font-medium text-gray-900">{status.service}</p>
                  <p className="text-xs text-gray-600">
                    {status.lastCheck} • {status.responseTime}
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

        {/* Informações do Sistema */}
        <div className="pt-2 border-t border-white/40 space-y-1">
          {/* Última Verificação */}
          <div className="flex items-center justify-between p-2 bg-white/40 rounded-lg border border-white/30 hover:bg-white/60 transition-all duration-200">
            <div className="flex items-center gap-2">
              <Clock className="w-3 h-3 text-blue-600" />
              <div>
                <p className="text-xs font-medium text-gray-900">Última Verificação</p>
                <p className="text-xs text-gray-600">Monitoramento ativo</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-600">18:48</span>
            </div>
          </div>

          {/* Versão */}
          <div className="flex items-center justify-between p-2 bg-white/40 rounded-lg border border-white/30 hover:bg-white/60 transition-all duration-200">
            <div className="flex items-center gap-2">
              <Settings className="w-3 h-3 text-purple-600" />
              <div>
                <p className="text-xs font-medium text-gray-900">Versão</p>
                <p className="text-xs text-gray-600">Sistema atual</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-600 font-mono">v2.1.0</span>
            </div>
          </div>

          {/* Ambiente */}
          <div className="flex items-center justify-between p-2 bg-white/40 rounded-lg border border-white/30 hover:bg-white/60 transition-all duration-200">
            <div className="flex items-center gap-2">
              <Database className="w-3 h-3 text-green-600" />
              <div>
                <p className="text-xs font-medium text-gray-900">Ambiente</p>
                <p className="text-xs text-gray-600">Configuração</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Badge className="text-xs bg-blue-100 text-blue-700 border-blue-200">
                Desenvolvimento
              </Badge>
            </div>
          </div>

          {/* Uptime */}
          <div className="flex items-center justify-between p-2 bg-white/40 rounded-lg border border-white/30 hover:bg-white/60 transition-all duration-200">
            <div className="flex items-center gap-2">
              <Activity className="w-3 h-3 text-orange-600" />
              <div>
                <p className="text-xs font-medium text-gray-900">Uptime</p>
                <p className="text-xs text-gray-600">Disponibilidade</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-600 font-mono">99.9%</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 