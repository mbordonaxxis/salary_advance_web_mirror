'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { advancesAPI } from '@/lib/client'
import { Employee, SalaryAdvance } from '@/types'
import { 
  X, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  TrendingUp,
  FileText,
  Download,
  Eye,
  User,
  ArrowLeft
} from 'lucide-react'

interface AdvancesHistoryModalProps {
  isOpen: boolean
  onClose: () => void
  employee: Employee | null
}

export default function AdvancesHistoryModal({ isOpen, onClose, employee }: AdvancesHistoryModalProps) {
  const [advances, setAdvances] = useState<SalaryAdvance[]>([])
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedAdvance, setSelectedAdvance] = useState<SalaryAdvance | null>(null)

  useEffect(() => {
    const load = async () => {
      if (employee && isOpen) {
        const response: any = await advancesAPI.list({ employee_id: employee.id })
        const toArray = (resp: any): any[] => {
          if (Array.isArray(resp)) return resp
          if (Array.isArray(resp?.data)) return resp.data
          if (Array.isArray(resp?.items)) return resp.items
          if (Array.isArray(resp?.data?.items)) return resp.data.items
          return []
        }
        const data = toArray(response)
        setAdvances(data as any[])
      }
    }
    load()
  }, [employee, isOpen])

  const handleViewAdvance = (advance: SalaryAdvance) => {
    setSelectedAdvance(advance)
  }

  const handleDownloadAdvance = (advance: SalaryAdvance) => {
    const link = document.createElement('a')
    link.href = `data:text/plain;charset=utf-8,${encodeURIComponent(
      `COMPROVANTE DE ADIANTAMENTO\n\n` +
      `ID: ${advance.id}\n` +
      `Funcionário: ${advance.employee_name}\n` +
      `CPF: ${advance.employee_cpf}\n` +
      `Valor: ${formatCurrency(advance.amount)}\n` +
      `Total: ${formatCurrency(advance.total_amount)}\n` +
      `Status: ${getStatusLabel(advance.status)}\n` +
      `Solicitado: ${formatDate(advance.requested_at)}\n` +
      `Vencimento: ${formatDate(advance.due_date)}`
    )}`
    link.download = `comprovante-${advance.id}.txt`
    link.click()
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'Pendente', className: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      approved: { label: 'Aprovado', className: 'bg-blue-100 text-blue-800 border-blue-200' },
      processing: { label: 'Processando', className: 'bg-purple-100 text-purple-800 border-purple-200' },
      completed: { label: 'Concluído', className: 'bg-green-100 text-green-800 border-green-200' },
      rejected: { label: 'Rejeitado', className: 'bg-red-100 text-red-800 border-red-200' },
      failed: { label: 'Falhou', className: 'bg-gray-100 text-gray-800 border-gray-200' }
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending
    return (
      <Badge variant="outline" className={config.className}>
        {config.label}
      </Badge>
    )
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      pending: 'Pendente',
      approved: 'Aprovado',
      processing: 'Processando',
      completed: 'Concluído',
      rejected: 'Rejeitado',
      failed: 'Falhou'
    }
    return labels[status as keyof typeof labels] || 'Pendente'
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

  const list = Array.isArray(advances) ? advances : []
  const filteredAdvances = list.filter(advance => {
    return statusFilter === 'all' || advance.status === statusFilter
  })

  const totalAdvances = list.length
  const totalAmount = list.reduce((sum, advance) => sum + (Number((advance as any).total_amount) || 0), 0)
  const approvedAdvances = list.filter(advance => advance.status === 'approved' || advance.status === 'completed').length
  const rejectedAdvances = list.filter(advance => advance.status === 'rejected').length

  if (!employee) return null

  return (
    <>
      {/* Modal Principal */}
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent 
          className="!max-w-[85vw] !w-[85vw] max-h-[85vh] overflow-y-auto bg-white shadow-2xl !border-0 !left-[calc(50%+120px)] !p-0 !m-0 !gap-0 !box-border !transform-none !right-auto"
          style={{ 
            borderRadius: '1rem', 
            margin: 0, 
            padding: 0, 
            gap: 0, 
            boxSizing: 'border-box', 
            transform: 'none',
            right: 'auto',
            width: '85vw',
            maxWidth: '85vw'
          }}
          showCloseButton={true}
        >
          <div className="p-6 overflow-y-auto max-h-[85vh]">
            <DialogHeader>
              <div className="mb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="text-gray-600 hover:text-gray-900 hover:bg-white/60 backdrop-blur-sm"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
              </div>
              
              <div>
                <DialogTitle className="text-xl font-bold text-gray-900">
                  Histórico de Adiantamentos
                </DialogTitle>
                <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{employee.name}</h3>
                      <div className="flex gap-4 text-sm text-gray-600">
                        <span>CPF: {employee.cpf}</span>
                        <span>Salário: {formatCurrency(employee.monthly_salary)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </DialogHeader>

          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-8">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                      <FileText className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-blue-700">Total</p>
                      <p className="text-3xl font-bold text-blue-900">{totalAdvances}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                      <DollarSign className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-green-700">Valor Total</p>
                      <p className="text-2xl font-bold text-green-900">{formatCurrency(totalAmount)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-green-600 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-emerald-700">Aprovados</p>
                      <p className="text-3xl font-bold text-emerald-900">{approvedAdvances}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center">
                      <XCircle className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-red-700">Rejeitados</p>
                      <p className="text-3xl font-bold text-red-900">{rejectedAdvances}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <div className="flex gap-2 flex-wrap">
              <Button
                size="sm"
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                  statusFilter === 'all'
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25 hover:bg-blue-700'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                }`}
              >
                Todos
              </Button>
              <Button
                size="sm"
                onClick={() => setStatusFilter('approved')}
                className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                  statusFilter === 'approved'
                    ? 'bg-green-600 text-white shadow-lg shadow-green-500/25 hover:bg-green-700'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                }`}
              >
                Aprovados
              </Button>
              <Button
                size="sm"
                onClick={() => setStatusFilter('completed')}
                className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                  statusFilter === 'completed'
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-700'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                }`}
              >
                Concluídos
              </Button>
              <Button
                size="sm"
                onClick={() => setStatusFilter('rejected')}
                className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                  statusFilter === 'rejected'
                    ? 'bg-red-600 text-white shadow-lg shadow-red-500/25 hover:bg-red-700'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                }`}
              >
                Rejeitados
              </Button>
            </div>

            {/* Advances List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900">Adiantamentos</h3>
                <span className="text-sm text-gray-600">{filteredAdvances.length} encontrado(s)</span>
              </div>
              
              {filteredAdvances.length === 0 ? (
                <div className="p-8 text-center">
                  <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Nenhum adiantamento encontrado
                  </h3>
                  <p className="text-gray-600">
                    {statusFilter === 'all' 
                      ? 'Este funcionário ainda não possui adiantamentos.'
                      : 'Nenhum adiantamento com o status selecionado.'
                    }
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredAdvances.map((advance) => (
                    <Card key={advance.id} className="hover:shadow-lg transition-shadow bg-white border-gray-200">
                      <CardContent className="p-8">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-4 mb-6">
                              <span className="text-xl font-bold text-gray-900">{advance.id}</span>
                              {getStatusBadge(advance.status)}
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-base">
                              <div>
                                <p className="text-gray-600">Valor Solicitado</p>
                                <p className="font-bold text-green-600">{formatCurrency(advance.amount)}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">Total com Taxas</p>
                                <p className="font-bold text-blue-600">{formatCurrency(advance.total_amount)}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">Solicitado em</p>
                                <p className="font-medium">{formatDate(advance.requested_at)}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">Vencimento</p>
                                <p className="font-medium">{formatDate(advance.due_date)}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 ml-12">
                            <Button
                              variant="outline"
                              size="default"
                              className="text-blue-600 border-blue-200 hover:bg-blue-50 px-4 py-2"
                              onClick={() => handleViewAdvance(advance)}
                              title="Visualizar detalhes"
                            >
                              <Eye className="w-5 h-5 mr-2" />
                              Visualizar
                            </Button>
                            <Button
                              variant="outline"
                              size="default"
                              className="text-gray-600 border-gray-200 hover:bg-gray-50 px-4 py-2"
                              onClick={() => handleDownloadAdvance(advance)}
                              title="Baixar comprovante"
                            >
                              <Download className="w-5 h-5 mr-2" />
                              Download
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Detalhes */}
      <Dialog open={!!selectedAdvance} onOpenChange={() => setSelectedAdvance(null)}>
        <DialogContent className="!max-w-3xl !w-full !rounded-2xl bg-white shadow-2xl !border-0 !left-[calc(50%+120px)] !rounded-br-2xl !rounded-tr-2xl !p-0">
          <div className="p-6">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold text-gray-900">
                Detalhes do Adiantamento
              </DialogTitle>
            </DialogHeader>
          
          {selectedAdvance && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Funcionário</h4>
                  <p className="text-sm text-gray-600">{selectedAdvance.employee_name}</p>
                  <p className="text-sm text-gray-600">{selectedAdvance.employee_cpf}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Valores</h4>
                  <p className="text-sm text-gray-600">Solicitado: {formatCurrency(selectedAdvance.amount)}</p>
                  <p className="text-sm text-gray-600">Total: {formatCurrency(selectedAdvance.total_amount)}</p>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Status</h4>
                {getStatusBadge(selectedAdvance.status)}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Datas</h4>
                  <p className="text-sm text-gray-600">Solicitado: {formatDate(selectedAdvance.requested_at)}</p>
                  <p className="text-sm text-gray-600">Vencimento: {formatDate(selectedAdvance.due_date)}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Taxas</h4>
                  <p className="text-sm text-gray-600">Funding: {formatCurrency(selectedAdvance.fee_amount_funding)}</p>
                  <p className="text-sm text-gray-600">Empresa: {formatCurrency(selectedAdvance.fee_amount_company)}</p>
                </div>
              </div>
              
              {selectedAdvance.notes && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Observações</h4>
                  <p className="text-sm text-gray-600">{selectedAdvance.notes}</p>
                </div>
              )}
              
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  onClick={() => handleDownloadAdvance(selectedAdvance)}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Baixar Comprovante
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setSelectedAdvance(null)}
                >
                  Fechar
                </Button>
              </div>
            </div>
          )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
} 