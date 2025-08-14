'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import AdvanceTimeline from '@/components/advances/advance-timeline'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAuthStore } from '@/stores/auth-store'
import { advancesAPI } from '@/lib/client'
import { employeesAPI } from '@/lib/client'
import { SalaryAdvance } from '@/types'
import { 
  ArrowLeft,
  DollarSign,
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Loader,
  User,
  Building2,
  Calendar,
  Percent,
  FileText,
  ThumbsUp,
  ThumbsDown,
  RotateCw,
  Download
} from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function AdvanceDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuthStore()
  const [advance, setAdvance] = useState<SalaryAdvance | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [showApproveModal, setShowApproveModal] = useState(false)

  useEffect(() => {
    if (params.id) {
      loadAdvanceDetails(params.id as string)
    }
  }, [params.id])

  const safeNumber = (v: any, fallback = 0): number => {
    const n = typeof v === 'number' ? v : Number(v)
    return Number.isFinite(n) ? n : fallback
  }

  const loadAdvanceDetails = async (advanceId: string) => {
    setLoading(true)
    try {
      const response: any = await advancesAPI.get(advanceId)
      let data: any = (response as any)?.data || (response as any) || null

      // Enriquecer com dados do funcionário: nome, cpf, salário mensal
      if (data && (!data.employee_name || !data.employee_cpf || !data.monthly_salary)) {
        const companyId = user?.company_id || user?.tenant_id || ''
        if (companyId && data.employee_id) {
          try {
            const empResp: any = await employeesAPI.get(companyId, data.employee_id)
            const emp = (empResp && (empResp.data || empResp)) || null
            if (emp) {
              data = {
                ...data,
                employee_name: data.employee_name || emp.name || '-',
                employee_cpf: data.employee_cpf || emp.cpf || '-',
                monthly_salary: data.monthly_salary ?? emp.monthly_salary,
              }
            }
          } catch {}
        }
      }

      // Calcular % salário quando possível
      const amountNum = Number.isFinite(Number(data?.amount)) ? Number(data.amount) : 0
      const salaryNum = Number.isFinite(Number(data?.monthly_salary)) ? Number(data.monthly_salary) : 0
      const advancePct = salaryNum > 0 ? (amountNum / salaryNum) * 100 : 0

      data = {
        ...data,
        advance_percentage: data?.advance_percentage ?? advancePct,
      }

      setAdvance(data)
    } catch (error) {
      console.error('Erro ao carregar detalhes:', error)
      toast.error('Erro ao carregar detalhes do adiantamento')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async () => {
    if (!advance) return
    setShowApproveModal(true)
  }

  const handleConfirmApprove = async () => {
    if (!advance) return

    setActionLoading(true)
    try {
      await advancesAPI.approve(advance.id, 'Aprovado via confirmação')
      toast.success('Adiantamento aprovado com sucesso!')
      setShowApproveModal(false)
      loadAdvanceDetails(advance.id)
    } catch (error: any) {
      toast.error(error.message || 'Erro ao aprovar adiantamento')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    if (!advance) return
    setShowRejectModal(true)
  }

  const handleConfirmReject = async () => {
    if (!advance || !rejectionReason.trim()) return

    setActionLoading(true)
    try {
      await advancesAPI.reject(advance.id, rejectionReason.trim())
      toast.success('Adiantamento rejeitado')
      setShowRejectModal(false)
      setRejectionReason('')
      loadAdvanceDetails(advance.id)
    } catch (error: any) {
      toast.error(error.message || 'Erro ao rejeitar adiantamento')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDownloadPDF = async () => {
    if (!advance) return

    try {
      const pdfContent = `
        COMPROVANTE DE ADIANTAMENTO
        
        ID: ${advance.id}
        Funcionário: ${advance.employee_name}
        CPF: ${advance.employee_cpf}
        Valor Solicitado: ${formatCurrency(advance.amount)}
        Valor Total: ${formatCurrency(advance.total_amount)}
        Status: ${getStatusLabel(advance.status)}
        Data da Solicitação: ${formatDate(advance.requested_at)}
        Data de Vencimento: ${formatDate(advance.due_date)}
        
        Taxas:
        - Funding: ${formatCurrency(advance.fee_amount_funding)}
        - Empresa: ${formatCurrency(advance.fee_amount_company)}
        - Corporação: ${formatCurrency(advance.fee_amount_corporation)}
        
        Observações: ${advance.notes || 'Nenhuma observação'}
      `

      const blob = new Blob([pdfContent], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `comprovante-${advance.id}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      toast.success('Comprovante PDF baixado com sucesso!')
    } catch (error) {
      toast.error('Erro ao gerar PDF')
    }
  }

  const handleViewHistory = () => {
    if (!advance) return
    router.push(`/employees/${advance.employee_id}/advances`)
  }

  // Check permissions
  if (user?.role !== 'COMPANY' && user?.role !== 'FUNDING' && user?.role !== 'ADMIN') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <DollarSign className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Você não tem permissão para acessar os detalhes dos adiantamentos.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'Pendente', className: 'bg-yellow-100 text-yellow-800', icon: Clock },
      approved: { label: 'Aprovado', className: 'bg-blue-100 text-blue-800', icon: CheckCircle },
      processing: { label: 'Processando', className: 'bg-purple-100 text-purple-800', icon: Loader },
      completed: { label: 'Concluído', className: 'bg-green-100 text-green-800', icon: CheckCircle },
      rejected: { label: 'Rejeitado', className: 'bg-red-100 text-red-800', icon: XCircle },
      failed: { label: 'Falhou', className: 'bg-red-100 text-red-800', icon: AlertTriangle },
      paid: { label: 'Pago', className: 'bg-emerald-100 text-emerald-800', icon: CheckCircle },
      settled: { label: 'Liquidado', className: 'bg-slate-100 text-slate-800', icon: CheckCircle },
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending
    const Icon = config.icon
    
    return (
      <Badge variant="outline" className={config.className}>
        <Icon className={`w-3 h-3 mr-1 ${status === 'processing' ? 'animate-spin' : ''}`} />
        {config.label}
      </Badge>
    )
  }

  const formatCurrency = (value: any) => {
    const n = safeNumber(value, 0)
    return n.toLocaleString('pt-BR', { 
      style: 'currency', 
      currency: 'BRL' 
    })
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return '—'
    const d = new Date(dateString)
    if (isNaN(d.getTime())) return '—'
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      pending: 'Pendente',
      approved: 'Aprovado',
      processing: 'Processando',
      completed: 'Concluído',
      rejected: 'Rejeitado',
      failed: 'Falhou',
      paid: 'Pago',
      settled: 'Liquidado',
    }
    return labels[status as keyof typeof labels] || 'Pendente'
  }

  const canApproveReject = () => {
    return (user?.role === 'COMPANY' || user?.role === 'ADMIN') && advance?.status === 'pending'
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600 text-lg">Carregando detalhes...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!advance) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Adiantamento não encontrado</h3>
            <p className="text-gray-600 mb-6">O adiantamento solicitado não existe ou foi removido.</p>
            <Button onClick={() => router.push('/advances')}>
              Voltar para Lista
            </Button>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
        {/* Background Pattern */}
        <div 
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e2e8f0' fill-opacity='0.3'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}
        ></div>
        
        <div className="relative z-10 p-6 space-y-8">
          {/* Back Button */}
          <div className="mb-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push('/advances')}
                    className="text-gray-600 hover:text-gray-800"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Voltar
                  </Button>
          </div>

          {/* Header Section */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-xl shadow-blue-500/5 p-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-8 bg-gradient-to-b from-emerald-500 to-green-600 rounded-full"></div>
                  <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Detalhes do Adiantamento</h1>
                </div>
                <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">
                  Acompanhe todas as informações e status do adiantamento
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => loadAdvanceDetails(advance.id)}
                  disabled={loading}
                  className="border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                >
                  <RotateCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
                
                {canApproveReject() && (
                  <>
                    <Button
                      onClick={handleApprove}
                      disabled={actionLoading}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    >
                      {actionLoading ? (
                        <Loader className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <ThumbsUp className="w-4 h-4 mr-2" />
                      )}
                      Aprovar
                    </Button>
                    
                    <Button
                      onClick={handleReject}
                      disabled={actionLoading}
                      variant="destructive"
                      className="bg-red-600 hover:bg-red-700"
                    >
                      {actionLoading ? (
                        <Loader className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                      <ThumbsDown className="w-4 h-4 mr-2" />
                      )}
                      Rejeitar
                    </Button>
                  </>
                )}
                
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Exportar
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Details */}
            <div className="lg:col-span-2 space-y-8">
              {/* Basic Info */}
              <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5 text-blue-600" />
                      Informações Básicas
                    </CardTitle>
                    {getStatusBadge(advance.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Funcionário</label>
                      <p className="text-lg font-semibold text-gray-900">{advance.employee_name}</p>
                      <p className="text-sm text-gray-600 font-mono">{advance.employee_cpf}</p>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-500">ID do Adiantamento</label>
                      <p className="text-lg font-semibold text-gray-900 font-mono">{advance.id}</p>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-500">Data da Solicitação</label>
                      <p className="text-lg font-semibold text-gray-900">{formatDate(advance.requested_at)}</p>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-500">Data de Vencimento</label>
                      <p className="text-lg font-semibold text-gray-900">{formatDate((advance as any).due_date || (advance as any).payroll_deduction_date)}</p>
                    </div>
                  </div>
                  
                  {advance.notes && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Observações</label>
                      <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{advance.notes}</p>
                    </div>
                  )}
                  
                  {advance.rejection_reason && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Motivo da Rejeição</label>
                      <p className="text-red-700 bg-red-50 p-3 rounded-lg border border-red-200">{advance.rejection_reason}</p>
                    </div>
                  )}
                  
                  {advance.failure_reason && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Motivo da Falha</label>
                      <p className="text-red-700 bg-red-50 p-3 rounded-lg border border-red-200">{advance.failure_reason}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Financial Breakdown */}
              <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    Breakdown Financeiro
                  </CardTitle>
                  <CardDescription>
                    Detalhamento completo dos valores e taxas
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-600">Valor Solicitado</span>
                        <span className="font-semibold text-lg">{formatCurrency(advance.amount)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-600">Taxa do Funding</span>
                        <span className="text-purple-600 font-medium">{formatCurrency(advance.fee_amount_funding)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-600">Taxa da Empresa</span>
                        <span className="text-blue-600 font-medium">{formatCurrency(advance.fee_amount_company)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-600">Taxa Corporativa</span>
                        <span className="text-orange-600 font-medium">{formatCurrency(advance.fee_amount_corporation)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center py-3 bg-green-50 px-4 rounded-lg border border-green-200">
                        <span className="font-semibold text-gray-900">Valor Total</span>
                        <span className="font-bold text-xl text-green-700">{formatCurrency(advance.total_amount)}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-600">Salário Mensal</span>
                        <span className="font-semibold">{formatCurrency(advance.monthly_salary)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-600">% do Salário</span>
                        <span className="font-semibold text-blue-600">{safeNumber(advance.advance_percentage).toFixed(1)}%</span>
                      </div>
                      
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-gray-600">Taxa Total</span>
                        <span className="font-semibold text-red-600">
                          {(
                            (
                              safeNumber(advance.fee_amount_funding) +
                              safeNumber(advance.fee_amount_company) +
                              safeNumber(advance.fee_amount_corporation)
                            ) / Math.max(1, safeNumber(advance.amount)) * 100
                          ).toFixed(2)}%
                        </span>
                      </div>
                      
                      {advance.payroll_deduction_date && (
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                          <span className="text-gray-600">Desconto em Folha</span>
                          <span className="font-semibold">{formatDate(advance.payroll_deduction_date)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Timeline */}
            <div className="space-y-8">
              <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-600" />
                    Timeline do Processo
                  </CardTitle>
                  <CardDescription>
                    Acompanhe o progresso do adiantamento
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <AdvanceTimeline
                    currentStatus={advance.status}
                    requestedAt={advance.requested_at}
                    approvedAt={advance.approved_at}
                    rejectedAt={advance.rejected_at}
                    paidAt={advance.paid_at}
                    settledAt={advance.settled_at}
                    failedAt={advance.failed_at}
                  />
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-purple-600" />
                    Ações Rápidas
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    variant="outline" 
                    className={`w-full justify-start transition-all duration-200 ${
                      user?.role === 'FUNDING' 
                        ? 'opacity-50 cursor-not-allowed bg-gray-100 text-gray-500 border-gray-200' 
                        : 'hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 hover:shadow-md transform hover:scale-[1.02]'
                    }`}
                    onClick={() => router.push(`/employees/${advance.employee_id}`)}
                    disabled={user?.role === 'FUNDING'}
                    title={user?.role === 'FUNDING' ? 'Apenas empresas podem visualizar dados do funcionário' : 'Ver detalhes do funcionário'}
                  >
                    <User className="w-4 h-4 mr-2" />
                    Ver Funcionário
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="w-full justify-start transition-all duration-200 hover:bg-green-50 hover:border-green-300 hover:text-green-700 hover:shadow-md transform hover:scale-[1.02]"
                    onClick={() => router.push(`/advances?employee_id=${advance.employee_id}`)}
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Outros Adiantamentos
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="w-full justify-start transition-all duration-200 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700 hover:shadow-md transform hover:scale-[1.02]"
                    onClick={handleDownloadPDF}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Comprovante PDF
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className={`w-full justify-start transition-all duration-200 ${
                      user?.role === 'FUNDING' 
                        ? 'opacity-50 cursor-not-allowed bg-gray-100 text-gray-500 border-gray-200' 
                        : 'hover:bg-orange-50 hover:border-orange-300 hover:text-orange-700 hover:shadow-md transform hover:scale-[1.02]'
                    }`}
                    onClick={handleViewHistory}
                    disabled={user?.role === 'FUNDING'}
                    title={user?.role === 'FUNDING' ? 'Apenas empresas podem visualizar o histórico completo' : 'Ver histórico completo do funcionário'}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Histórico Completo
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Confirmação de Aprovação */}
      <Dialog open={showApproveModal} onOpenChange={setShowApproveModal}>
        <DialogContent className="sm:max-w-md bg-white shadow-2xl border-0 rounded-xl">
          <DialogHeader>
            <DialogTitle>Aprovar Adiantamento</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja aprovar este adiantamento? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-green-800">Confirmação de Aprovação</p>
                <p className="text-xs text-green-600">O adiantamento será aprovado e processado automaticamente.</p>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowApproveModal(false)}
              disabled={actionLoading}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleConfirmApprove}
              disabled={actionLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              {actionLoading ? (
                <Loader className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              Confirmar Aprovação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Rejeição */}
      <Dialog open={showRejectModal} onOpenChange={setShowRejectModal}>
        <DialogContent className="sm:max-w-md bg-white shadow-2xl border-0 rounded-xl">
          <DialogHeader>
            <DialogTitle>Rejeitar Adiantamento</DialogTitle>
            <DialogDescription>
              Informe o motivo da rejeição do adiantamento. Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="rejection-reason" className="block text-sm font-medium text-gray-700 mb-2">
                Motivo da Rejeição
              </label>
              <textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Digite o motivo da rejeição..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
                rows={4}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectModal(false)
                setRejectionReason('')
              }}
              disabled={actionLoading}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleConfirmReject}
              disabled={actionLoading || !rejectionReason.trim()}
              variant="destructive"
              className="bg-red-600 hover:bg-red-700"
            >
              {actionLoading ? (
                <Loader className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <XCircle className="w-4 h-4 mr-2" />
              )}
              Rejeitar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  )
} 