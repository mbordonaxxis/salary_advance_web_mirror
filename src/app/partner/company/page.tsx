'use client'

import { useEffect, useState } from 'react'
import MainLayout from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Building2, Percent, Calendar, RefreshCw } from 'lucide-react'
import { partnerAPI } from '@/lib/api'
import { PartnerCompanySummary } from '@/types'
import { formatCNPJ, formatDate } from '@/lib/utils'

export default function PartnerCompanyPage() {
  const [companies, setCompanies] = useState<PartnerCompanySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await partnerAPI.companies()
      setCompanies(Array.isArray(data) ? data : [])
    } catch (e: any) {
      setError(e?.message || 'Falha ao carregar empresas afiliadas')
      setCompanies([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <MainLayout breadcrumbs={[{ label: 'Empresa', current: true }]}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Empresa Afiliada</h1>
            <p className="text-sm text-gray-600 mt-1">
              {companies.length === 1
                ? 'Empresa em que você participa do split de tarifa de adiantamento.'
                : 'Empresas em que você participa do split de tarifa de adiantamento.'}
            </p>
          </div>
          <button
            onClick={load}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50"
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
        </div>

        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent>
              <p className="text-sm text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {loading && companies.length === 0 && (
          <Card>
            <CardContent>
              <div className="py-10 flex items-center justify-center text-gray-500">
                <RefreshCw className="w-5 h-5 animate-spin mr-2" />
                Carregando…
              </div>
            </CardContent>
          </Card>
        )}

        {!loading && companies.length === 0 && !error && (
          <Card>
            <CardContent>
              <div className="py-10 text-center text-gray-500">
                <Building2 className="w-10 h-10 mx-auto mb-3 text-gray-400" />
                <p className="text-sm">Nenhuma empresa afiliada encontrada.</p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companies.map((c) => (
            <Card key={c.company_id} className="border-gray-200">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Building2 className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      <span className="truncate">{c.company_trade_name || c.company_name}</span>
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {c.company_trade_name && c.company_trade_name !== c.company_name ? c.company_name : 'Empresa contratante'}
                    </CardDescription>
                  </div>
                  {c.is_current ? (
                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">Vigente</Badge>
                  ) : (
                    <Badge variant="secondary">Encerrada</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <dl className="space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-gray-500 flex-shrink-0">CNPJ</dt>
                    <dd className="font-mono text-gray-900 text-right">{formatCNPJ(c.company_cnpj)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-gray-500 flex items-center gap-1.5">
                      <Percent className="w-3.5 h-3.5" />
                      Sua participação no split
                    </dt>
                    <dd className="font-semibold text-blue-700 text-base">
                      {c.partner_percentage.toFixed(2).replace('.', ',')}%
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-gray-500 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      Vigência
                    </dt>
                    <dd className="text-gray-900 text-right">
                      {formatDate(c.validity_start, 'short')}
                      {' → '}
                      {c.validity_end ? formatDate(c.validity_end, 'short') : <span className="text-gray-500">em aberto</span>}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 pt-2 border-t border-gray-100">
                    <dt className="text-gray-500 flex-shrink-0">Split config</dt>
                    <dd className="font-mono text-xs text-gray-500 break-all text-right">{c.split_config_id}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  )
}
