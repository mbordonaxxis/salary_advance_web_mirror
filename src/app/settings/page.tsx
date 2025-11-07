'use client'

import React from 'react'
import MainLayout from '@/components/layout/main-layout'
import { Settings, Inbox } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'

export default function SettingsPage() {
  const { user } = useAuthStore()

  // Check permissions - apenas ADMIN
  if (!user || user.role !== 'ADMIN') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Settings className="w-16 h-16 text-gray-400 mx-auto mb-4" />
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
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
          <div className="text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Inbox className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Nenhuma configuração adicionada
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              As configurações gerais aparecerão aqui.
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  )
} 