'use client'

import { useState, useEffect } from 'react'
import MainLayout from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RefreshCw, Wallet, ArrowDownCircle, ArrowUpCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'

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

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    setBalanceLoading(true)
    
    try {
      // Simular chamada à API
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock de saldo baseado no role
      const mockBalance = user?.role === 'COMPANY' ? 125000.50 
                         : user?.role === 'FUNDING' ? 2500000.75
                         : 850000.25
      
      setBalance(mockBalance)
      
      // Mock de transações
      const mockTransactions: Transaction[] = [
        {
          id: '1',
          date: new Date().toISOString(),
          description: 'Crédito - Tarifa recebida',
          type: 'credit',
          amount: 1250.00,
          balance: mockBalance,
          status: 'completed',
          category: 'Receita'
        },
        {
          id: '2',
          date: new Date(Date.now() - 86400000).toISOString(),
          description: 'Débito - Pagamento de adiantamento',
          type: 'debit',
          amount: 5000.00,
          balance: mockBalance - 1250.00,
          status: 'completed',
          category: 'Pagamento'
        },
        {
          id: '3',
          date: new Date(Date.now() - 2 * 86400000).toISOString(),
          description: 'Crédito - Tarifa recebida',
          type: 'credit',
          amount: 850.50,
          balance: mockBalance - 1250.00 + 5000.00,
          status: 'completed',
          category: 'Receita'
        },
        {
          id: '4',
          date: new Date(Date.now() - 3 * 86400000).toISOString(),
          description: 'Débito - Taxa de serviço',
          type: 'debit',
          amount: 150.00,
          balance: mockBalance - 1250.00 + 5000.00 - 850.50,
          status: 'completed',
          category: 'Taxa'
        },
        {
          id: '5',
          date: new Date(Date.now() - 4 * 86400000).toISOString(),
          description: 'Crédito - Reembolso',
          type: 'credit',
          amount: 2000.00,
          balance: mockBalance - 1250.00 + 5000.00 - 850.50 + 150.00,
          status: 'completed',
          category: 'Reembolso'
        },
        {
          id: '6',
          date: new Date(Date.now() - 5 * 86400000).toISOString(),
          description: 'Débito - Pagamento de adiantamento',
          type: 'debit',
          amount: 3000.00,
          balance: mockBalance - 1250.00 + 5000.00 - 850.50 + 150.00 - 2000.00,
          status: 'pending',
          category: 'Pagamento'
        },
        {
          id: '7',
          date: new Date(Date.now() - 6 * 86400000).toISOString(),
          description: 'Crédito - Tarifa recebida',
          type: 'credit',
          amount: 450.75,
          balance: mockBalance - 1250.00 + 5000.00 - 850.50 + 150.00 - 2000.00 + 3000.00,
          status: 'completed',
          category: 'Receita'
        },
        {
          id: '8',
          date: new Date(Date.now() - 7 * 86400000).toISOString(),
          description: 'Débito - Taxa de serviço',
          type: 'debit',
          amount: 75.25,
          balance: mockBalance - 1250.00 + 5000.00 - 850.50 + 150.00 - 2000.00 + 3000.00 - 450.75,
          status: 'completed',
          category: 'Taxa'
        }
      ]
      
      setTransactions(mockTransactions)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
      setBalanceLoading(false)
    }
  }

  const loadBalance = async () => {
    setBalanceLoading(true)
    try {
      // Simular chamada à API
      await new Promise(resolve => setTimeout(resolve, 800))
      
      const mockBalance = user?.role === 'COMPANY' ? 125000.50 
                         : user?.role === 'FUNDING' ? 2500000.75
                         : 850000.25
      
      setBalance(mockBalance)
    } catch (error) {
      console.error('Erro ao carregar saldo:', error)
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


  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Conta / Extrato</h1>
          <p className="text-gray-600 mt-1">Saldo e histórico de transações</p>
        </div>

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

