'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import MainLayout from '@/components/layout/main-layout'
import FormLayout from '@/components/layout/form-layout'
import { useAuthStore } from '@/stores/auth-store'
import { Funding } from '@/types'
import { Wallet } from 'lucide-react'
import FundingForm from '@/components/forms/funding-form'

export default function NewFundingPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)

  // Check permissions
  if (!user || user.role !== 'ADMIN') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas administradores podem criar fundings.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  const handleSave = async (fundingData: Funding) => {
    // O funding já foi criado pelo formulário, apenas redireciona
    toast.success('Funding criado com sucesso!')
    // Pequeno delay para garantir que o toast seja exibido
    setTimeout(() => {
      router.push('/fundings')
    }, 1000)
  }

  const handleCancel = () => {
    router.push('/fundings')
  }

  return (
    <MainLayout>
      <FormLayout
        title="Nova Funding"
        subtitle="Cadastre uma nova empresa de funding no sistema"
        icon={Wallet}
      >
        <FundingForm 
          onSave={handleSave}
          onCancel={handleCancel}
          loading={isLoading}
        />
      </FormLayout>
    </MainLayout>
  )
} 