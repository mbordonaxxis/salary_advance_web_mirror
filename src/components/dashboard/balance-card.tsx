'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RefreshCw, Wallet } from 'lucide-react'

interface BalanceCardProps {
  initialBalance?: number
  onRefresh?: () => Promise<number>
}

export default function BalanceCard({ initialBalance, onRefresh }: BalanceCardProps) {
  const [balance, setBalance] = useState<number>(initialBalance ?? 0)
  const [loading, setLoading] = useState(false)

  // Simular carregamento inicial
  useEffect(() => {
    if (initialBalance === undefined) {
      loadBalance()
    } else {
      setBalance(initialBalance)
    }
  }, [initialBalance])

  const loadBalance = async () => {
    setLoading(true)
    try {
      // Simular chamada à API
      await new Promise(resolve => setTimeout(resolve, 800))
      
      if (onRefresh) {
        const newBalance = await onRefresh()
        setBalance(newBalance)
      } else {
        // Valor mockado padrão
        setBalance(125000.50)
      }
    } catch (error) {
      console.error('Erro ao carregar saldo:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatMoney = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  return (
    <Card className="bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 text-white shadow-xl border-0 overflow-hidden relative max-w-md">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24"></div>
      
      <CardContent className="p-5 relative z-10">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-emerald-100 text-xs font-medium">Saldo em Conta</p>
              <p className="text-emerald-50 text-[10px]">Disponível</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={loadBalance}
            disabled={loading}
            className="text-white hover:bg-white/20 hover:text-white border-white/20 h-8 w-8 p-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        
        <div className="mt-4">
          {loading ? (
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
  )
}

