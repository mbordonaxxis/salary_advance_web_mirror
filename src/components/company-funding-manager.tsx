'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import ConfirmationModal from '@/components/ui/confirmation-modal'
import { companiesAPI, fundingsAPI } from '@/lib/api'
import { toast } from 'react-hot-toast'
import { DollarSign, Star, Trash2, Plus } from 'lucide-react'

interface FundingAssignment {
  id: string
  company_id: string
  funding_id: string
  is_primary: boolean
  assigned_at: string
  status: string
  funding?: {
    id: string
    name: string
    code: string
    advance_fee: number
  }
}

interface Funding {
  id: string
  name: string
  code: string
  advance_fee: number
  status: string
}

interface CompanyFundingManagerProps {
  companyId: string
}

export default function CompanyFundingManager({ companyId }: CompanyFundingManagerProps) {
  const [assignments, setAssignments] = useState<FundingAssignment[]>([])
  const [availableFundings, setAvailableFundings] = useState<Funding[]>([])
  const [loading, setLoading] = useState(true)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [selectedFundingId, setSelectedFundingId] = useState('')
  const [isPrimary, setIsPrimary] = useState(false)
  const [assignLoading, setAssignLoading] = useState(false)
  
  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean
    assignment: FundingAssignment | null
    loading: boolean
  }>({
    isOpen: false,
    assignment: null,
    loading: false
  })

  const loadData = async () => {
    try {
      setLoading(true)
      const [assignmentsData, fundingsData] = await Promise.all([
        companiesAPI.getFundingAssignments(companyId),
        fundingsAPI.list()
      ])
      
      setAssignments(Array.isArray(assignmentsData) ? assignmentsData : [])
      setAvailableFundings(Array.isArray((fundingsData as any)?.items) ? (fundingsData as any).items : [])
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
      toast.error('Erro ao carregar dados dos fundings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [companyId])

  const handleAssignFunding = async () => {
    if (!selectedFundingId) {
      toast.error('Selecione um funding')
      return
    }

    try {
      setAssignLoading(true)
      await companiesAPI.assignFunding(companyId, {
        funding_id: selectedFundingId,
        is_primary: isPrimary
      })
      
      toast.success('Funding associado com sucesso!')
      setShowAssignModal(false)
      setSelectedFundingId('')
      setIsPrimary(false)
      loadData()
    } catch (error) {
      console.error('Erro ao associar funding:', error)
      toast.error('Erro ao associar funding')
    } finally {
      setAssignLoading(false)
    }
  }

  const handleRemoveAssignment = (assignment: FundingAssignment) => {
    setDeleteModal({
      isOpen: true,
      assignment,
      loading: false
    })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.assignment) return

    try {
      setDeleteModal(prev => ({ ...prev, loading: true }))
      await companiesAPI.removeFundingAssignment(companyId, deleteModal.assignment.id)
      
      toast.success('Associação removida com sucesso!')
      loadData()
    } catch (error) {
      console.error('Erro ao remover associação:', error)
      toast.error('Erro ao remover associação')
    } finally {
      setDeleteModal({ isOpen: false, assignment: null, loading: false })
    }
  }

  const handleCloseDeleteModal = () => {
    if (!deleteModal.loading) {
      setDeleteModal({ isOpen: false, assignment: null, loading: false })
    }
  }

  const handleSetPrimary = async (assignment: FundingAssignment) => {
    try {
      await companiesAPI.setPrimaryFunding(companyId, assignment.funding_id)
      toast.success('Funding definido como principal!')
      loadData()
    } catch (error) {
      console.error('Erro ao definir funding como principal:', error)
      toast.error('Erro ao definir funding como principal')
    }
  }

  const getAvailableFundingsForSelect = () => {
    const assignedFundingIds = assignments.map(a => a.funding_id)
    return availableFundings.filter(f => !assignedFundingIds.includes(f.id))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  if (loading) {
    return (
      <Card className="bg-white border border-gray-200 shadow-sm rounded-lg">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900">
                Fundings Associados
              </CardTitle>
              <p className="text-gray-600 text-sm">Gerenciar fundings da empresa</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card className="bg-white border border-gray-200 shadow-sm rounded-lg">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Fundings Associados
                </CardTitle>
                <p className="text-gray-600 text-sm">Gerenciar fundings da empresa</p>
              </div>
            </div>
            <Button
              onClick={() => setShowAssignModal(true)}
              className="h-9 px-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Associar Funding
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {assignments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <DollarSign className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="font-medium text-gray-700 mb-1">Nenhum funding associado</p>
              <p className="text-sm">Clique em "Associar Funding" para adicionar um funding</p>
            </div>
          ) : (
            <div className="space-y-3">
              {assignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex items-center gap-3">
                    {assignment.is_primary && (
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    )}
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-gray-900">
                          {assignment.funding?.name || 'Funding não encontrado'}
                        </p>
                        {assignment.is_primary && (
                          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 text-xs">
                            Principal
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div>Código: {assignment.funding?.code || 'N/A'}</div>
                        <div>Tarifa: {assignment.funding?.advance_fee || 0}%</div>
                        <div>Associado em: {formatDate(assignment.assigned_at)}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {assignment.is_primary ? (
                      <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                        Principal
                      </Badge>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSetPrimary(assignment)}
                        className="text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 h-8 px-3"
                      >
                        <Star className="w-4 h-4 mr-1" />
                        Principal
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveAssignment(assignment)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 px-3"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de Associação */}
      <Dialog open={showAssignModal} onOpenChange={setShowAssignModal}>
        <DialogContent className="max-w-lg !bg-white border border-gray-200 shadow-lg rounded-lg">
          <DialogHeader className="pb-4">
            <DialogTitle className="text-lg font-semibold text-gray-900">
              Associar Funding
            </DialogTitle>
            <DialogDescription className="text-gray-600">
              Selecione um funding para associar à empresa
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="funding" className="text-sm font-medium text-gray-700">
                Funding
              </Label>
              <Select value={selectedFundingId} onValueChange={setSelectedFundingId}>
                <SelectTrigger className="h-10 border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-full">
                  <SelectValue placeholder="Selecione um funding" />
                </SelectTrigger>
                <SelectContent>
                  {getAvailableFundingsForSelect().map((funding) => (
                    <SelectItem key={funding.id} value={funding.id}>
                      {funding.name} ({funding.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center space-x-3">
              <Checkbox
                id="primary"
                checked={isPrimary}
                onCheckedChange={(checked) => setIsPrimary(checked as boolean)}
              />
              <Label htmlFor="primary" className="text-sm text-gray-700">
                Definir como funding principal
              </Label>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setShowAssignModal(false)}
              disabled={assignLoading}
              className="h-9 px-4"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleAssignFunding}
              disabled={!selectedFundingId || assignLoading}
              className="h-9 px-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
            >
              {assignLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Associar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmação de Exclusão */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Remover Associação"
        description={
          deleteModal.assignment 
            ? `Tem certeza que deseja remover a associação com o funding "${deleteModal.assignment.funding?.name || 'Funding não encontrado'}"? Esta ação não pode ser desfeita.`
            : ''
        }
        confirmText="Remover Associação"
        cancelText="Cancelar"
        variant="danger"
        loading={deleteModal.loading}
      />
    </>
  )
} 