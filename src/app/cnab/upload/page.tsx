'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/auth-store'
import { cnabAPI } from '@/lib/client'
import { CNABFile } from '@/types'
import {
  Upload,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  RotateCw,
  AlertCircle,
  Eye,
  Calendar,
  Filter,
  Search,
  Receipt
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import jsPDF from 'jspdf'

interface UploadState {
  isDragOver: boolean
  isUploading: boolean
  uploadProgress: number
  selectedFile: File | null
  operationType: 'payroll' | 'bill_payment'
}

export default function CNABUploadPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [uploadState, setUploadState] = useState<UploadState>({
    isDragOver: false,
    isUploading: false,
    uploadProgress: 0,
    selectedFile: null,
    operationType: 'payroll'
  })
  const [files, setFiles] = useState<CNABFile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [total, setTotal] = useState(0)

  useEffect(() => {
    loadFiles()
  }, [page])

  const loadFiles = async () => {
    setLoading(true)
    try {
      const response: any = await cnabAPI.list({ page, page_size: pageSize, status: statusFilter, search: searchTerm })
      const raw = Array.isArray(response?.items) ? response.items : (Array.isArray(response) ? response : (response?.data || []))
      
      // Debug: log dos dados recebidos
      console.log('CNAB Files Response:', response)
      console.log('Raw items:', raw)
      
      const mapStatus = (s: string): string => {
        const v = (s || '').toLowerCase()
        if (v === 'completed') return 'processed'
        if (v === 'error') return 'failed'
        if (v === 'pending') return 'processing'
        return v || 'uploaded'
      }
      const mapped = (raw as any[]).map((f: any) => {
        const uploadedByUserName = f.uploaded_by_user_name ?? f.UploadedByUserName
        return {
          id: f.id ?? f.ID ?? '',
          filename: f.filename ?? f.Filename ?? '',
          status: mapStatus(f.status ?? f.Status ?? ''),
          total_records: f.RecordCount ?? f.record_count ?? f.total_records ?? 0,
          processed_records: f.processed_records ?? f.ProcessedRecords ?? 0,
          failed_records: f.failed_records ?? f.FailedRecords ?? 0,
          created_at: f.created_at ?? f.uploaded_at ?? f.UploadedAt ?? f.CreatedAt ?? null,
          processed_at: f.processed_at ?? f.ProcessedAt ?? null,
          uploaded_by_user_name: uploadedByUserName && uploadedByUserName.trim() !== '' ? uploadedByUserName : null,
          operation_type: (f.operation_type ?? f.OperationType ?? 'payroll') === 'salary' ? 'payroll' : (f.operation_type ?? f.OperationType ?? 'payroll'),
        }
      }) as CNABFile[]
      setFiles(mapped)
      setTotal(response?.total ?? mapped.length)
    } catch (error) {
      console.error('Erro ao carregar arquivos:', error)
      toast.error('Erro ao carregar histórico de arquivos')
    } finally {
      setLoading(false)
    }
  }

  // Check permissions
  if (user?.role !== 'COMPANY') {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Negado</h3>
            <p className="text-gray-600">Apenas empresas podem fazer upload de arquivos CNAB.</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setUploadState(prev => ({ ...prev, isDragOver: true }))
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setUploadState(prev => ({ ...prev, isDragOver: false }))
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setUploadState(prev => ({ ...prev, isDragOver: false }))
    
    const droppedFiles = Array.from(e.dataTransfer.files)
    if (droppedFiles.length > 0) {
      handleFileSelect(droppedFiles[0])
    }
  }

  const handleFileSelect = (file: File) => {
    if (!file.name.endsWith('.txt')) {
      toast.error('Apenas arquivos .txt são aceitos')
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
      // Simular progresso
      const progressInterval = setInterval(() => {
        setUploadState(prev => {
          const newProgress = prev.uploadProgress + 20
          if (newProgress >= 100) {
            clearInterval(progressInterval)
            return { ...prev, uploadProgress: 100 }
          }
          return { ...prev, uploadProgress: newProgress }
        })
      }, 200)

      await cnabAPI.upload(uploadState.selectedFile, uploadState.operationType)
      
      toast.success(`Arquivo ${uploadState.selectedFile.name} enviado com sucesso!`)
      
      // Reset form
      setUploadState({
        isDragOver: false,
        isUploading: false,
        uploadProgress: 0,
        selectedFile: null,
        operationType: 'payroll'
      })

      // Reload files
      setTimeout(() => {
        loadFiles()
      }, 1000)

    } catch (error: any) {
      toast.error(error.message || 'Erro ao fazer upload do arquivo')
      setUploadState(prev => ({ ...prev, isUploading: false, uploadProgress: 0 }))
    }
  }


  const handleDownload = async (fileId: string) => {
    try {
      await cnabAPI.download(fileId)
      toast.success('Download iniciado')
    } catch (error: any) {
      toast.error(error.message || 'Erro ao fazer download')
    }
  }

  const handleGenerateReceipts = async (fileId: string, filename: string) => {
    const fmtCurrency = (n: number) =>
      Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    // Exibe o wall-clock do timestamp como veio do backend (sem conversão de
    // fuso) e trunca para o minuto. Evita o desencontro com o BNS, que envia o
    // horário local do servidor marcado como UTC.
    const fmtDate = (iso: string) => {
      const d = new Date(iso)
      if (isNaN(d.getTime())) return iso
      const dd = String(d.getUTCDate()).padStart(2, '0')
      const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
      const yyyy = d.getUTCFullYear()
      const hh = String(d.getUTCHours()).padStart(2, '0')
      const mi = String(d.getUTCMinutes()).padStart(2, '0')
      return `${dd}/${mm}/${yyyy} ${hh}:${mi}`
    }
    const fmtNowMinute = () => {
      const d = new Date()
      const dd = String(d.getDate()).padStart(2, '0')
      const mm = String(d.getMonth() + 1).padStart(2, '0')
      const yyyy = d.getFullYear()
      const hh = String(d.getHours()).padStart(2, '0')
      const mi = String(d.getMinutes()).padStart(2, '0')
      return `${dd}/${mm}/${yyyy} ${hh}:${mi}`
    }

    const renderRow = (pdf: jsPDF, label: string, value: string, y: number, leftX: number, rightX: number) => {
      pdf.setFont('helvetica', 'normal')
      pdf.text(label, leftX, y)
      pdf.text(String(value ?? ''), rightX, y, { align: 'right' })
      return y + 6
    }

    try {
      toast.loading('Gerando comprovantes...', { id: 'gen-receipts' })
      const resp: any = await cnabAPI.getReceipts(fileId)
      const list: any[] = Array.isArray(resp) ? resp : (Array.isArray(resp?.data) ? resp.data : [])

      if (list.length === 0) {
        toast.dismiss('gen-receipts')
        toast.error('Nenhum comprovante disponível para este arquivo')
        return
      }

      const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
      const pageW = pdf.internal.pageSize.getWidth()
      const pageH = pdf.internal.pageSize.getHeight()
      const margin = 20
      const rightX = pageW - margin

      list.forEach((r: any, idx: number) => {
        if (idx > 0) pdf.addPage()
        let y = margin + 6

        pdf.setFont('helvetica', 'bold')
        pdf.setFontSize(16)
        pdf.text('COMPROVANTE DE PAGAMENTO DE SALÁRIO', pageW / 2, y, { align: 'center' })
        y += 8
        pdf.setFontSize(13)
        pdf.text('BNS - BANCO DIGITAL', pageW / 2, y, { align: 'center' })
        y += 10
        pdf.setLineWidth(0.3)
        pdf.line(margin, y, rightX, y)
        y += 10

        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(12)
        pdf.text('DADOS DA TRANSAÇÃO', margin, y)
        y += 7
        pdf.setFontSize(11)
        y = renderRow(pdf, 'ID da Transação:', r.id, y, margin, rightX)
        y = renderRow(pdf, 'Data:', fmtDate(r.completed_at), y, margin, rightX)
        y = renderRow(pdf, 'Valor Pago:', fmtCurrency(r.gross_amount), y, margin, rightX)
        y = renderRow(pdf, 'Valor Líquido:', fmtCurrency(r.net_amount), y, margin, rightX)
        y = renderRow(pdf, 'Tarifas Descontadas:', fmtCurrency(r.total_deducted), y, margin, rightX)
        y += 4

        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(12)
        pdf.text('DADOS DO DESTINATÁRIO', margin, y)
        y += 7
        pdf.setFontSize(11)
        y = renderRow(pdf, 'Nome:', r.recipient_name, y, margin, rightX)
        y = renderRow(pdf, 'CPF:', r.recipient_cpf, y, margin, rightX)
        y += 4

        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(12)
        pdf.text('DADOS DO PAGADOR', margin, y)
        y += 7
        pdf.setFontSize(11)
        y = renderRow(pdf, 'Empresa:', r.payer_name, y, margin, rightX)
        y = renderRow(pdf, 'CNPJ:', r.payer_cnpj, y, margin, rightX)

        const noteY = pageH - margin - 26
        pdf.setLineWidth(0.2)
        pdf.rect(margin, noteY, pageW - 2 * margin, 12)
        pdf.setFontSize(9)
        pdf.text(
          'Este documento foi gerado eletronicamente e possui validade legal.',
          pageW / 2, noteY + 7,
          { align: 'center' }
        )

        const footerY = pageH - margin
        const ts = fmtNowMinute()
        pdf.setFontSize(8)
        pdf.text(`Documento gerado em ${ts}`, pageW / 2, footerY - 4, { align: 'center' })
        pdf.text('BNS - Banco Digital', pageW / 2, footerY, { align: 'center' })
      })

      const safeName = (filename || '').replace(/\.[^.]+$/, '').replace(/[^\w\-]+/g, '_')
      pdf.save(`comprovantes_${safeName || fileId}.pdf`)

      toast.dismiss('gen-receipts')
      toast.success(`${list.length} comprovante${list.length > 1 ? 's' : ''} gerado${list.length > 1 ? 's' : ''}`)
    } catch (error: any) {
      toast.dismiss('gen-receipts')
      toast.error(error?.message || 'Erro ao gerar comprovantes')
    }
  }

  const getStatusBadge = (file: any) => {
    const { status, processed_records = 0, failed_records = 0, total_records = 0 } = file
    
    // Determinar status baseado nos contadores
    let finalStatus = status
    if (status === 'completed' || status === 'processed') {
      if (failed_records === 0 && processed_records > 0) {
        finalStatus = 'success_total'
      } else if (failed_records > 0 && processed_records > 0) {
        finalStatus = 'success_partial'
      } else if (failed_records > 0 && processed_records === 0) {
        finalStatus = 'failed_total'
      }
    }
    
    const statusConfig = {
      received: { label: 'Recebido', className: 'bg-blue-100 text-blue-800', icon: Upload },
      uploaded: { label: 'Enviado', className: 'bg-blue-100 text-blue-800', icon: Upload },
      processing: { label: 'Processando', className: 'bg-yellow-100 text-yellow-800', icon: Clock },
      success_total: { label: 'Sucesso Total', className: 'bg-green-100 text-green-800', icon: CheckCircle },
      success_partial: { label: 'Sucesso Parcial', className: 'bg-orange-100 text-orange-800', icon: AlertCircle },
      failed_total: { label: 'Falha Total', className: 'bg-red-100 text-red-800', icon: XCircle },
      processed: { label: 'Processado', className: 'bg-green-100 text-green-800', icon: CheckCircle },
      failed: { label: 'Falhou', className: 'bg-red-100 text-red-800', icon: XCircle }
    }
    
    const config = statusConfig[finalStatus as keyof typeof statusConfig] || statusConfig.uploaded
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

  const filteredFiles = files.filter(file => {
    const matchesSearch = searchTerm === '' || 
      file.filename.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || file.status === statusFilter
    
    return matchesSearch && matchesStatus
  })
  const totalPages = Math.max(1, Math.ceil((filteredFiles.length ? total : total) / pageSize))
  const pagedFiles = filteredFiles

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
                  <div className="w-2 h-8 bg-gradient-to-b from-green-500 to-emerald-600 rounded-full"></div>
                  <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Upload Folha Pagto (CNAB)</h1>
                </div>
                <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">
                  Faça upload dos arquivos CNAB para processamento automático de folha de pagamento
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadFiles}
                  disabled={loading}
                  className="border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                >
                  <RotateCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
              </div>
            </div>
          </div>

          {/* Upload Section */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Upload Card */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5 text-green-600" />
                  Novo Upload
                </CardTitle>
                <CardDescription>
                  Faça upload do arquivo CNAB de folha de pagamento
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">

                {/* File Drop Zone */}
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ${
                    uploadState.isDragOver
                      ? 'border-green-400 bg-green-50'
                      : uploadState.selectedFile
                      ? 'border-green-300 bg-green-50/50'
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
                        <p className="text-sm text-gray-500">
                          {(uploadState.selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setUploadState(prev => ({ ...prev, selectedFile: null }))}
                      >
                        Remover arquivo
                      </Button>
                    </div>
                  ) : (
                    <>
                      <Upload className={`w-12 h-12 mx-auto mb-4 ${
                        uploadState.isDragOver ? 'text-green-500' : 'text-gray-400'
                      }`} />
                      <div className="space-y-2">
                        <p className="text-lg font-medium text-gray-900">
                          {uploadState.isDragOver ? 'Solte o arquivo aqui' : 'Arraste o arquivo CNAB aqui'}
                        </p>
                        <p className="text-sm text-gray-500">
                          ou clique para selecionar (apenas arquivos .txt, máximo 10MB)
                        </p>
                      </div>
                      <input
                        type="file"
                        accept=".txt"
                        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                        className="hidden"
                        id="file-input"
                      />
                      <label htmlFor="file-input">
                        <Button variant="outline" className="mt-4" asChild>
                          <span>Selecionar Arquivo</span>
                        </Button>
                      </label>
                    </>
                  )}
                </div>

                {/* Upload Progress */}
                {uploadState.isUploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Fazendo upload...</span>
                      <span>{uploadState.uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadState.uploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Upload Button */}
                <Button
                  onClick={handleUpload}
                  disabled={!uploadState.selectedFile || uploadState.isUploading}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  {uploadState.isUploading ? (
                    <>
                      <Clock className="w-4 h-4 mr-2 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Fazer Upload
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Info Card */}
            <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  Informações Importantes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div>
                      <p className="font-medium text-gray-900">Formatos Aceitos</p>
                      <p className="text-sm text-gray-600">Apenas arquivos .txt no formato CNAB 240 ou 400</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <p className="font-medium text-gray-900">Tamanho Máximo</p>
                      <p className="text-sm text-gray-600">Arquivos de até 10MB são aceitos</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    <div>
                      <p className="font-medium text-gray-900">Processamento</p>
                      <p className="text-sm text-gray-600">O processamento pode levar alguns minutos dependendo do tamanho</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-amber-500 rounded-full mt-2"></div>
                    <div>
                      <p className="font-medium text-gray-900">Validação</p>
                      <p className="text-sm text-gray-600">Todos os registros são validados automaticamente</p>
                    </div>
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>

          {/* History Section */}
          <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>Histórico de Uploads</CardTitle>
                  <CardDescription>
                    Acompanhe o status de todos os arquivos enviados
                  </CardDescription>
                </div>
                
                {/* Filters */}
                <div className="flex gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Buscar arquivo..."
                      value={searchTerm}
                      onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }}
                      className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div className="flex gap-2">
                    <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
                      <option value="all">Todos</option>
                      <option value="uploaded">Enviado</option>
                      <option value="processing">Processando</option>
                      <option value="processed">Processado</option>
                      <option value="failed">Falhou</option>
                    </select>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-12 text-center">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                  <p className="mt-4 text-gray-600 text-lg">Carregando histórico...</p>
                </div>
              ) : filteredFiles.length === 0 ? (
                <div className="p-12 text-center">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {searchTerm || statusFilter !== 'all' ? 'Nenhum arquivo encontrado' : 'Nenhum upload realizado'}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {searchTerm || statusFilter !== 'all' 
                      ? 'Tente ajustar os filtros para encontrar arquivos'
                      : 'Faça seu primeiro upload de arquivo CNAB para começar'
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
                            Tipo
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
                        {pagedFiles.map((file) => (
                          <tr key={file.id} className="hover:bg-gray-50 transition-colors duration-200">
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                                  <FileText className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                                    {file.filename}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    ID: {file.id}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <span className="text-sm text-gray-900">
                                {getOperationTypeLabel(file.operation_type)}
                              </span>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              {getStatusBadge(file)}
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                <div>Total: {file.total_records}</div>
                                <div className="text-xs text-gray-500">
                                  Processados: {file.processed_records || 0}
                                  {file.failed_records > 0 && ` | Falhas: ${file.failed_records}`}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {file.uploaded_by_user_name && file.uploaded_by_user_name.trim() !== '' ? file.uploaded_by_user_name : '-'}
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {formatDate(file.created_at)}
                              </div>
                              {file.processed_at && (
                                <div className="text-xs text-gray-500">
                                  Processado: {formatDate(file.processed_at)}
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap text-right">
                              <div className="flex justify-end space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => router.push(`/cnab/files/${file.id}`)}
                                  className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>


                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDownload(file.id)}
                                  className="text-green-600 hover:text-green-800 hover:bg-green-50"
                                >
                                  <Download className="w-4 h-4" />
                                </Button>

                                {file.status === 'processed' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleGenerateReceipts(file.id, file.filename)}
                                    className="text-amber-600 hover:text-amber-800 hover:bg-amber-50"
                                    title="Gerar comprovantes"
                                  >
                                    <Receipt className="w-4 h-4" />
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                    <div className="text-sm text-gray-600">Página {page} de {totalPages} • Total: {total}</div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" disabled={page<=1} onClick={() => setPage(p => Math.max(1, p-1))}>Anterior</Button>
                      <Button variant="outline" size="sm" disabled={page>=totalPages} onClick={() => setPage(p => Math.min(totalPages, p+1))}>Próxima</Button>
                    </div>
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