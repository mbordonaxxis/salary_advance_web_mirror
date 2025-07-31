'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import FormLayout from '@/components/layout/form-layout'
import { EmployeeForm } from '@/components/forms/employee-form'
import { Employee } from '@/types'
import { useAuthStore } from '@/stores/auth-store'
import { mockEmployees } from '@/lib/mock-data'
import { Users } from 'lucide-react'

export default function EditEmployeePage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuthStore()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [loading, setLoading] = useState(true)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadEmployee()
  }, [params.id])

  const loadEmployee = async () => {
    try {
      setLoading(true)
      // Simular delay da API
      await new Promise(resolve => setTimeout(resolve, 800))
      
      const foundEmployee = mockEmployees.find(emp => emp.id === params.id)
      
      // Verificar se o usuário tem permissão para editar este funcionário
      if (foundEmployee && user?.role === 'COMPANY' && user?.company_id) {
        if (foundEmployee.company_id !== user.company_id) {
          router.push('/employees')
          return
        }
      }
      
      if (!foundEmployee) {
        router.push('/employees')
        return
      }
      
      setEmployee(foundEmployee)
    } catch (error) {
      console.error('Erro ao carregar funcionário:', error)
      router.push('/employees')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (data: Partial<Employee>) => {
    try {
      setIsLoading(true)
      
      // Simular chamada da API
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Aqui faria a chamada real para a API
      console.log('Atualizando funcionário:', { id: params.id, ...data })
      
      // Redirecionar para a visualização após salvar
      router.push(`/employees/${params.id}`)
    } catch (error) {
      console.error('Erro ao atualizar funcionário:', error)
      alert('Erro ao atualizar funcionário. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    router.push(`/employees/${params.id}`)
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