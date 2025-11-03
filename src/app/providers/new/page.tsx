'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import MainLayout from '@/components/layout/main-layout'
import FormLayout from '@/components/layout/form-layout'
import { useAuthStore } from '@/stores/auth-store'
import { Provider } from '@/types'
import { Handshake } from 'lucide-react'
import ProviderForm from '@/components/forms/provider-form'

export default function NewProviderPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)

  // Check permissions
  if (!user || user.role !== 'ADMIN') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Handshake className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas administradores podem criar providers.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  const handleSave = async (_created: Provider) => {
    setIsLoading(true)
    try {
      toast.success('Provider criado com sucesso!')
      setTimeout(() => {
        router.push('/providers')
      }, 1000)
    } catch (error) {
      console.error('Erro pós-criação de provider:', error)
      toast.error('Erro ao finalizar criação. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    router.push('/providers')
  }

  return (
    <MainLayout>
      <FormLayout
        title="Novo Provider"
        subtitle="Cadastre um novo provider no sistema"
        icon={Handshake}
      >
        <ProviderForm 
          onSave={handleSave}
          onCancel={handleCancel}
          loading={isLoading}
        />
      </FormLayout>
    </MainLayout>
  )
}

