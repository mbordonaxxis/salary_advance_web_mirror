'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/auth-store'
import { employeesAPI } from '@/lib/api'
import { Employee } from '@/types'
import {
  ArrowLeft,
  Edit2,
  User,
  Phone,
  Calendar,
  DollarSign,
  CreditCard,
  Shield,
  Clock,
  Building2,
  Copy,
  Check
} from 'lucide-react'
import AdvancesHistoryModal from '@/components/modals/advances-history-modal'
import { toast } from 'react-hot-toast'

export default function EmployeeDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuthStore()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAdvancesModal, setShowAdvancesModal] = useState(false)
  const [copiedPix, setCopiedPix] = useState(false)

  useEffect(() => {
    if (params.id) {
      loadEmployee()
    }
  }, [params.id])

  const loadEmployee = async () => {
    if (!params.id || typeof params.id !== 'string') return
    
    try {
      setLoading(true)
      const companyId = (user as any)?.company_id || (user as any)?.tenant_id
      if (!companyId) return
      const response = await employeesAPI.get(companyId, params.id as string) as any
      const foundEmployee = response?.data ?? response
      if (foundEmployee && user?.role === 'COMPANY' && user?.company_id) {
        if (foundEmployee.company_id !== user.company_id) {
          router.push('/employees')
          return
        }
      }
      setEmployee(foundEmployee || null)
    } catch (error) {
      console.error('Erro ao carregar funcionário:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    router.push(`/employees/${params.id}/edit`)
  }

  const handleBack = () => {
    router.push('/employees')
  }

  const handleCopyPix = async () => {
    if (employee?.pix_key) {
      try {
        await navigator.clipboard.writeText(employee.pix_key)
        setCopiedPix(true)
        toast.success('Chave PIX copiada!')
        setTimeout(() => setCopiedPix(false), 2000)
      } catch (error) {
        toast.error('Erro ao copiar chave PIX')
      }
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: 'Ativo', className: 'bg-green-100 text-green-800' },
      inactive: { label: 'Inativo', className: 'bg-yellow-100 text-yellow-800' },
      terminated: { label: 'Desligado', className: 'bg-red-100 text-red-800' }
    }
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.active
    return (
      <Badge className={config.className + ' px-3 py-1 text-xs font-medium rounded-md'}>
        {config.label}
      </Badge>
    )
  }

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const getBankName = (code: string) => {
    const banks: Record<string, string> = {
      '001': 'Banco do Brasil',
      '237': 'Bradesco',
      '341': 'Itaú',
      '104': 'Caixa Econômica',
      '033': 'Santander',
      '260': 'Nu Pagamentos',
      '077': 'Inter'
    }
    return banks[code] || `Banco ${code}`
  }

  if (user?.role !== 'COMPANY') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas empresas podem visualizar funcionários.</p>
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
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Funcionário não encontrado</h2>
            <p className="text-gray-600 mb-6">O funcionário que você está procurando não existe ou foi removido.</p>
            <Button onClick={handleBack} className="bg-blue-600 hover:bg-blue-700">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar para Lista
            </Button>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Botões de Ação */}
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              onClick={handleBack}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
            <div className="flex gap-3">
              <Button
                onClick={handleEdit}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
              >
                <Edit2 className="w-4 h-4 mr-2" />
                Editar
              </Button>
              <Button
                onClick={() => setShowAdvancesModal(true)}
                variant="outline"
              >
                <Clock className="w-4 h-4 mr-2" />
                Histórico de Adiantamentos
              </Button>
            </div>
          </div>

          {/* Card Principal */}
          <div className="rounded-2xl bg-white shadow-md p-8 relative">
            {/* Badge de Status no canto superior direito */}
            <div className="absolute top-6 right-6">
              {getStatusBadge(employee.employment_status)}
            </div>

            {/* Perfil Centralizado */}
            <div className="flex flex-col items-center justify-center mb-8">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg mb-4">
                <User className="w-12 h-12 text-white" />
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {employee.name}
                </div>
                <div className="text-gray-500 mt-1">{employee.email}</div>
              </div>
            </div>

            {/* Informações Pessoais */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Informações Pessoais
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="text-sm text-gray-500">Telefone</div>
                      <div className="font-medium text-gray-900">{employee.phone}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="text-sm text-gray-500">CPF</div>
                      <div className="font-medium text-gray-900">{employee.cpf}</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="text-sm text-gray-500">Data de Contratação</div>
                      <div className="font-medium text-gray-900">{formatDate(employee.hire_date)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="text-sm text-gray-500">Cadastrado</div>
                      <div className="font-medium text-gray-900">{formatDate(employee.created_at)}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Seção Financeira */}
            <div className="border-t border-gray-200 pt-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                Informações Financeiras
              </h3>
              
              {/* Salário em Destaque */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <DollarSign className="w-6 h-6 text-green-600" />
                    <div>
                      <div className="text-sm text-gray-600">Salário Mensal</div>
                      <div className="text-2xl font-bold text-green-700">{formatCurrency(employee.monthly_salary)}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dados Bancários */}
              <div className="border-t border-gray-200 pt-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  Dados Bancários
                </h4>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="flex items-center gap-3">
                    <Building2 className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Banco</div>
                      <div className="font-semibold text-gray-900">{getBankName(employee.bank_code || '')}</div>
                      <div className="text-xs text-gray-400">Código: {employee.bank_code}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Agência</div>
                      <div className="font-semibold text-gray-900">{employee.bank_agency}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Conta</div>
                      <div className="font-semibold text-gray-900">{employee.bank_account}</div>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-gray-400" />
                      <div>
                        <div className="text-sm text-gray-500 mb-1">Chave PIX</div>
                        <div className="font-mono text-gray-900">{employee.pix_key || 'Não informado'}</div>
                      </div>
                    </div>
                    {employee.pix_key && (
                      <Button
                        onClick={handleCopyPix}
                        variant="ghost"
                        size="sm"
                        className="text-gray-500 hover:text-gray-700"
                      >
                        {copiedPix ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <AdvancesHistoryModal
          isOpen={showAdvancesModal}
          onClose={() => setShowAdvancesModal(false)}
          employee={employee}
        />
      </div>
    </MainLayout>
  )
} 