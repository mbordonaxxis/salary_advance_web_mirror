'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/auth-store'
import { mockEmployees } from '@/lib/mock-data'
import { Employee } from '@/types'
import { 
  ArrowLeft, 
  Edit2, 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  DollarSign, 
  CreditCard, 
  Building2,
  MapPin,
  Clock,
  Shield
} from 'lucide-react'

export default function EmployeeDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuthStore()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadEmployee()
  }, [params.id])

  const loadEmployee = async () => {
    try {
      setLoading(true)
      // Simular delay da API
      await new Promise(resolve => setTimeout(resolve, 800))
      
      const foundEmployee = mockEmployees.find(emp => emp.id === params.id)
      
      // Verificar se o usuário tem permissão para ver este funcionário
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

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: 'Ativo', className: 'bg-green-100 text-green-800 border-green-200' },
      inactive: { label: 'Inativo', className: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      terminated: { label: 'Desligado', className: 'bg-red-100 text-red-800 border-red-200' }
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.active
    return (
      <Badge variant="outline" className={config.className}>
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

  // Check permissions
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
            <Button onClick={handleBack} className="bg-gradient-to-r from-blue-600 to-indigo-600">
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-6">
        <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="text-gray-600 hover:text-gray-900 hover:bg-white/60 backdrop-blur-sm"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{employee.name}</h1>
              <p className="text-gray-600 mt-1">Detalhes do funcionário</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {getStatusBadge(employee.employment_status)}
            <Button
              onClick={handleEdit}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              <Edit2 className="w-4 h-4 mr-2" />
              Editar
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Informações Pessoais */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
              <CardHeader className="pb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/25">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-gray-900">Informações Pessoais</CardTitle>
                    <CardDescription className="text-gray-600">Dados básicos do funcionário</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Nome Completo</p>
                        <p className="text-gray-900 font-semibold">{employee.name}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Shield className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">CPF</p>
                        <p className="text-gray-900 font-mono">{employee.cpf}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Email</p>
                        <p className="text-gray-900">{employee.email}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Telefone</p>
                        <p className="text-gray-900">{employee.phone}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Data de Contratação</p>
                      <p className="text-gray-900">{formatDate(employee.hire_date)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Status</p>
                      <div className="mt-1">
                        {getStatusBadge(employee.employment_status)}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Informações Financeiras */}
            <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
              <CardHeader className="pb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-lg shadow-green-500/25">
                    <DollarSign className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-gray-900">Informações Financeiras</CardTitle>
                    <CardDescription className="text-gray-600">Dados salariais e bancários</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <DollarSign className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Salário Mensal</p>
                        <p className="text-2xl font-bold text-green-600">{formatCurrency(employee.monthly_salary)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Chave PIX</p>
                        <p className="text-gray-900 font-mono text-sm">{employee.pix_key || 'Não informado'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {employee.bank_code && (
                  <div className="pt-4 border-t border-gray-200">
                    <h4 className="text-sm font-medium text-gray-700 mb-4">Dados Bancários</h4>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Banco</p>
                        <p className="text-sm font-medium text-gray-900">{getBankName(employee.bank_code)}</p>
                        <p className="text-xs text-gray-500">Código: {employee.bank_code}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Agência</p>
                        <p className="text-sm font-medium text-gray-900">{employee.bank_agency}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Conta</p>
                        <p className="text-sm font-medium text-gray-900">{employee.bank_account}</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Resumo e Ações */}
          <div className="space-y-6">
            {/* Resumo */}
            <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-bold text-gray-900">Resumo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg shadow-blue-500/25">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{employee.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{employee.email}</p>
                  {getStatusBadge(employee.employment_status)}
                </div>

                <div className="space-y-3 pt-4 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Salário</span>
                    <span className="font-semibold text-green-600">{formatCurrency(employee.monthly_salary)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Contratação</span>
                    <span className="text-sm text-gray-900">{formatDate(employee.hire_date)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Cadastrado</span>
                    <span className="text-sm text-gray-900">{formatDate(employee.created_at)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Ações Rápidas */}
            <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-bold text-gray-900">Ações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={handleEdit}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  <Edit2 className="w-4 h-4 mr-2" />
                  Editar Funcionário
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full bg-white/60 backdrop-blur-sm border-white/20 hover:bg-white/80"
                  onClick={() => {
                    // Funcionalidade futura: histórico de adiantamentos
                    alert('Funcionalidade em desenvolvimento')
                  }}
                >
                  <Clock className="w-4 h-4 mr-2" />
                  Histórico de Adiantamentos
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
        </div>
      </div>
    </MainLayout>
  )
} 