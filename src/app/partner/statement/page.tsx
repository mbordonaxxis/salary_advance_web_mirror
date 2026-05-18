'use client'

import { useEffect, useMemo, useState } from 'react'
import MainLayout from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'
import {
  RefreshCw,
  Receipt,
  TrendingUp,
  Hash,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
} from 'lucide-react'
import { partnerAPI } from '@/lib/api'
import {
  PartnerCompanySummary,
  PartnerSplitTransaction,
  PartnerStatementSummary,
  AdvanceStatus,
} from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'

const PAGE_SIZE = 15

const STATUS_LABEL: Record<AdvanceStatus, string> = {
  solicitado: 'Solicitado',
  processando: 'Processando',
  pago: 'Pago',
  parcialmente_liquidado: 'Parcialmente liquidado',
  liquidado: 'Liquidado',
  falha: 'Falha',
}

const STATUS_STYLE: Record<AdvanceStatus, string> = {
  solicitado: 'bg-gray-100 text-gray-700 border-gray-200',
  processando: 'bg-amber-100 text-amber-700 border-amber-200',
  pago: 'bg-blue-100 text-blue-700 border-blue-200',
  parcialmente_liquidado: 'bg-orange-100 text-orange-700 border-orange-200',
  liquidado: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  falha: 'bg-red-100 text-red-700 border-red-200',
}

