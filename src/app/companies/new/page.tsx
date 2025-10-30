'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import MainLayout from '@/components/layout/main-layout'
import FormLayout from '@/components/layout/form-layout'
import { useAuthStore } from '@/stores/auth-store'
import { Company } from '@/types'
import { Building2 } from 'lucide-react'
import CompanyForm from '@/components/forms/company-form'

export default function NewCompanyPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)

  // Check permissions
  if (!user || user.role !== 'ADMIN') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas administradores podem criar empresas.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  const handleSave = async (_created: Company) => {
    setIsLoading(true)
    try {
      toast.success('Empresa criada com sucesso!')
      setTimeout(() => {
        router.push('/companies')
      }, 1000)
    } catch (error) {
      console.error('Erro pós-criação de empresa:', error)
      toast.error('Erro ao finalizar criação. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    router.push('/companies')
  }

  return (
    <MainLayout>
      <FormLayout
        title="Nova Empresa"
        subtitle="Cadastre uma nova empresa no sistema"
        icon={Building2}
      >
        <CompanyForm 
          onSave={handleSave}
          onCancel={handleCancel}
          loading={isLoading}
        />
      </FormLayout>
    </MainLayout>
  )
} 