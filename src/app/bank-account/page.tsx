'use client'

import { useState, useEffect } from 'react'
import MainLayout from '@/components/layout/main-layout'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { RefreshCw, Wallet, ArrowDownCircle, ArrowUpCircle, Building2, Copy, Check, Key } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { companiesAPI, fundingsAPI, advancesAPI } from '@/lib/api'
import { BnsAccount, BnsPixKey } from '@/types'
import { toast } from 'sonner'

interface Transaction {
  id: string
  date: string
  description: string
  type: 'credit' | 'debit'
  amount: number
  status: 'completed' | 'pending' | 'failed'
  category?: string
  employeeName?: string
}

export default function BankAccountPage() {
  const { user } = useAuthStore()
  const [accounts, setAccounts] = useState<BnsAccount[]>([])
  const [pixKeys, setPixKeys] = useState<BnsPixKey[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [balanceLoading, setBalanceLoading] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const role = user?.role
  const entityId = role === 'FUNDING'
    ? (user as any)?.funding_id || (user as any)?.tenant_id
    : (user as any)?.company_id

  useEffect(() => {
    if (entityId) {
      loadData()
    } else {
      setLoading(false)
    }
  }, [entityId])

  const loadData = async () => {
    if (!entityId) return

    setLoading(true)
    setBalanceLoading(true)

    try {
      const isFunding = role === 'FUNDING'
      const [accountsRes, pixKeysRes, advancesRes] = await Promise.all([
        isFunding
          ? fundingsAPI.getBnsAccount(entityId).catch(() => [])
          : companiesAPI.getBnsAccount(entityId).catch(() => []),
        isFunding
          ? fundingsAPI.getBnsPixKeys(entityId).catch(() => [])
          : companiesAPI.getBnsPixKeys(entityId).catch(() => []),
        advancesAPI.list({ page: 1, page_size: 50 }).catch(() => ({ items: [] }))
      ])
      setAccounts(Array.isArray(accountsRes) ? accountsRes : [])
      setPixKeys(Array.isArray(pixKeysRes) ? pixKeysRes : [])

      const rawAdvances = (advancesRes as any)?.items || (Array.isArray(advancesRes) ? advancesRes : [])
      setTransactions(mapAdvancesToTransactions(rawAdvances))
    } catch {
      setAccounts([])
      setPixKeys([])
    } finally {
      setLoading(false)
      setBalanceLoading(false)
    }
  }

  const loadBalance = async () => {
    if (!entityId) return

    setBalanceLoading(true)

    try {
      const accountsRes = role === 'FUNDING'
        ? await fundingsAPI.getBnsAccount(entityId)
        : await companiesAPI.getBnsAccount(entityId)
      setAccounts(Array.isArray(accountsRes) ? accountsRes : [])
    } catch {
      // Silently fail - keep current state
    } finally {
      setBalanceLoading(false)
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const day = String(date.getDate()).padStart(2, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const year = date.getFullYear()
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${day}-${month}-${year} ${hours}:${minutes}`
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

  const mapAdvancesToTransactions = (advances: any[]): Transaction[] => {
    if (!Array.isArray(advances)) return []

    const txs: Transaction[] = []

    for (const adv of advances) {
      const name = adv.employee_name || 'Funcionário'
      const amount = adv.total_amount || adv.amount || 0

      if (adv.status === 'liquidado' && adv.settled_at) {
        txs.push({
          id: adv.id + '-settled',
          date: adv.settled_at,
          description: `Liquidação - ${name}`,
          type: 'credit',
          amount,
          status: 'completed',
          category: 'Liquidação',
          employeeName: name,
        })
      }

      if (adv.status === 'pago' && adv.paid_at) {
        txs.push({
          id: adv.id + '-paid',
          date: adv.paid_at,
          description: `Adiantamento pago - ${name}`,
          type: 'debit',
          amount,
          status: 'completed',
          category: 'Adiantamento',
          employeeName: name,
        })
      } else if (adv.status === 'solicitado') {
        txs.push({
          id: adv.id + '-requested',
          date: adv.requested_at || adv.created_at,
          description: `Adiantamento solicitado - ${name}`,
          type: 'debit',
          amount,
          status: 'pending',
          category: 'Adiantamento',
          employeeName: name,
        })
      } else if (adv.status === 'processando') {
        txs.push({
          id: adv.id + '-processing',
          date: adv.requested_at || adv.created_at,
          description: `Adiantamento em processamento - ${name}`,
          type: 'debit',
          amount,
          status: 'pending',
          category: 'Adiantamento',
          employeeName: name,
        })
      } else if (adv.status === 'falha') {
        txs.push({
          id: adv.id + '-failed',
          date: adv.requested_at || adv.created_at,
          description: `Adiantamento falhou - ${name}`,
          type: 'debit',
          amount,
          status: 'failed',
          category: 'Adiantamento',
          employeeName: name,
        })
      }
    }

    txs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    return txs
  }

  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0)
  const mainAccount = accounts[0]
  const hasAccount = accounts.length > 0

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Conta / Extrato</h1>
          <p className="text-gray-600 mt-1">Saldo e histórico de transações</p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card de Saldo */}
          <Card className="bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 text-white shadow-xl border-0 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24"></div>
            
            <CardContent className="p-5 relative z-10">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-emerald-100 text-xs font-medium">Saldo Disponível</p>
                    <p className="text-emerald-50 text-[10px]">Conta BNS</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadBalance}
                  disabled={balanceLoading || loading}
                  className="text-white hover:bg-white/20 hover:text-white border-white/20 h-8 w-8 p-0"
                >
                  <RefreshCw className={`w-4 h-4 ${balanceLoading ? 'animate-spin' : ''}`} />
                </Button>
              </div>
              
              <div className="mt-4">
                {loading || balanceLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span className="text-emerald-100 text-xs">Carregando...</span>
                  </div>
                ) : (
                  <div>
                    <p className="text-3xl font-bold tracking-tight">
                      {formatMoney(totalBalance)}
                    </p>
                    <p className="text-emerald-100 text-[10px] mt-1">
                      Atualizado: {new Date().toLocaleTimeString('pt-BR')}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Card de Dados Bancários */}
          {loading ? (
            <Card className="border shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-center py-8">
                  <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin"></div>
                </div>
              </CardContent>
            </Card>
          ) : hasAccount ? (
            <Card className="border shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-slate-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">Dados Bancários</p>
                    <p className="text-xs text-slate-500">Conta BNS</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-500">Agência</span>
                    <span className="text-sm font-medium text-slate-900">{mainAccount.agency}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm text-slate-500">Conta</span>
                    <span className="text-sm font-medium text-slate-900">{mainAccount.accountNumber}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-slate-500">Status</span>
                    <Badge variant={mainAccount.status === 'ACTIVE' ? 'default' : 'secondary'} className="text-xs">
                      {mainAccount.status === 'ACTIVE' ? 'Ativa' : mainAccount.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border shadow-sm bg-slate-50">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700">Dados Bancários</p>
                    <p className="text-xs text-slate-400">Não configurada</p>
                  </div>
                </div>
                
                <div className="text-center py-4">
                  <p className="text-sm text-slate-600 font-medium">Conta não cadastrada</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Entre em contato com um administrador para configurar sua conta.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Chaves PIX */}
        {!loading && pixKeys.length > 0 && (
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <Key className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">Chaves PIX</p>
                  <p className="text-xs text-slate-500">Para receber depósitos</p>
                </div>
              </div>
              
              <div className="space-y-3">
                {pixKeys.map((pixKey) => (
                  <div
                    key={pixKey.key}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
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
                      className="shrink-0 ml-3"
                    >
                      {copiedKey === pixKey.key ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Extrato - oculto para perfil de empresa */}
        {user?.role !== 'COMPANY' && <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Extrato de Transações</h2>
          </div>
          <div>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-500">Carregando transações...</p>
                </div>
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-12">
                <Wallet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">Nenhuma transação encontrada</p>
                <p className="text-sm text-gray-400 mt-1">As transações aparecerão aqui</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        transaction.status === 'failed'
                          ? 'bg-gray-100 text-gray-400'
                          : transaction.type === 'credit' 
                            ? 'bg-green-100 text-green-600' 
                            : transaction.status === 'pending'
                              ? 'bg-amber-100 text-amber-600'
                              : 'bg-red-100 text-red-600'
                      }`}>
                        {transaction.type === 'credit' ? (
                          <ArrowDownCircle className="w-5 h-5" />
                        ) : (
                          <ArrowUpCircle className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate mb-1">
                          {transaction.description}
                        </p>
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-gray-500">
                            {formatDate(transaction.date)}
                          </p>
                          {transaction.status === 'pending' && (
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Pendente</Badge>
                          )}
                          {transaction.status === 'failed' && (
                            <Badge variant="destructive" className="text-[10px] px-1.5 py-0">Falhou</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right ml-4 flex-shrink-0">
                      <p className={`font-semibold text-lg ${
                        transaction.status === 'failed'
                          ? 'text-gray-400 line-through'
                          : transaction.type === 'credit' 
                            ? 'text-green-600' 
                            : transaction.status === 'pending'
                              ? 'text-amber-600'
                              : 'text-red-600'
                      }`}>
                        {transaction.type === 'credit' ? '+' : '-'}{formatMoney(Math.abs(transaction.amount))}
                      </p>
                      {transaction.category && (
                        <p className="text-xs text-gray-400 mt-1">{transaction.category}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>}
      </div>
    </MainLayout>
  )
}
