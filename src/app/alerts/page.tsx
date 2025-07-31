'use client'

import React from 'react'
import MainLayout from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, Construction } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'

export default function AlertsPage() {
  const { user } = useAuthStore()

  // Check permissions
  if (!user || !['ADMIN', 'COMPANY', 'FUNDING'].includes(user.role)) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <AlertTriangle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Você não tem permissão para acessar esta página.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-6">
        <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-xl shadow-blue-500/5">
          <CardHeader className="text-center py-12">
            <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Construction className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900 mb-4">
              Sistema de Alertas
            </CardTitle>
            <p className="text-gray-600 max-w-md mx-auto">
              Esta página está em desenvolvimento. Em breve você poderá visualizar e gerenciar alertas do sistema.
            </p>
          </CardHeader>
          <CardContent></CardContent>
        </Card>
      </div>
    </MainLayout>
  )
} 