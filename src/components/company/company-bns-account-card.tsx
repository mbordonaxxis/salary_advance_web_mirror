'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { RefreshCw, Wallet, Copy, Check, Key, AlertCircle, Building2 } from 'lucide-react'
import { companiesAPI } from '@/lib/api'
import { BnsAccount, BnsPixKey } from '@/types'
import { toast } from 'sonner'

interface CompanyBnsAccountCardProps {
  companyId: string
  bnsCompanyId?: string | null
}

export default function CompanyBnsAccountCard({ companyId, bnsCompanyId }: CompanyBnsAccountCardProps) {
  const [accounts, setAccounts] = useState<BnsAccount[]>([])
  const [pixKeys, setPixKeys] = useState<BnsPixKey[]>([])
  const [loading, setLoading] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  useEffect(() => {
    if (bnsCompanyId) {
      loadData()
    }
  }, [companyId, bnsCompanyId])

  const loadData = async () => {
    if (!bnsCompanyId) return
    
    setLoading(true)
    try {
      const [accountsRes, pixKeysRes] = await Promise.all([
        companiesAPI.getBnsAccount(companyId),
        companiesAPI.getBnsPixKeys(companyId)
      ])
      setAccounts(Array.isArray(accountsRes) ? accountsRes : [])
      setPixKeys(Array.isArray(pixKeysRes) ? pixKeysRes : [])
    } catch {
      setAccounts([])
      setPixKeys([])
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key)
      setCopiedKey(key)
      toast.success('Chave PIX copiada!')
      setTimeout(() => setCopiedKey(null), 2000)
    } catch {
      toast.error('Erro ao copiar chave')
    }
  }

  const formatMoney = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatKeyType = (keyType: string) => {
    const types: Record<string, string> = {
      'CPF': 'CPF',
      'CNPJ': 'CNPJ',
      'EMAIL': 'E-mail',
      'PHONE': 'Telefone',
      'EVP': 'Aleatória'
    }
    return types[keyType] || keyType
  }

  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0)

  if (!bnsCompanyId) {
    return (
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-amber-900">Conta BNS não configurada</h3>
              <p className="text-sm text-amber-700 mt-1">
                Esta empresa ainda não possui uma conta BNS vinculada. 
                Entre em contato com o suporte para configurar.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card className="bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 text-white shadow-xl border-0 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24"></div>
        
        <CardContent className="p-6 relative z-10">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <p className="text-emerald-100 text-sm font-medium">Saldo BNS</p>
                <p className="text-emerald-50 text-xs">Conta da empresa</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={loadData}
              disabled={loading}
              className="text-white hover:bg-white/20 hover:text-white h-9 w-9 p-0"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
          
          <div className="mt-6">
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span className="text-emerald-100 text-sm">Carregando...</span>
              </div>
            ) : (
              <div>
                <p className="text-4xl font-bold tracking-tight">
                  {formatMoney(totalBalance)}
                </p>
                {accounts.length > 0 && (
                  <p className="text-emerald-100 text-xs mt-2">
                    {accounts.length} conta{accounts.length > 1 ? 's' : ''} ativa{accounts.length > 1 ? 's' : ''}
                  </p>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {pixKeys.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Key className="w-4 h-4 text-emerald-600" />
              Chaves PIX para Depósito
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pixKeys.map((pixKey, index) => (
              <div
                key={pixKey.key || index}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-mono text-sm font-medium text-slate-900 break-all">
                      {pixKey.key}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {formatKeyType(pixKey.keyType)}
                      </Badge>
                      <span className={`text-xs ${pixKey.status === 'ACTIVE' ? 'text-emerald-600' : 'text-slate-500'}`}>
                        {pixKey.status === 'ACTIVE' ? 'Ativa' : pixKey.status}
                      </span>
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(pixKey.key)}
                  className="shrink-0"
                >
                  {copiedKey === pixKey.key ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {!loading && pixKeys.length === 0 && (
        <Card className="border-slate-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                <Key className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <h3 className="font-medium text-slate-900">Nenhuma chave PIX cadastrada</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Cadastre uma chave PIX para receber depósitos.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
