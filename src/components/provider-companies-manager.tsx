'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { providersAPI, companiesAPI } from '@/lib/client'
import { toast } from 'react-hot-toast'
import { Building2, Plus, X, Edit, Trash2, Percent } from 'lucide-react'
import ConfirmationModal from '@/components/ui/confirmation-modal'

interface CompanyData {
  id: string
  name: string
  cnpj: string
  status?: string
  provider_id?: string
  provider_commission_percentage?: number
  provider_associated_at?: string
  created_at: string
  updated_at?: string
}

interface ProviderCompaniesManagerProps {
  providerId: string
}

export default function ProviderCompaniesManager({ providerId }: ProviderCompaniesManagerProps) {
  const [associatedCompanies, setAssociatedCompanies] = useState<CompanyData[]>([])
  const [allCompanies, setAllCompanies] = useState<CompanyData[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('')
  const [commissionPercentage, setCommissionPercentage] = useState<string>('')
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null)
  const [editCommission, setEditCommission] = useState<string>('')
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean
    company: CompanyData | null
    loading: boolean
  }>({
    isOpen: false,
    company: null,
    loading: false
  })

  const loadData = async () => {
    try {
      setLoading(true)
      // Load companies associated with this provider
      const associatedData = await providersAPI.getCompanies(providerId) as any
      setAssociatedCompanies(Array.isArray(associatedData) ? associatedData : [])
      
      // Load all companies to show in dropdown
      const allData: any = await companiesAPI.list({ page_size: 1000 })
      const companiesList = Array.isArray(allData?.items) ? allData.items : Array.isArray(allData) ? allData : []
      setAllCompanies(companiesList)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
      toast.error('Erro ao carregar empresas')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [providerId])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const getStatusBadge = (status?: string) => {
    if (!status) return null
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Ativo</Badge>
      case 'inactive':
        return <Badge className="bg-red-100 text-red-700 border-red-200">Inativo</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200">{status}</Badge>
    }
  }

  // Get companies that are not associated with this provider or any provider
  const getAvailableCompanies = () => {
    const associatedIds = new Set(associatedCompanies.map(c => c.id))
    return allCompanies.filter(c => !associatedIds.has(c.id))
  }

  const handleAddCompany = async () => {
    if (!selectedCompanyId) {
      toast.error('Selecione uma empresa')
      return
    }

    if (!commissionPercentage || parseFloat(commissionPercentage) < 0) {
      toast.error('Informe uma tarifa válida (>= 0)')
      return
    }

    try {
      // Use specific endpoint for provider commission update
      await companiesAPI.updateProviderCommission(selectedCompanyId, {
        provider_id: providerId,
        provider_commission_percentage: parseFloat(commissionPercentage)
      })
      
      toast.success('Empresa associada com sucesso!')
      setShowAddForm(false)
      setSelectedCompanyId('')
      setCommissionPercentage('')
      loadData()
    } catch (error: any) {
      console.error('Erro ao associar empresa:', error)
      toast.error(`Erro ao associar empresa: ${error.message || 'Erro desconhecido'}`)
    }
  }

  const handleOpenDeleteModal = (company: CompanyData) => {
    setDeleteModal({
      isOpen: true,
      company,
      loading: false
    })
  }

  const handleCloseDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      company: null,
      loading: false
    })
  }

  const handleConfirmRemoveCompany = async () => {
    if (!deleteModal.company) return

    setDeleteModal(prev => ({ ...prev, loading: true }))

    try {
      // Update company to remove provider association
      await companiesAPI.update(deleteModal.company.id, {
        provider_id: null,
        provider_commission_percentage: 0
      })
      
      toast.success('Associação removida com sucesso!')
      handleCloseDeleteModal()
      loadData()
    } catch (error: any) {
      console.error('Erro ao remover associação:', error)
      toast.error(`Erro ao remover associação: ${error.message || 'Erro desconhecido'}`)
      setDeleteModal(prev => ({ ...prev, loading: false }))
    }
  }

  const handleEditCommission = async (companyId: string) => {
    if (!editCommission || parseFloat(editCommission) < 0) {
      toast.error('Informe uma tarifa válida (>= 0)')
      return
    }

    try {
      // Find the company to get current provider_id
      const company = associatedCompanies.find(c => c.id === companyId)
      if (!company) {
        toast.error('Empresa não encontrada')
        return
      }

      // Use specific endpoint for provider commission update
      await companiesAPI.updateProviderCommission(companyId, {
        provider_id: company.provider_id || providerId,
        provider_commission_percentage: parseFloat(editCommission)
      })
      
      toast.success('Tarifa atualizada com sucesso!')
      setEditingCompanyId(null)
      setEditCommission('')
      loadData()
    } catch (error: any) {
      console.error('Erro ao atualizar tarifa:', error)
      toast.error(`Erro ao atualizar tarifa: ${error.message || 'Erro desconhecido'}`)
    }
  }

  const startEdit = (company: CompanyData) => {
    setEditingCompanyId(company.id)
    setEditCommission(company.provider_commission_percentage?.toString() || '0')
  }

  const cancelEdit = () => {
    setEditingCompanyId(null)
    setEditCommission('')
  }

  if (loading) {
    return (
      <Card className="bg-white border border-gray-200 shadow-sm rounded-lg">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900">
                Empresas Associadas
              </CardTitle>
              <p className="text-gray-600 text-sm">Gerencie empresas vinculadas ao parceiro</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const availableCompanies = getAvailableCompanies()

  return (
    <Card className="bg-white border border-gray-200 shadow-sm rounded-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900">
                Empresas Associadas
              </CardTitle>
              <p className="text-gray-600 text-sm">Gerencie empresas vinculadas ao parceiro</p>
            </div>
          </div>
          {!showAddForm && (
            <Button
              onClick={() => setShowAddForm(true)}
              className="h-9 px-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Associar Empresa
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* Add Company Form */}
        {showAddForm && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="company-select" className="text-sm font-semibold text-gray-700 mb-2 block">
                  Selecionar Empresa
                </Label>
                <Select
                  value={selectedCompanyId}
                  onValueChange={setSelectedCompanyId}
                >
                  <SelectTrigger id="company-select">
                    <SelectValue placeholder="Selecione uma empresa" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCompanies.length === 0 ? (
                      <SelectItem value="none" disabled>Todas as empresas já estão associadas</SelectItem>
                    ) : (
                      availableCompanies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name} - {company.cnpj}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="commission" className="text-sm font-semibold text-gray-700 mb-2 block">
                  Tarifa (%)
                </Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <Input
                      id="commission"
                      type="text"
                      value={commissionPercentage}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9.]/g, '')
                        if (value === '' || (!isNaN(Number(value)) && Number(value) >= 0)) {
                          setCommissionPercentage(value)
                        }
                      }}
                      placeholder="2.5"
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button
                onClick={handleAddCompany}
                className="h-9 px-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Associar
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddForm(false)
                  setSelectedCompanyId('')
                  setCommissionPercentage('')
                }}
              >
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
            </div>
          </div>
        )}

        {/* Companies List */}
        {associatedCompanies.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Building2 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="font-medium text-gray-700 mb-1">Nenhuma empresa associada</p>
            <p className="text-sm">Este parceiro não possui empresas vinculadas</p>
          </div>
        ) : (
          <div className="space-y-3">
            {associatedCompanies.map((company) => (
              <div
                key={company.id}
                className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-gray-900">{company.name}</p>
                    {company.status && getStatusBadge(company.status)}
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>CNPJ: {company.cnpj}</div>
                    {editingCompanyId === company.id ? (
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <div className="relative flex-1 min-w-[150px] max-w-[200px]">
                          <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                          <Input
                            type="text"
                            value={editCommission}
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^0-9.]/g, '')
                              if (value === '' || (!isNaN(Number(value)) && Number(value) >= 0)) {
                                setEditCommission(value)
                              }
                            }}
                            placeholder="Tarifa (%)"
                            className="pl-10"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditCommission(company.id)}
                            className="px-3 py-1.5 text-sm font-semibold text-white rounded-md shadow-md transition-all duration-200 whitespace-nowrap bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                          >
                            Salvar
                          </button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={cancelEdit}
                            className="whitespace-nowrap border-gray-300"
                          >
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div>Tarifa: {company.provider_commission_percentage || 0}%</div>
                      </div>
                    )}
                    {company.provider_associated_at && (
                      <div>Associada em: {formatDate(company.provider_associated_at)}</div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {editingCompanyId !== company.id && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(company)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleOpenDeleteModal(company)}
                        className="bg-red-600 hover:bg-red-700 text-white border-red-600"
                      >
                        <Trash2 className="w-4 h-4 text-white" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmRemoveCompany}
        title="Remover Associação"
        description={
          deleteModal.company
            ? `Tem certeza que deseja remover a associação da empresa "${deleteModal.company.name}" deste parceiro? A tarifa será resetada e a empresa deixará de estar vinculada.`
            : ''
        }
        confirmText="Remover Associação"
        cancelText="Cancelar"
        variant="danger"
        loading={deleteModal.loading}
      />
    </Card>
  )
}

