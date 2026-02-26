'use client'

import { useState, useEffect } from 'react'
import MainLayout from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RefreshCw, Wallet, ArrowDownCircle, ArrowUpCircle, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { companiesAPI } from '@/lib/api'

interface Transaction {
  id: string
  date: string
  description: string
  type: 'credit' | 'debit'
  amount: number
  balance: number
  status: 'completed' | 'pending' | 'failed'
  category?: string
}

export default function BankAccountPage() {
  const { user } = useAuthStore()
  const [balance, setBalance] = useState<number>(0)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(false)
  const [balanceLoading, setBalanceLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const companyId = (user as any)?.company_id

  useEffect(() => {
    if (companyId) {
      loadData()
    }
  }, [companyId])

  const loadData = async () => {
    if (!companyId) return
    
    setLoading(true)
    setBalanceLoading(true)
    setError(null)
    
    try {
      const accounts = await companiesAPI.getBnsAccount(companyId)
      if (Array.isArray(accounts) && accounts.length > 0) {
        const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0)
        setBalance(totalBalance)
      } else {
        setBalance(0)
      }
      setTransactions([])
    } catch (err: any) {
      console.error('Erro ao carregar dados:', err)
      setError(err?.message || 'Erro ao carregar dados da conta')
      setBalance(0)
    } finally {
      setLoading(false)
      setBalanceLoading(false)
    }
  }

  const loadBalance = async () => {
    if (!companyId) return
    
    setBalanceLoading(true)
    setError(null)
    
    try {
      const accounts = await companiesAPI.getBnsAccount(companyId)
      if (Array.isArray(accounts) && accounts.length > 0) {
        const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0)
        setBalance(totalBalance)
      } else {
        setBalance(0)
      }
    } catch (err: any) {
      console.error('Erro ao carregar saldo:', err)
      setError(err?.message || 'Erro ao carregar saldo')
    } finally {
      setBalanceLoading(false)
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


  if (!companyId) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Conta / Extrato</h1>
            <p className="text-gray-600 mt-1">Saldo e histórico de transações</p>
          </div>
          <Card className="border-amber-200 bg-amber-50">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-amber-900">Conta não disponível</h3>
                  <p className="text-sm text-amber-700 mt-1">
                    Seu usuário não está vinculado a uma empresa. Entre em contato com o suporte.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Conta / Extrato</h1>
          <p className="text-gray-600 mt-1">Saldo e histórico de transações</p>
        </div>

        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Saldo */}
        <div className="max-w-md">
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
                    <p className="text-emerald-50 text-[10px]">Conta corrente</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadBalance}
                  disabled={balanceLoading}
                  className="text-white hover:bg-white/20 hover:text-white border-white/20 h-8 w-8 p-0"
                >
                  <RefreshCw className={`w-4 h-4 ${balanceLoading ? 'animate-spin' : ''}`} />
                </Button>
              </div>
              
              <div className="mt-4">
                {balanceLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span className="text-emerald-100 text-xs">Carregando...</span>
                  </div>
                ) : (
                  <div>
                    <p className="text-3xl font-bold tracking-tight">
                      {formatMoney(balance)}
                    </p>
                    <p className="text-emerald-100 text-[10px] mt-1">
                      Atualizado: {new Date().toLocaleTimeString('pt-BR')}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Extrato */}
        <div className="bg-white rounded-lg shadow-sm">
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
                        transaction.type === 'credit' 
                          ? 'bg-green-100 text-green-600' 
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
                        <p className="text-sm text-gray-500">
                          {formatDate(transaction.date)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right ml-4 flex-shrink-0">
                      <p className={`font-semibold text-lg ${
                        transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'credit' ? '+' : '-'}{formatMoney(Math.abs(transaction.amount))}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        Saldo: {formatMoney(transaction.balance)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

