'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import FormLayout from '@/components/layout/form-layout'
import { useAuthStore } from '@/stores/auth-store'
import { Company } from '@/types'
import { Building2 } from 'lucide-react'
import CompanyForm from '@/components/forms/company-form'
import { companiesAPI } from '@/lib/client'

export default function NewCompanyPage() {
  const router = useRouter()
  const { user } = useAuthStore()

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

  const handleSave = async (companyData: Company) => {
    try {
      await companiesAPI.create(companyData as any)
      router.push('/companies')
    } catch (error) {
      console.error('Erro ao criar empresa:', error)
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
        />
      </FormLayout>
    </MainLayout>
  )
} 