'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import MainLayout from '@/components/layout/main-layout'
import { useAuthStore } from '@/stores/auth-store'
import { fundingService } from '@/lib/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Building2, Search, Filter, RotateCw } from 'lucide-react'

export default function FundingCompaniesPage() {
  const { user } = useAuthStore()
  const router = useRouter()
  const [companies, setCompanies] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (user && user.role !== 'FUNDING') {
      router.replace('/dashboard')
    }
  }, [user, router])

  useEffect(() => {
    loadCompanies()
  }, [])

  const loadCompanies = async () => {
    setLoading(true)
    try {
      const response = await fundingService.getCompanies({ search })
      setCompanies(response.data)
    } catch (e) {
      console.error('Erro ao carregar empresas financiadas:', e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto p-4 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Empresas Financiadas</h1>
          <div className="flex items-center gap-2">
            <input className="border rounded px-3 py-2" placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <Button onClick={loadCompanies} variant="outline" size="sm">
              <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((c) => (
            <Card key={c.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" /> {c.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">CNPJ: {c.cnpj}</p>
                <p className="text-sm text-gray-600">Último adiantamento: {c.lastAdvance}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  )
} 