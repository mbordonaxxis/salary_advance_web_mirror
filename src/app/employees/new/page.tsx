'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import FormLayout from '@/components/layout/form-layout'
import { EmployeeForm } from '@/components/forms/employee-form'
import { Employee } from '@/types'
import { useAuthStore } from '@/stores/auth-store'
import { Users } from 'lucide-react'

export default function NewEmployeePage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)

  const handleSave = async (data: Partial<Employee>) => {
    try {
      setIsLoading(true)
      const { employeesAPI } = await import('@/lib/api')
      const { user } = useAuthStore.getState()
      const companyId = (user as any)?.company_id || (user as any)?.tenant_id
      if (!companyId) throw new Error('CompanyId não encontrado')
      const newEmployee = await employeesAPI.create(companyId, {
        ...data,
        company_id: companyId,
        tenant_id: companyId,
      })
      console.log('Funcionário criado:', newEmployee)
      router.push('/employees')
    } catch (error) {
      console.error('Erro ao salvar funcionário:', error)
      alert('Erro ao salvar funcionário. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    router.push('/employees')
  }

  // Check permissions
  if (!user || user.role !== 'COMPANY') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas empresas podem criar funcionários.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <FormLayout
        title="Novo Funcionário"
        subtitle="Cadastre um novo funcionário na sua empresa"
        icon={Users}
      >
        <EmployeeForm
          onSave={handleSave}
          onCancel={handleCancel}
          isLoading={isLoading}
        />
      </FormLayout>
    </MainLayout>
  )
} 