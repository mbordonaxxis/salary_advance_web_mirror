'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import FormLayout from '@/components/layout/form-layout'
import { useAuthStore } from '@/stores/auth-store'
import { Provider } from '@/types'
import { providersAPI } from '@/lib/client'
import { Handshake } from 'lucide-react'
import { Button } from '@/components/ui/button'
import ProviderForm from '@/components/forms/provider-form'
import ProviderCompaniesManager from '@/components/provider-companies-manager'
import { toast } from 'react-hot-toast'

interface EditProviderPageProps {
  params: Promise<{
    id: string
  }>
}

export default function EditProviderPage({ params }: EditProviderPageProps) {
  const router = useRouter()
  const { user } = useAuthStore()
  const [provider, setProvider] = useState<Provider | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadProvider = async () => {
      try {
        setLoading(true)
        const resolvedParams = await params
        const resp: any = await providersAPI.get(resolvedParams.id)
        setProvider(resp?.data || resp)
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar parceiro')
      } finally {
        setLoading(false)
      }
    }

    loadProvider()
  }, [params])

  const handleSave = async (providerData: Provider) => {
    try {
      const resolvedParams = await params
      await providersAPI.update(resolvedParams.id, providerData)
      toast.success('Parceiro atualizado com sucesso!')
      setTimeout(() => {
        router.push('/providers')
      }, 1000)
    } catch (error) {
      console.error('Erro ao atualizar provider:', error)
      toast.error('Erro ao atualizar parceiro. Tente novamente.')
    }
  }

  const handleCancel = () => {
    router.push('/providers')
  }

  // Check permissions
  if (!user || user.role !== 'ADMIN') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Handshake className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas administradores podem editar parceiros.</p>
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
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent mb-4"></div>
            <p className="text-gray-600">Carregando parceiro...</p>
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
            <Handshake className="w-16 h-16 text-red-400 mx-auto mb-4" />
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
        title="Editar Parceiro"
        subtitle={provider ? `Editando: ${provider.name}` : 'Carregando parceiro...'}
        icon={Handshake}
      >
        <ProviderForm 
          provider={provider}
          onSave={handleSave}
          onCancel={handleCancel}
        />
        
        {/* Seção de Gerenciamento de Companies - Apenas para ADMIN e parceiro existente */}
        {user?.role === 'ADMIN' && provider && (
          <div className="mt-8">
            <ProviderCompaniesManager providerId={provider.id} />
          </div>
        )}
      </FormLayout>
    </MainLayout>
  )
}

