'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/auth-store'
import { mockEmployees, mockSalaryAdvances } from '@/lib/mock-data'
import { Employee, SalaryAdvance, AdvanceStatus } from '@/types'
import { 
  ArrowLeft, 
  Calendar, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  FileText,
  Download,
  User,
  Building2,
  CreditCard
} from 'lucide-react'

export default function AdvanceDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuthStore()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [advance, setAdvance] = useState<SalaryAdvance | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAdvanceDetails()
  }, [params.id, params.advanceId])

  const loadAdvanceDetails = async () => {
    try {
      setLoading(true)
      // Simular delay da API
      await new Promise(resolve => setTimeout(resolve, 800))
      
      const foundEmployee = mockEmployees.find(emp => emp.id === params.id)
      const foundAdvance = mockSalaryAdvances.find(adv => adv.id === params.advanceId)
      
      // Verificar se o usuário tem permissão
      if (foundEmployee && user?.role === 'COMPANY' && user?.company_id) {
        if (foundEmployee.company_id !== user.company_id) {
          router.push('/employees')
          return
        }
      }
      
      // Normalizar status do adiantamento
      const normalizedAdvance = foundAdvance ? {
        ...foundAdvance,
        status: normalizeStatus(foundAdvance.status)
      } : null
      
      setEmployee(foundEmployee || null)
      setAdvance(normalizedAdvance)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const normalizeStatus = (s: any): AdvanceStatus => {
    const v = String(s || '').trim().toLowerCase()
    if (['solicitado', 'pending'].includes(v)) return 'solicitado'
    if (['processando', 'processing'].includes(v)) return 'processando'
    if (['pago', 'paid', 'completed'].includes(v)) return 'pago'
    if (['falha', 'failed', 'error'].includes(v)) return 'falha'
    if (['liquidado', 'settled'].includes(v)) return 'liquidado'
    return 'solicitado' // default
  }

  const handleBack = () => {
    router.push(`/employees/${params.id}/advances`)
  }

  const handleDownload = () => {
    // Simular download do comprovante
    const link = document.createElement('a')
    link.href = `data:text/plain;charset=utf-8,${encodeURIComponent(
      `COMPROVANTE DE ADIANTAMENTO\n\n` +
      `ID: ${advance?.id}\n` +
      `Funcionário: ${advance?.employee_name}\n` +
      `CPF: ${advance?.employee_cpf}\n` +
      `Valor: ${formatCurrency(advance?.amount || 0)}\n` +
      `Total: ${formatCurrency(advance?.total_amount || 0)}\n` +
      `Status: ${getStatusLabel(advance?.status || '')}\n` +
      `Solicitado: ${formatDate(advance?.requested_at || '')}\n` +
      `Vencimento: ${formatDate(advance?.due_date || '')}\n\n` +
      `Tarifas:\n` +
      `- Funding: ${formatCurrency(advance?.fee_amount_funding || 0)}\n` +
      `- Empresa: ${formatCurrency(advance?.fee_amount_company || 0)}\n` +
      `- Corporação: ${formatCurrency(advance?.fee_amount_corporation || 0)}`
    )}`
    link.download = `comprovante-${advance?.id}.txt`
    link.click()
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      solicitado: { label: 'Solicitado', className: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      processando: { label: 'Processando', className: 'bg-purple-100 text-purple-800 border-purple-200' },
      pago: { label: 'Pago', className: 'bg-green-100 text-green-800 border-green-200' },
      falha: { label: 'Falhou', className: 'bg-red-100 text-red-800 border-red-200' },
      liquidado: { label: 'Liquidado', className: 'bg-blue-100 text-blue-800 border-blue-200' }
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.solicitado
    return (
      <Badge variant="outline" className={config.className}>
        {config.label}
      </Badge>
    )
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      solicitado: 'Solicitado',
      processando: 'Processando',
      pago: 'Pago',
      falha: 'Falhou',
      liquidado: 'Liquidado'
    }
    return labels[status as keyof typeof labels] || 'Solicitado'
  }

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { 
      style: 'currency', 
      currency: 'BRL',
      minimumFractionDigits: 2 
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Check permissions
  if (user?.role !== 'COMPANY') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas empresas podem visualizar detalhes de adiantamentos.</p>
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
            <p className="text-gray-600">Carregando detalhes...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!employee || !advance) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Adiantamento não encontrado</h2>
            <p className="text-gray-600 mb-6">O adiantamento que você está procurando não existe ou foi removido.</p>
            <Button onClick={handleBack} className="bg-gradient-to-r from-blue-600 to-indigo-600">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-6">
        <div className="max-w-4xl mx-auto space-y-8">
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
                <h1 className="text-3xl font-bold text-gray-900">Detalhes do Adiantamento</h1>
                <p className="text-gray-600 mt-1">ID: {advance.id}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {getStatusBadge(advance.status)}
              <Button
                onClick={handleDownload}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Baixar Comprovante
              </Button>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Informações do Funcionário */}
            <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
              <CardHeader className="pb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/25">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-gray-900">Funcionário</CardTitle>
                    <CardDescription className="text-gray-600">Dados do solicitante</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">Nome</p>
                    <p className="text-gray-900 font-semibold">{advance.employee_name}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">CPF</p>
                    <p className="text-gray-900 font-mono">{advance.employee_cpf}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">Salário Mensal</p>
                    <p className="text-gray-900 font-semibold">{formatCurrency(advance.monthly_salary)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Informações do Adiantamento */}
            <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
              <CardHeader className="pb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-lg shadow-green-500/25">
                    <DollarSign className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-gray-900">Adiantamento</CardTitle>
                    <CardDescription className="text-gray-600">Detalhes financeiros</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Valor Solicitado</p>
                    <p className="text-xl font-bold text-green-600">{formatCurrency(advance.amount)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">Valor Total</p>
                    <p className="text-xl font-bold text-gray-900">{formatCurrency(advance.total_amount)}</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Tarifas</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Funding</span>
                      <span className="text-sm font-medium text-gray-900">{formatCurrency(advance.fee_amount_funding)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Empresa</span>
                      <span className="text-sm font-medium text-gray-900">{formatCurrency(advance.fee_amount_company)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Corporação</span>
                      <span className="text-sm font-medium text-gray-900">{formatCurrency(advance.fee_amount_corporation)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Informações de Status e Datas */}
          <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg">
            <CardHeader className="pb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/25">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-gray-900">Status e Datas</CardTitle>
                  <CardDescription className="text-gray-600">Cronologia do adiantamento</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Solicitado</p>
                      <p className="text-gray-900">{formatDate(advance.requested_at)}</p>
                    </div>
                  </div>
                  
                  {advance.approved_at && (
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Aprovado</p>
                        <p className="text-gray-900">{formatDate(advance.approved_at)}</p>
                      </div>
                    </div>
                  )}
                  
                  {advance.paid_at && (
                    <div className="flex items-center gap-3">
                      <DollarSign className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Pago</p>
                        <p className="text-gray-900">{formatDate(advance.paid_at)}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Vencimento</p>
                      <p className="text-gray-900">{formatDate(advance.due_date)}</p>
                    </div>
                  </div>
                  
                  {advance.payroll_deduction_date && (
                    <div className="flex items-center gap-3">
                      <Building2 className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Dedução na Folha</p>
                        <p className="text-gray-900">{formatDate(advance.payroll_deduction_date)}</p>
                      </div>
                    </div>
                  )}
                  
                  {advance.rejected_at && (
                    <div className="flex items-center gap-3">
                      <XCircle className="w-5 h-5 text-red-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Rejeitado</p>
                        <p className="text-gray-900">{formatDate(advance.rejected_at)}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {advance.notes && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Observações</h4>
                  <p className="text-gray-900">{advance.notes}</p>
                </div>
              )}
              
              {advance.rejection_reason && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <h4 className="text-sm font-medium text-red-700 mb-1">Motivo da Rejeição</h4>
                  <p className="text-red-600 text-sm">{advance.rejection_reason}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
} 