export default function PartnerStatementPage() {
  const [companies, setCompanies] = useState<PartnerCompanySummary[]>([])
  const [items, setItems] = useState<PartnerSplitTransaction[]>([])
  const [summary, setSummary] = useState<PartnerStatementSummary | null>(null)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [filterCompany, setFilterCompany] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterFrom, setFilterFrom] = useState<string>('')
  const [filterTo, setFilterTo] = useState<string>('')

  useEffect(() => {
    partnerAPI.companies().then(setCompanies).catch(() => setCompanies([]))
  }, [])

  useEffect(() => {
    loadStatement()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filterCompany, filterStatus, filterFrom, filterTo])

  const loadStatement = async () => {
    setLoading(true)
    setError(null)
    try {
      const resp = await partnerAPI.advances({
        page,
        page_size: PAGE_SIZE,
        company_id: filterCompany !== 'all' ? filterCompany : undefined,
        status: filterStatus !== 'all' ? filterStatus : undefined,
        from: filterFrom || undefined,
        to: filterTo || undefined,
      })
      setItems(resp.items || [])
      setSummary(resp.summary)
      setTotal(resp.total || 0)
    } catch (e: any) {
      setError(e?.message || 'Falha ao carregar extrato')
      setItems([])
      setSummary(null)
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async () => {
    if (exporting || loading) return
    setExporting(true)
    setError(null)
    try {
      // Busca todas as páginas com os filtros atuais (page_size máximo permitido pela API = 100).
      const exportPageSize = 100
      const allItems: PartnerSplitTransaction[] = []
      let pageToFetch = 1
      while (true) {
        const resp = await partnerAPI.advances({
          page: pageToFetch,
          page_size: exportPageSize,
          company_id: filterCompany !== 'all' ? filterCompany : undefined,
          status: filterStatus !== 'all' ? filterStatus : undefined,
          from: filterFrom || undefined,
          to: filterTo || undefined,
        })
        allItems.push(...(resp.items || []))
        const respTotal = resp.total || 0
        if (allItems.length >= respTotal || (resp.items || []).length < exportPageSize) break
        pageToFetch += 1
      }

      if (allItems.length === 0) {
        setError('Nenhuma transação para exportar com os filtros atuais.')
        return
      }

      // Monta CSV. Separador ';' (pt-BR) e BOM para o Excel abrir em UTF-8.
      const header = [
        'Data de pagamento',
        'Data de liquidação',
        'Adto #',
        'Empresa',
        'Funcionário',
        'CPF',
        'Tarifa total',
        'Sua %',
        'Previsto',
        'Recebido',
        'Status',
      ]
      const formatNumber = (n: number) =>
        (Math.round(n * 100) / 100).toFixed(2).replace('.', ',')
      const rows = allItems.map((t) => [
        t.paid_at ? formatDate(t.paid_at, 'short') : '',
        t.settled_at ? formatDate(t.settled_at, 'short') : '',
        String(t.advance_number),
        t.company_name,
        t.employee_name,
        t.employee_cpf,
        formatNumber(t.fee_amount_corporation),
        formatNumber(t.partner_percentage),
        formatNumber(t.partner_amount),
        formatNumber(t.partner_amount_paid),
        STATUS_LABEL[t.status],
      ])

      const escapeCSV = (v: string) => {
        if (/[;"\n\r]/.test(v)) return `"${v.replace(/"/g, '""')}"`
        return v
      }
      const csv =
        '﻿' +
        [header, ...rows]
          .map((row) => row.map((cell) => escapeCSV(String(cell ?? ''))).join(';'))
          .join('\r\n')

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `extrato-partner-${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (e: any) {
      setError(e?.message || 'Falha ao exportar planilha')
    } finally {
      setExporting(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const hasActiveFilters = filterCompany !== 'all' || filterStatus !== 'all' || filterFrom || filterTo

  const clearFilters = () => {
    setFilterCompany('all')
    setFilterStatus('all')
    setFilterFrom('')
    setFilterTo('')
    setPage(1)
  }

  // Reset page para 1 quando algum filtro muda
  useEffect(() => {
    setPage(1)
  }, [filterCompany, filterStatus, filterFrom, filterTo])

  const cards = useMemo(
    () => [
      {
        label: 'Total previsto no período',
        value: formatCurrency(summary?.total_partner_amount || 0),
        icon: TrendingUp,
        accent: 'text-gray-600',
        bg: 'bg-gray-50',
      },
      {
        label: 'Total recebido no período',
        value: formatCurrency(summary?.total_partner_amount_paid || 0),
        icon: TrendingUp,
        accent: 'text-emerald-600',
        bg: 'bg-emerald-50',
      },
      {
        label: 'Adiantamentos no período',
        value: String(summary?.total_advances || 0),
        icon: Hash,
        accent: 'text-blue-600',
        bg: 'bg-blue-50',
      },
      {
        label: 'Ticket médio previsto',
        value: formatCurrency(summary?.average_partner_amount || 0),
        icon: Receipt,
        accent: 'text-gray-600',
        bg: 'bg-gray-50',
      },
      {
        label: 'Ticket médio recebido',
        value: formatCurrency(summary?.average_partner_amount_paid || 0),
        icon: Receipt,
        accent: 'text-purple-600',
        bg: 'bg-purple-50',
      },
    ],
    [summary]
  )

  return (
    <MainLayout breadcrumbs={[{ label: 'Extrato', current: true }]}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Extrato de Split</h1>
            <p className="text-sm text-gray-600 mt-1">
              Transações em que você recebeu uma parcela da tarifa de adiantamento.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading || exporting || items.length === 0}
            >
              <Download className={`w-4 h-4 ${exporting ? 'animate-pulse' : ''}`} />
              {exporting ? 'Exportando…' : 'Exportar'}
            </button>
            <button
              onClick={loadStatement}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50"
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {cards.map((c) => (
            <Card key={c.label} className="border-gray-200">
              <CardContent className="flex items-center gap-4 py-2">
                <div className={`w-12 h-12 rounded-lg ${c.bg} flex items-center justify-center`}>
                  <c.icon className={`w-6 h-6 ${c.accent}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">{c.label}</p>
                  <p className={`text-xl font-semibold ${c.accent} mt-1`}>{c.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <Card className="border-gray-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                Filtros
              </CardTitle>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
                >
                  <X className="w-3.5 h-3.5" /> Limpar
                </button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="filter-company" className="text-xs text-gray-600 mb-1.5 block">
                  Empresa
                </Label>
                <Select value={filterCompany} onValueChange={setFilterCompany}>
                  <SelectTrigger id="filter-company" className="w-full">
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas as empresas</SelectItem>
                    {companies.map((c) => (
                      <SelectItem key={c.company_id} value={c.company_id}>
                        {c.company_trade_name || c.company_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="filter-status" className="text-xs text-gray-600 mb-1.5 block">
                  Status
                </Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger id="filter-status" className="w-full">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os status</SelectItem>
                    <SelectItem value="pago">Pago</SelectItem>
                    <SelectItem value="parcialmente_liquidado">Parcialmente liquidado</SelectItem>
                    <SelectItem value="liquidado">Liquidado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="filter-from" className="text-xs text-gray-600 mb-1.5 block">
                  De
                </Label>
                <Input
                  id="filter-from"
                  type="date"
                  value={filterFrom}
                  onChange={(e) => setFilterFrom(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="filter-to" className="text-xs text-gray-600 mb-1.5 block">
                  Até
                </Label>
                <Input
                  id="filter-to"
                  type="date"
                  value={filterTo}
                  onChange={(e) => setFilterTo(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-base">Transações</CardTitle>
            <CardDescription>
              Cada linha representa um adiantamento em que você participou do split de tarifa.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            {error && (
              <div className="px-6 pb-4">
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                  {error}
                </p>
              </div>
            )}

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Adto #</TableHead>
                  <TableHead>Empresa</TableHead>
                  <TableHead>Funcionário</TableHead>
                  <TableHead className="text-right">Tarifa total</TableHead>
                  <TableHead className="text-right">Sua %</TableHead>
                  <TableHead className="text-right">Previsto</TableHead>
                  <TableHead className="text-right">Recebido</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-10 text-gray-500">
                      <RefreshCw className="w-5 h-5 animate-spin inline-block mr-2" />
                      Carregando…
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-10 text-gray-500">
                      Nenhuma transação encontrada para os filtros atuais.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((t) => (
                    <TableRow key={t.advance_id}>
                      <TableCell className="text-gray-700">
                        <div className="flex flex-col">
                          <span>{formatDate(t.paid_at || t.requested_at, 'short')}</span>
                          {t.settled_at && (
                            <span className="text-xs text-gray-400">
                              liq. {formatDate(t.settled_at, 'short')}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-gray-600">
                        #{t.advance_number}
                      </TableCell>
                      <TableCell className="text-gray-900">{t.company_name}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-gray-900">{t.employee_name}</span>
                          <span className="text-xs text-gray-400 font-mono">{t.employee_cpf}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-gray-700">
                        {formatCurrency(t.fee_amount_corporation)}
                      </TableCell>
                      <TableCell className="text-right text-gray-700">
                        {t.partner_percentage.toFixed(2).replace('.', ',')}%
                      </TableCell>
                      <TableCell className="text-right text-gray-700">
                        {formatCurrency(t.partner_amount)}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-emerald-700">
                        {formatCurrency(t.partner_amount_paid)}
                      </TableCell>
                      <TableCell>
                        <Badge className={`${STATUS_STYLE[t.status]} font-medium`}>
                          {STATUS_LABEL[t.status]}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            {/* Pagination */}
            {total > 0 && (
              <div className="flex items-center justify-between px-6 pt-4 border-t border-gray-100 mt-2">
                <p className="text-xs text-gray-500">
                  Página {page} de {totalPages} · {total} transação{total === 1 ? '' : 'ões'}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    disabled={page === 1 || loading}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded-md border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    disabled={page === totalPages || loading}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="p-1.5 rounded-md border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
