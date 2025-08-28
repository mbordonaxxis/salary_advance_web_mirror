'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import FormLayout from '@/components/layout/form-layout'
import { useAuthStore } from '@/stores/auth-store'
import { Company } from '@/types'
import { companiesAPI } from '@/lib/client'
import { Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import CompanyForm from '@/components/forms/company-form'
import CompanyFundingManager from '@/components/company-funding-manager'

interface EditCompanyPageProps {
  params: Promise<{
    id: string
  }>
}

export default function EditCompanyPage({ params }: EditCompanyPageProps) {
  const router = useRouter()
  const { user } = useAuthStore()
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadCompany = async () => {
      try {
        setLoading(true)
        const resolvedParams = await params
        const resp: any = await companiesAPI.get(resolvedParams.id)
        setCompany(resp?.data || resp)
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar empresa')
      } finally {
        setLoading(false)
      }
    }

    loadCompany()
  }, [params])

  const handleSave = async (companyData: Company) => {
    try {
      const resolvedParams = await params
      await companiesAPI.update(resolvedParams.id, companyData)
      router.push('/companies')
    } catch (error) {
      console.error('Erro ao atualizar empresa:', error)
    }
  }

  const handleCancel = () => {
    router.push('/companies')
  }

  // Check permissions
  if (!user || user.role !== 'ADMIN') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas administradores podem editar empresas.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mb-4"></div>
            <p className="text-gray-600">Carregando empresa...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (error) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Building2 className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Erro ao carregar</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={handleCancel} variant="outline">
              Voltar para lista
            </Button>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <FormLayout
        title="Editar Empresa"
        subtitle={company ? `Editando: ${company.name}` : 'Carregando empresa...'}
        icon={Building2}
      >
        <CompanyForm 
          company={company}
          onSave={handleSave}
          onCancel={handleCancel}
        />
        
        {/* Fundings Associados - Apenas para ADMIN */}
        {user?.role === 'ADMIN' && company && (
          <div className="mt-8">
            <CompanyFundingManager companyId={company.id} />
          </div>
        )}
      </FormLayout>
    </MainLayout>
  )
} 