'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import FormLayout from '@/components/layout/form-layout'
import { useAuthStore } from '@/stores/auth-store'
import { Funding } from '@/types'
import { mockAPI } from '@/lib/mock-data'
import { Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import FundingForm from '@/components/forms/funding-form'

interface EditFundingPageProps {
  params: Promise<{
    id: string
  }>
}

export default function EditFundingPage({ params }: EditFundingPageProps) {
  const router = useRouter()
  const { user } = useAuthStore()
  const [funding, setFunding] = useState<Funding | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadFunding = async () => {
      try {
        setLoading(true)
        const resolvedParams = await params
        const fundingData = await mockAPI.fundings.get(resolvedParams.id)
        setFunding(fundingData)
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar funding')
      } finally {
        setLoading(false)
      }
    }

    loadFunding()
  }, [params])

  const handleSave = async (fundingData: Funding) => {
    try {
      const resolvedParams = await params
      await mockAPI.fundings.update(resolvedParams.id, fundingData)
      router.push('/fundings')
    } catch (error) {
      console.error('Erro ao atualizar funding:', error)
    }
  }

  const handleCancel = () => {
    router.push('/fundings')
  }

  // Check permissions
  if (!user || user.role !== 'ADMIN') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas administradores podem editar fundings.</p>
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
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent mb-4"></div>
            <p className="text-gray-600">Carregando funding...</p>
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
            <Wallet className="w-16 h-16 text-red-400 mx-auto mb-4" />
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
        title="Editar Funding"
        subtitle={funding ? `Editando: ${funding.name}` : 'Carregando funding...'}
        icon={Wallet}
      >
        <FundingForm 
          funding={funding}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      </FormLayout>
    </MainLayout>
  )
} 