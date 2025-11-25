'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/auth-store'
import { cnabAPI } from '@/lib/client'
import { CNABFile, CNABRecord } from '@/types'
import { 
  ArrowLeft,
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Download, 
  RotateCw,
  AlertTriangle,
  Play,
  Calendar,
  User,
  DollarSign,
  Building2,
  Hash
} from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function CNABFileDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuthStore()
  const [file, setFile] = useState<CNABFile | null>(null)
  const [records, setRecords] = useState<CNABRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [recordsLoading, setRecordsLoading] = useState(false)

  useEffect(() => {
    if (params.id) {
      loadFileDetails(params.id as string)
    }
  }, [params.id])

  const loadFileDetails = async (fileId: string) => {
    setLoading(true)
    try {
      const [fileResponse, recordsResponse] = await Promise.all([
        cnabAPI.get(fileId),
        cnabAPI.getRecords(fileId)
      ])
      
      // Mapear dados do arquivo (backend retorna em PascalCase)
      const fileData = (fileResponse as any)?.data || (fileResponse as any)
      const mappedFile = {
        id: fileData.ID,
        filename: fileData.Filename,
        operation_type: fileData.OperationType,
        status: fileData.Status,
        created_at: fileData.CreatedAt,
        processed_at: fileData.ProcessedAt,
        total_records: fileData.RecordCount,
        processed_records: fileData.ProcessedRecords,
        failed_records: fileData.FailedRecords,
        uploaded_by_user_name: fileData.UploadedByUserName || fileData.uploaded_by_user_name || null,
        error_message: fileData.ErrorMessage,
        errors: [] // Será preenchido abaixo
      }
      setFile(mappedFile)
      
      // Mapear dados dos registros
      const recordsData = (recordsResponse as any)?.data || (recordsResponse as any)
      const mappedRecords = (recordsData?.items || []).map((record: any) => ({
        id: record.ID,
        line_number: record.LineNumber,
        status: record.Status,
        data: {
          name: record.Name,
          cpf: record.CPF,
          salary: record.Salary,
          bank_account: record.BankAccount,
          bank_agency: record.BankAgency
        }
      }))
      setRecords(mappedRecords)

      // Gerar erros baseados nos registros que falharam
      const errors = mappedRecords
        .filter((record: any) => record.status === 'error' || record.status === 'failed')
        .map((record: any) => ({
          line: record.line_number,
          field: 'Registro',
          message: `Erro no processamento do registro: ${record.data.name || 'N/A'}`,
          severity: 'error' as const
        }))

      // Atualizar o arquivo com os erros
      setFile(prev => prev ? { ...prev, errors } : null)
    } catch (error) {
      console.error('Erro ao carregar detalhes:', error)
      toast.error('Erro ao carregar detalhes do arquivo')
    } finally {
      setLoading(false)
    }
  }

  const handleReprocess = async () => {
    if (!file) return

    try {
      await cnabAPI.reprocess(file.id)
      toast.success('Arquivo enviado para reprocessamento')
      loadFileDetails(file.id)
    } catch (error: any) {
      toast.error(error.message || 'Erro ao reprocessar arquivo')
    }
  }

  const handleDownload = async () => {
    if (!file) return

    try {
      await cnabAPI.download(file.id)
      toast.success('Download iniciado')
    } catch (error: any) {
      toast.error(error.message || 'Erro ao fazer download')
    }
  }

  // Check permissions
  if (user?.role !== 'COMPANY') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas empresas podem acessar os detalhes dos arquivos CNAB.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      uploaded: { label: 'Enviado', className: 'bg-blue-100 text-blue-800', icon: FileText },
      processing: { label: 'Processando', className: 'bg-yellow-100 text-yellow-800', icon: Clock },
      processed: { label: 'Processado', className: 'bg-green-100 text-green-800', icon: CheckCircle },
      completed: { label: 'Processado', className: 'bg-green-100 text-green-800', icon: CheckCircle },
      failed: { label: 'Falhou', className: 'bg-red-100 text-red-800', icon: XCircle }
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.uploaded
    const Icon = config.icon
    
    return (
      <Badge variant="outline" className={config.className}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    )
  }

  const getOperationTypeLabel = (type: string) => {
    return type === 'payroll' || type === 'salary' ? 'Folha de Pagamento' : 'Pagamento de Contas'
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

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { 
      style: 'currency', 
      currency: 'BRL' 
    })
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

  if (!file) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Arquivo não encontrado</h3>
            <p className="text-gray-600 mb-6">O arquivo solicitado não existe ou foi removido.</p>
            <Button onClick={() => router.push('/cnab/upload')}>
              Voltar para Upload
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
          {/* Header Section */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-xl shadow-blue-500/5 p-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push('/cnab/upload')}
                    className="text-gray-600 hover:text-gray-800"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Voltar
                  </Button>
                  <div className="w-2 h-8 bg-gradient-to-b from-green-500 to-emerald-600 rounded-full"></div>
                  <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Detalhes do Arquivo CNAB</h1>
                </div>
                <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">
                  Visualize informações detalhadas sobre o processamento do arquivo
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => loadFileDetails(file.id)}
                  disabled={loading}
                  className="border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                >
                  <RotateCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
                
                {file.status === 'failed' && (
                  <Button
                    onClick={handleReprocess}
                    className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Reprocessar
                  </Button>
                )}
                
                <Button
                  onClick={handleDownload}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>
          </div>

          {/* File Info Section */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* File Summary */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-green-600" />
                  Informações do Arquivo
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Nome do Arquivo</label>
                  <p className="text-gray-900 font-medium break-all">{file.filename}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Tipo de Operação</label>
                  <p className="text-gray-900">{getOperationTypeLabel(file.operation_type)}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <div className="mt-1">
                    {getStatusBadge(file.status)}
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Enviado por</label>
                  <p className="text-gray-900">{file.uploaded_by_user_name || '-'}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Data de Upload</label>
                  <p className="text-gray-900">{formatDate(file.created_at)}</p>
                </div>
                
                {file.processed_at && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Data de Processamento</label>
                    <p className="text-gray-900">{formatDate(file.processed_at)}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Processing Stats */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hash className="w-5 h-5 text-blue-600" />
                  Estatísticas de Processamento
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{file.total_records}</div>
                    <div className="text-sm text-gray-600">Total de Registros</div>
                  </div>
                  
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{file.processed_records}</div>
                    <div className="text-sm text-gray-600">Processados</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{file.failed_records}</div>
                    <div className="text-sm text-gray-600">Falhas</div>
                  </div>
                  
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-gray-600">
                      {file.total_records > 0 ? Math.round((file.processed_records / file.total_records) * 100) : 0}%
                    </div>
                    <div className="text-sm text-gray-600">Taxa de Sucesso</div>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* Errors Summary */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  Resumo de Erros
                </CardTitle>
              </CardHeader>
              <CardContent>
                {file.errors && file.errors.length > 0 ? (
                  <div className="space-y-3">
                    {file.errors.map((error, index) => {
                      // Verificar se é erro relacionado a dados bancários e conta de passagem
                      const isBankDataError = error.field === 'bank_data' || 
                        (error.message && (
                          error.message.toLowerCase().includes('dados bancários') ||
                          error.message.toLowerCase().includes('conta de passagem') ||
                          error.message.toLowerCase().includes('pix') ||
                          error.message.toLowerCase().includes('sem dados bancários')
                        ));
                      
                      return (
                        <div key={index} className={`p-3 rounded-lg border-l-4 ${
                          error.severity === 'error' 
                            ? isBankDataError
                              ? 'bg-red-100 border-red-600 shadow-md'
                              : 'bg-red-50 border-red-400'
                            : 'bg-yellow-50 border-yellow-400'
                        }`}>
                          <div className="flex items-start gap-2">
                            {error.severity === 'error' ? (
                              <XCircle className={`w-4 h-4 mt-0.5 ${isBankDataError ? 'text-red-600' : 'text-red-500'}`} />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
                            )}
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <div className={`text-sm font-medium ${
                                  isBankDataError ? 'text-red-900 font-bold' : 'text-gray-900'
                                }`}>
                                  Linha {error.line} - Campo: {error.field}
                                </div>
                                {isBankDataError && (
                                  <Badge variant="destructive" className="text-xs">
                                    Conta de Passagem
                                  </Badge>
                                )}
                              </div>
                              <div className={`text-sm mt-1 ${
                                isBankDataError ? 'text-red-800 font-medium' : 'text-gray-600'
                              }`}>
                                {error.message}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                    <p className="text-gray-600">Nenhum erro encontrado</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Records Preview */}
          {records.length > 0 && (
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
              <CardHeader>
                <CardTitle>Preview dos Registros Processados</CardTitle>
                <CardDescription>
                  Visualização dos primeiros registros processados do arquivo
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Linha
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Funcionário
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            CPF
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Salário
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Conta Bancária
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {records.slice(0, 10).map((record) => (
                          <tr key={record.id} className="hover:bg-gray-50 transition-colors duration-200">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="text-sm font-medium text-gray-900">
                                {record.line_number}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-semibold mr-3">
                                  {record.data.name?.charAt(0) || 'U'}
                                </div>
                                <span className="text-sm text-gray-900">{record.data.name || 'N/A'}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="text-sm text-gray-900 font-mono">
                                {record.data.cpf || 'N/A'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="text-sm font-medium text-gray-900">
                                {record.data.salary ? formatCurrency(record.data.salary) : 'N/A'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                <div>Conta: {record.data.bank_account || 'N/A'}</div>
                                <div className="text-xs text-gray-500">
                                  Agência: {record.data.bank_agency || 'N/A'}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge variant="outline" className={
                                record.status === 'processed' 
                                  ? 'bg-green-100 text-green-800' 
                                  : record.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                              }>
                                {record.status === 'processed' ? (
                                  <>
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Processado
                                  </>
                                ) : record.status === 'pending' ? (
                                  <>
                                    <Clock className="w-3 h-3 mr-1" />
                                    Processando
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="w-3 h-3 mr-1" />
                                    Falha
                                  </>
                                )}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                
                {records.length > 10 && (
                  <div className="px-6 py-4 bg-gray-50 border-t">
                    <p className="text-sm text-gray-600 text-center">
                      Mostrando 10 de {records.length} registros. 
                      <Button variant="link" className="p-0 ml-1 h-auto text-sm">
                        Ver todos os registros
                      </Button>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </MainLayout>
  )
} 