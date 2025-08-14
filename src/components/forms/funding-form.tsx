'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Wallet, 
  Save, 
  X, 
  Mail, 
  Phone, 
  Code,
  Percent,
  AlertCircle,
  Hash
} from 'lucide-react'
import { Funding } from '@/types'
import { fundingsAPI } from '@/lib/client'

interface FundingFormProps {
  funding?: Funding | null
  onSave: (funding: Funding) => void
  onCancel: () => void
  loading?: boolean
}

interface FormData {
  name: string
  code: string
  advance_fee: number
  status: 'active' | 'inactive'
  contact_email: string
  contact_phone: string
  bns_funding_id?: number
}

export default function FundingForm({ funding, onSave, onCancel, loading }: FundingFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    code: '',
    advance_fee: 3.0,
    status: 'active',
    contact_email: '',
    contact_phone: '',
    bns_funding_id: undefined
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Load funding data if editing
  useEffect(() => {
    if (funding) {
      setFormData({
        name: funding.name || '',
        code: (funding.code || '').toString().toUpperCase(),
        advance_fee: typeof funding.advance_fee === 'number' ? funding.advance_fee : 3.0,
        status: (funding.status as any) || 'active',
        contact_email: funding.contact_email || '',
        contact_phone: funding.contact_phone || '',
        bns_funding_id: typeof funding.bns_funding_id === 'number' ? funding.bns_funding_id : undefined,
      })
    }
  }, [funding])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Required fields
    if (!formData.name.trim()) newErrors.name = 'Nome do funding é obrigatório'
    if (!formData.code.trim()) newErrors.code = 'Código é obrigatório'
    if (!formData.contact_email.trim()) newErrors.contact_email = 'Email de contato é obrigatório'
    if (!formData.contact_phone.trim()) newErrors.contact_phone = 'Telefone de contato é obrigatório'

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (formData.contact_email && !emailRegex.test(formData.contact_email)) {
      newErrors.contact_email = 'Email inválido'
    }

    // Code validation (uppercase letters and numbers only)
    if (formData.code && !/^[A-Z0-9]+$/.test(formData.code)) {
      newErrors.code = 'Código deve conter apenas letras maiúsculas e números'
    }

    // Fee validation
    if (formData.advance_fee < 0.1 || formData.advance_fee > 15) {
      newErrors.advance_fee = 'Taxa deve estar entre 0.1% e 15%'
    }

    // BNS Funding ID validation
    if (formData.bns_funding_id && (formData.bns_funding_id < 1000 || formData.bns_funding_id > 9999)) {
      newErrors.bns_funding_id = 'ID BNS deve estar entre 1000 e 9999'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSubmitting(true)
    
    try {
      let savedFunding: Funding

      if (funding) {
        // Edit existing funding
        savedFunding = await fundingsAPI.update(funding.id, formData as any)
      } else {
        // Create new funding
        savedFunding = await fundingsAPI.create(formData as any)
      }

      onSave(savedFunding)
    } catch (error: any) {
      setErrors({ general: error.message || 'Erro ao salvar funding' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: keyof FormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const formatPhone = (value: string) => {
    const str = (value ?? '').toString()
    const numbers = str.replace(/\D/g, '')
    if (numbers.length <= 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3')
    }
    return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
  }

  const handleCodeChange = (value: string) => {
    const cleanCode = (value ?? '').toString().toUpperCase().replace(/[^A-Z0-9]/g, '')
    handleInputChange('code', cleanCode)
  }

  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* General Error */}
        {errors.general && (
          <div className="bg-red-50/80 backdrop-blur-sm border border-red-200/60 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-700 text-sm font-medium">{errors.general}</p>
          </div>
        )}

        {/* Basic Information Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-blue-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Informações Básicas</h3>
              <p className="text-gray-600 text-sm">Dados principais do funding</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="lg:col-span-2">
              <Label htmlFor="name" className="text-sm font-semibold text-gray-700 mb-2 block">
                Nome do Funding *
              </Label>
              <Input
                id="name"
                value={formData.name ?? ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Digite o nome do funding"
                className={`h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 ${errors.name ? 'border-red-300 focus:border-red-400' : ''}`}
              />
              {errors.name && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="code" className="text-sm font-semibold text-gray-700 mb-2 block">
                Código *
              </Label>
              <div className="relative">
                <Code className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="code"
                  value={formData.code ?? ''}
                  onChange={(e) => handleCodeChange(e.target.value)}
                  placeholder="FUNDING001"
                  maxLength={10}
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 ${errors.code ? 'border-red-300 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.code && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.code}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="status" className="text-sm font-semibold text-gray-700 mb-2 block">
                Status
              </Label>
              <Select value={formData.status} onValueChange={(value: 'active' | 'inactive') => handleInputChange('status', value)}>
                <SelectTrigger className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="inactive">Inativo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Financial Configuration Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-blue-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25">
              <Percent className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Configuração Financeira</h3>
              <p className="text-gray-600 text-sm">Taxa de adiantamento e identificação</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="advance_fee" className="text-sm font-semibold text-gray-700 mb-2 block">
                Taxa de Adiantamento (%)
              </Label>
              <div className="relative">
                <Percent className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="advance_fee"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="15"
                  value={formData.advance_fee}
                  onChange={(e) => handleInputChange('advance_fee', Number(e.target.value))}
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 ${errors.advance_fee ? 'border-red-300 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.advance_fee && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.advance_fee}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="bns_funding_id" className="text-sm font-semibold text-gray-700 mb-2 block">
                ID BNS (Opcional)
              </Label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="bns_funding_id"
                  type="number"
                  min="1000"
                  max="9999"
                  value={formData.bns_funding_id || ''}
                  onChange={(e) => {
                    const value = e.target.value
                    handleInputChange('bns_funding_id', value ? Number(value) : '')
                  }}
                  placeholder="1001"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 ${errors.bns_funding_id ? 'border-red-300 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.bns_funding_id && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.bns_funding_id}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Contact Information Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-blue-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/25">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Informações de Contato</h3>
              <p className="text-gray-600 text-sm">Dados para comunicação</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="contact_email" className="text-sm font-semibold text-gray-700 mb-2 block">
                Email de Contato *
              </Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="contact_email"
                  type="email"
                  value={formData.contact_email ?? ''}
                  onChange={(e) => handleInputChange('contact_email', e.target.value)}
                  placeholder="contato@funding.com"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 ${errors.contact_email ? 'border-red-300 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.contact_email && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.contact_email}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="contact_phone" className="text-sm font-semibold text-gray-700 mb-2 block">
                Telefone de Contato *
              </Label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="contact_phone"
                  value={formatPhone(formData.contact_phone)}
                  onChange={(e) => handleInputChange('contact_phone', e.target.value.replace(/\D/g, ''))}
                  placeholder="(11) 99999-9999"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 ${errors.contact_phone ? 'border-red-300 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.contact_phone && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.contact_phone}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-6 shadow-lg shadow-blue-500/5">
          <div className="flex items-center justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
              className="min-w-[140px] h-12 bg-white/60 border-white/40 hover:bg-white/80 hover:border-gray-300 transition-all duration-200"
            >
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="min-w-[140px] h-12 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-lg shadow-purple-500/25 transition-all duration-200"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {funding ? 'Atualizar Funding' : 'Salvar Funding'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
} 