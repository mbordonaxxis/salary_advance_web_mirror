'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/auth-store'
import { employeesImportAPI } from '@/lib/api'
import { Upload, FileText, CheckCircle, XCircle, Clock, RotateCw, AlertTriangle, Eye } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useEffect } from 'react'
import Link from 'next/link'

interface UploadState {
  isDragOver: boolean
  isUploading: boolean
  uploadProgress: number
  selectedFile: File | null
}

interface EmployeesImportFile {
  id: string
  filename: string
  status: 'uploaded' | 'processing' | 'processed' | 'failed'
  total_records: number
  processed_records: number
  failed_records: number
  created_at: string
  processed_at?: string
  uploaded_by_user_name?: string
  // Novos campos do backend
  total_records_backend?: number
  processed_records_backend?: number
  failed_records_backend?: number
}

export default function EmployeesCSVUploadPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [uploadState, setUploadState] = useState<UploadState>({ isDragOver: false, isUploading: false, uploadProgress: 0, selectedFile: null })
  const [files, setFiles] = useState<EmployeesImportFile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [total, setTotal] = useState(0)

  const loadFiles = async () => {
    setLoading(true)
    try {
      const response: any = await employeesImportAPI.list({ page, page_size: pageSize })
      const raw = Array.isArray(response?.items) ? response.items : (Array.isArray(response) ? response : (response?.data || []))
      
      const mapped = (raw as any[]).map((f: any) => ({
        id: f.id ?? f.ID ?? '',
        filename: f.filename ?? f.Filename ?? '',
        status: f.status ?? f.Status ?? 'uploaded',
        total_records: f.total_records ?? f.TotalRecords ?? 0,
        processed_records: f.processed_records ?? f.ProcessedRecords ?? 0,
        failed_records: f.failed_records ?? f.FailedRecords ?? 0,
        created_at: f.created_at ?? f.uploaded_at ?? f.UploadedAt ?? f.CreatedAt ?? null,
        processed_at: f.processed_at ?? f.ProcessedAt ?? null,
        uploaded_by_user_name: f.uploaded_by_user_name ?? f.UploadedByUserName ?? null,
        // Novos campos do backend
        total_records_backend: f.total_records ?? f.TotalRecords ?? 0,
        processed_records_backend: f.processed_records ?? f.ProcessedRecords ?? 0,
        failed_records_backend: f.failed_records ?? f.FailedRecords ?? 0,
      })) as EmployeesImportFile[]
      
      setFiles(mapped)
      setTotal(response?.total ?? mapped.length)
    } catch (error) {
      console.error('Erro ao carregar uploads CSV:', error)
      toast.error('Erro ao carregar histórico de uploads CSV')
    } finally {
      setLoading(false)
    }
  }

  // carregar ao abrir
  useEffect(() => { loadFiles() }, [page])

  const filtered = files.filter(f => (
    (searchTerm === '' || f.filename.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (statusFilter === 'all' || f.status === statusFilter as any)
  ))
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  const getBadge = (status: string) => {
    const statusConfig = {
      uploaded: { label: 'Enviado', className: 'bg-blue-100 text-blue-800', icon: Upload },
      processing: { label: 'Processando', className: 'bg-yellow-100 text-yellow-800', icon: Clock },
      processed: { label: 'Processado', className: 'bg-green-100 text-green-800', icon: CheckCircle },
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const fmt = (d?: string) => d ? formatDate(d) : '-'

  if (user?.role !== 'COMPANY') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas empresas podem fazer upload de CSV de funcionários.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setUploadState(prev => ({ ...prev, isDragOver: true })) }
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setUploadState(prev => ({ ...prev, isDragOver: false })) }
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setUploadState(prev => ({ ...prev, isDragOver: false }))
    const droppedFiles = Array.from(e.dataTransfer.files)
    if (droppedFiles.length > 0) handleFileSelect(droppedFiles[0])
  }

  const handleFileSelect = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Apenas arquivos .csv são aceitos')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Arquivo muito grande. Máximo 10MB')
      return
    }
    setUploadState(prev => ({ ...prev, selectedFile: file }))
  }

  const handleUpload = async () => {
    if (!uploadState.selectedFile) return
    setUploadState(prev => ({ ...prev, isUploading: true, uploadProgress: 0 }))

    try {
      const progressInterval = setInterval(() => {
        setUploadState(prev => {
          const newProgress = prev.uploadProgress + 20
          if (newProgress >= 100) { clearInterval(progressInterval); return { ...prev, uploadProgress: 100 } }
          return { ...prev, uploadProgress: newProgress }
        })
      }, 200)

      await employeesImportAPI.upload(uploadState.selectedFile)
      toast.success(`Arquivo ${uploadState.selectedFile.name} enviado com sucesso!`)
      setUploadState({ isDragOver: false, isUploading: false, uploadProgress: 0, selectedFile: null })
      // recarregar histórico
      setTimeout(() => loadFiles(), 800)
    } catch (error: any) {
      toast.error(error?.message || 'Erro ao enviar CSV de funcionários')
      setUploadState(prev => ({ ...prev, isUploading: false, uploadProgress: 0 }))
    }
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
        <div className="relative z-10 p-6 space-y-8">
          {/* Header */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-xl shadow-blue-500/5 p-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full"></div>
                  <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Upload CSV de Funcionários</h1>
                </div>
                <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">Envie um arquivo .csv com os dados dos funcionários para cadastro em lote</p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.refresh()}
                  className="border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                >
                  <RotateCw className={`w-4 h-4 mr-2`} />
                  Atualizar
                </Button>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Upload Card */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5 text-blue-600" />
                  Novo Upload
                </CardTitle>
                <CardDescription>Selecione o arquivo CSV e faça o upload</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ${
                    uploadState.isDragOver
                      ? 'border-blue-400 bg-blue-50'
                      : uploadState.selectedFile
                      ? 'border-blue-300 bg-blue-50/50'
                      : 'border-gray-300 bg-gray-50'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {uploadState.selectedFile ? (
                    <div className="space-y-3">
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
                      <div>
                        <p className="font-medium text-gray-900">{uploadState.selectedFile.name}</p>
                        <p className="text-sm text-gray-500">{(uploadState.selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setUploadState(prev => ({ ...prev, selectedFile: null }))}>Remover arquivo</Button>
                    </div>
                  ) : (
                    <>
                      <Upload className={`w-12 h-12 mx-auto mb-4 ${uploadState.isDragOver ? 'text-blue-500' : 'text-gray-400'}`} />
                      <div className="space-y-2">
                        <p className="text-lg font-medium text-gray-900">{uploadState.isDragOver ? 'Solte o arquivo aqui' : 'Arraste o arquivo CSV aqui'}</p>
                        <p className="text-sm text-gray-500">ou clique para selecionar (apenas arquivos .csv, máximo 10MB)</p>
                      </div>
                      <input type="file" accept=".csv" onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])} className="hidden" id="csv-file-input" />
                      <label htmlFor="csv-file-input">
                        <Button variant="outline" className="mt-4" asChild>
                          <span>Selecionar Arquivo</span>
                        </Button>
                      </label>
                    </>
                  )}
                </div>

                <Button onClick={handleUpload} disabled={!uploadState.selectedFile || uploadState.isUploading} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                  {uploadState.isUploading ? (<><Clock className="w-4 h-4 mr-2 animate-spin" /> Enviando...</>) : (<><Upload className="w-4 h-4 mr-2" /> Fazer Upload</>)}
                </Button>
              </CardContent>
            </Card>

            {/* Dicas/Informações */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-amber-600" /> Dicas Importantes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-gray-700">
                <div>
                  <p className="mb-2">Use o template oficial para garantir o cabeçalho correto:</p>
                  <Link href="/templates/employees_template.csv" className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <FileText className="w-4 h-4 mr-2" /> Baixar template CSV
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="font-medium text-gray-900 mb-2">Campos obrigatórios</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>cpf</li>
                      <li>nome</li>
                      <li>data_nascimento (YYYY-MM-DD)</li>
                      <li>salario (use ponto como separador decimal)</li>
                      <li>email</li>
                      <li>telefone_1</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 mb-2">Campos opcionais</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>id_interno, nome_mae, data_abertura, sexo, nacionalidade, estado_civil, profissao</li>
                      <li>documento_tipo, documento_numero, documento_orgao, documento_uf, documento_emissao, documento_validade</li>
                      <li>endereco_tipo, logradouro, numero, complemento, bairro, municipio, uf, cep</li>
                      <li>telefone_2</li>
                    </ul>
                  </div>
                </div>
                <div className="pt-2 border-t">
                  <p>Após o upload, o arquivo será processado de forma assíncrona. Você poderá acompanhar o status no histórico abaixo. Registros inválidos serão registrados como avisos.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Histórico de Uploads */}
          <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>Histórico de Uploads</CardTitle>
                  <CardDescription>Acompanhe o status dos arquivos enviados</CardDescription>
                </div>
                <div className="flex gap-3 items-center">
                  <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
                    <option value="all">Todos</option>
                    <option value="uploaded">Enviado</option>
                    <option value="processing">Processando</option>
                    <option value="processed">Processado</option>
                    <option value="failed">Falhou</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Buscar por nome..."
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }}
                    className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                  <Button size="sm" onClick={loadFiles} className="border-gray-200" variant="outline">
                    <RotateCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Atualizar
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-12 text-center">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                  <p className="mt-4 text-gray-600 text-lg">Carregando histórico...</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="p-12 text-center">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {searchTerm || statusFilter !== 'all' ? 'Nenhum arquivo encontrado' : 'Nenhum upload realizado'}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {searchTerm || statusFilter !== 'all' 
                      ? 'Tente ajustar os filtros para encontrar arquivos'
                      : 'Faça seu primeiro upload de arquivo CSV para começar'
                    }
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Arquivo
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Registros
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Enviado por
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Data
                          </th>
                          <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Ações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filtered.map((f, idx) => (
                          <tr key={`${f.id || f.filename || 'row'}-${idx}`} className="hover:bg-gray-50 transition-colors duration-200">
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                                  <FileText className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                                    {f.filename}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    ID: {f.id}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              {getBadge(f.status)}
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                <div>Total: {f.total_records}</div>
                                {f.processed_records > 0 && (
                                  <div className="text-xs text-gray-500">
                                    Processados: {f.processed_records}
                                    {f.failed_records > 0 && ` | Falhas: ${f.failed_records}`}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {f.uploaded_by_user_name || '-'}
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {fmt(f.created_at)}
                              </div>
                              {f.processed_at && (
                                <div className="text-xs text-gray-500">
                                  Processado: {fmt(f.processed_at)}
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end space-x-2">
                                <Button variant="outline" size="sm" className="text-xs">
                                  <Eye className="w-3 h-3 mr-1" />
                                  Ver
                                </Button>
                                {f.status === 'failed' && (
                                  <Button variant="outline" size="sm" className="text-xs text-red-600 border-red-200 hover:bg-red-50">
                                    <RotateCw className="w-3 h-3 mr-1" />
                                    Reprocessar
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
} 