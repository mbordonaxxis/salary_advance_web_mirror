'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import FormLayout from '@/components/layout/form-layout'
import { EmployeeForm } from '@/components/forms/employee-form'
import { Employee } from '@/types'
import { useAuthStore } from '@/stores/auth-store'
import { employeesAPI } from '@/lib/api'
import { Users } from 'lucide-react'

export default function EditEmployeePage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuthStore()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [loading, setLoading] = useState(true)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    console.log('🔍 EditEmployeePage - useEffect triggered, user:', user)
    loadEmployee()
  }, [params.id, user])

  const loadEmployee = async () => {
    try {
      setLoading(true)
      console.log('🔍 EditEmployeePage - Carregando funcionário:', params.id)
      console.log('🔍 EditEmployeePage - User disponível:', user)
      
      // Aguardar user estar disponível
      if (!user) {
        console.log('🔍 EditEmployeePage - User não disponível, aguardando...')
        return
      }
      
      const companyId = (user as any)?.company_id || (user as any)?.tenant_id
      if (!companyId) return
      const response = await employeesAPI.get(companyId, params.id as string) as any
      const foundEmployee = response?.data ?? response
      
      console.log('🔍 EditEmployeePage - Funcionário encontrado:', foundEmployee)
      console.log('🔍 EditEmployeePage - User:', user)
      
      // Verificar se o usuário tem permissão para editar este funcionário
      if (foundEmployee && user?.role === 'COMPANY') {
        console.log('🔍 EditEmployeePage - Verificando permissões...')
        console.log('🔍 EditEmployeePage - foundEmployee.company_id:', foundEmployee.company_id)
        console.log('🔍 EditEmployeePage - user.company_id:', user.company_id)
        console.log('🔍 EditEmployeePage - user.tenant_id:', user.tenant_id)
        
        // Verificar se o funcionário pertence à empresa do usuário
        const userCompanyId = user.company_id || user.tenant_id
        if (userCompanyId && foundEmployee.company_id !== userCompanyId) {
          console.log('🔍 EditEmployeePage - Sem permissão, redirecionando...')
          router.push('/employees')
          return
        }
      }
      
      if (!foundEmployee) {
        console.log('🔍 EditEmployeePage - Funcionário não encontrado, redirecionando...')
        router.push('/employees')
        return
      }
      
      console.log('🔍 EditEmployeePage - Funcionário carregado com sucesso')
      setEmployee(foundEmployee)
    } catch (error) {
      console.error('🔍 EditEmployeePage - Erro ao carregar funcionário:', error)
      router.push('/employees')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (data: Partial<Employee>) => {
    try {
      setIsLoading(true)
      const companyId = (user as any)?.company_id || (user as any)?.tenant_id
      if (!companyId) throw new Error('CompanyId não encontrado')
      await employeesAPI.update(companyId, params.id as string, data)
      router.push(`/employees/${params.id}`)
    } catch (error) {
      console.error('Erro ao atualizar funcionário:', error)
      alert('Erro ao atualizar funcionário. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    router.back()
  }

  // Check permissions
  if (user?.role !== 'COMPANY') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas empresas podem editar funcionários.</p>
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
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando funcionário...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!employee) {
    return null // O useEffect já redirecionou
  }

  return (
    <MainLayout>
      <FormLayout
        title="Editar Funcionário"
        subtitle={employee ? `Editando: ${employee.name}` : 'Carregando funcionário...'}
        icon={Users}
      >
        <EmployeeForm
          employee={employee}
          onSave={handleSave}
          onCancel={handleCancel}
          isLoading={isLoading}
        />
      </FormLayout>
    </MainLayout>
  )
} 