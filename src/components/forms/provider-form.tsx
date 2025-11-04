'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Handshake, 
  Save, 
  X, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Percent,
  AlertCircle,
  Hash,
  Code,
  Building2,
  CreditCard
} from 'lucide-react'
import { Provider } from '@/types'
import { providersAPI } from '@/lib/client'

interface ProviderFormProps {
  provider?: Provider | null
  onSave: (provider: Provider) => void
  onCancel: () => void
  loading?: boolean
}

interface FormData {
  name: string
  code: string
  document: string // CNPJ
  email: string
  phone: string
  address: string
  city: string
  state: string
  zip_code: string
  bank_code: string
  bank_name: string
  agency: string
  account: string
  account_type: string
  bns_provider_id?: number
  status: 'active' | 'inactive'
  responsible_name: string
  responsible_role: string
  responsible_email: string
  responsible_phone: string
}

const BRAZILIAN_STATES = [
  { value: 'AC', label: 'Acre' },
  { value: 'AL', label: 'Alagoas' },
  { value: 'AP', label: 'Amapá' },
  { value: 'AM', label: 'Amazonas' },
  { value: 'BA', label: 'Bahia' },
  { value: 'CE', label: 'Ceará' },
  { value: 'DF', label: 'Distrito Federal' },
  { value: 'ES', label: 'Espírito Santo' },
  { value: 'GO', label: 'Goiás' },
  { value: 'MA', label: 'Maranhão' },
  { value: 'MT', label: 'Mato Grosso' },
  { value: 'MS', label: 'Mato Grosso do Sul' },
  { value: 'MG', label: 'Minas Gerais' },
  { value: 'PA', label: 'Pará' },
  { value: 'PB', label: 'Paraíba' },
  { value: 'PR', label: 'Paraná' },
  { value: 'PE', label: 'Pernambuco' },
  { value: 'PI', label: 'Piauí' },
  { value: 'RJ', label: 'Rio de Janeiro' },
  { value: 'RN', label: 'Rio Grande do Norte' },
  { value: 'RS', label: 'Rio Grande do Sul' },
  { value: 'RO', label: 'Rondônia' },
  { value: 'RR', label: 'Roraima' },
  { value: 'SC', label: 'Santa Catarina' },
  { value: 'SP', label: 'São Paulo' },
  { value: 'SE', label: 'Sergipe' },
  { value: 'TO', label: 'Tocantins' }
]

export default function ProviderForm({ provider, onSave, onCancel, loading }: ProviderFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    code: '',
    document: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    bank_code: '',
    bank_name: '',
    agency: '',
    account: '',
    account_type: '',
    bns_provider_id: undefined,
    status: 'active',
    responsible_name: '',
    responsible_role: '',
    responsible_email: '',
    responsible_phone: ''
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Load provider data if editing
  useEffect(() => {
    if (provider) {
      console.log('Loading provider data:', provider)
      setFormData({
        name: provider.name || '',
        code: provider.code || '',
        document: provider.document || '',
        email: provider.email || '',
        phone: provider.phone || '',
        address: provider.address || '',
        city: provider.city || '',
        state: provider.state || '',
        zip_code: provider.zip_code || '',
        bank_code: provider.bank_code || '',
        bank_name: provider.bank_name || '',
        agency: provider.agency || '',
        account: provider.account || '',
        account_type: provider.account_type || '',
        bns_provider_id: provider.bns_provider_id !== undefined && provider.bns_provider_id !== null ? Number(provider.bns_provider_id) : undefined,
        status: provider.status || 'active',
        responsible_name: provider.responsible_name || '',
        responsible_role: provider.responsible_role || '',
        responsible_email: provider.responsible_email || '',
        responsible_phone: provider.responsible_phone || ''
      })
      setErrors({})
    }
  }, [provider])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Required fields
    if (!formData.name.trim()) newErrors.name = 'Nome do provider é obrigatório'
    if (!formData.code.trim()) newErrors.code = 'Código é obrigatório'
    if (!formData.document.trim()) newErrors.document = 'CNPJ é obrigatório'
    if (!formData.email.trim()) newErrors.email = 'Email é obrigatório'

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Email inválido'
    }
    if (formData.responsible_email && !emailRegex.test(formData.responsible_email)) {
      newErrors.responsible_email = 'Email do responsável inválido'
    }

    // CNPJ basic validation (simplified)
    if (formData.document && formData.document.replace(/\D/g, '').length !== 14) {
      newErrors.document = 'CNPJ deve ter 14 dígitos'
    }

    // Code validation (uppercase letters and numbers only)
    if (formData.code && !/^[A-Z0-9]+$/.test(formData.code)) {
      newErrors.code = 'Código deve conter apenas letras maiúsculas e números'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSubmitting(true)
    
    try {
      const cleanData = {
        name: formData.name,
        code: formData.code,
        document: formData.document.replace(/\D/g, ''),
        email: formData.email,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        city: formData.city || undefined,
        state: formData.state || undefined,
        zip_code: formData.zip_code || undefined,
        bank_code: formData.bank_code || undefined,
        bank_name: formData.bank_name || undefined,
        agency: formData.agency || undefined,
        account: formData.account || undefined,
        account_type: formData.account_type || undefined,
        bns_provider_id: formData.bns_provider_id !== undefined && formData.bns_provider_id !== null ? String(formData.bns_provider_id) : undefined,
        status: formData.status,
        responsible_name: formData.responsible_name || undefined,
        responsible_role: formData.responsible_role || undefined,
        responsible_email: formData.responsible_email || undefined,
        responsible_phone: formData.responsible_phone || undefined
      }
      
      let savedProvider: Provider

      if (provider) {
        savedProvider = await providersAPI.update(provider.id, cleanData)
      } else {
        savedProvider = await providersAPI.create(cleanData)
      }

      onSave(savedProvider)
    } catch (error: any) {
      setErrors({ general: error.message || 'Erro ao salvar provider' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: keyof FormData, value: string | number) => {
    const processedValue = (field === 'bns_provider_id' && value === '') ? undefined : value
    setFormData(prev => ({ ...prev, [field]: processedValue }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const formatCNPJ = (value: string) => {
    const str = (value ?? '').toString()
    const numbers = str.replace(/\D/g, '')
    return numbers.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
  }

  const formatPhone = (value: string) => {
    const str = (value ?? '').toString()
    const numbers = str.replace(/\D/g, '')
    if (numbers.length <= 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3')
    }
    return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
  }

  const formatZipCode = (value: string) => {
    const str = (value ?? '').toString()
    const numbers = str.replace(/\D/g, '')
    return numbers.replace(/(\d{5})(\d{3})/, '$1-$2')
  }

  const handleCodeChange = (value: string) => {
    const cleanCode = (value ?? '').toString().toUpperCase().replace(/[^A-Z0-9]/g, '')
    handleInputChange('code', cleanCode)
  }

  return (
    <div className="max-w-5xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* General Error */}
        {errors.general && (
          <div className="bg-red-50/80 backdrop-blur-sm border border-red-200/60 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-700 text-sm font-medium">{errors.general}</p>
          </div>
        )}

        {/* Provider Information Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-orange-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/25">
              <Handshake className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Informações do Parceiro</h3>
              <p className="text-gray-600 text-sm">Dados principais da organização</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="name" className="text-sm font-semibold text-gray-700 mb-2 block">
                Nome *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Digite o nome do provider"
                className={`h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500 ${errors.name ? 'border-red-300 focus:border-red-400' : ''}`}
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
                <Code className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => handleCodeChange(e.target.value)}
                  placeholder="PROV001"
                  maxLength={10}
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500 ${errors.code ? 'border-red-300 focus:border-red-400' : ''}`}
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
              <Label htmlFor="document" className="text-sm font-semibold text-gray-700 mb-2 block">
                CNPJ *
              </Label>
              <Input
                id="document"
                value={formatCNPJ(formData.document)}
                onChange={(e) => handleInputChange('document', e.target.value.replace(/\D/g, ''))}
                placeholder="00.000.000/0000-00"
                maxLength={18}
                className={`h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500 ${errors.document ? 'border-red-300 focus:border-red-400' : ''}`}
              />
              {errors.document && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.document}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="email" className="text-sm font-semibold text-gray-700 mb-2 block">
                Email *
              </Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="contato@provider.com"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500 ${errors.email ? 'border-red-300 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.email && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="phone" className="text-sm font-semibold text-gray-700 mb-2 block">
                Telefone
              </Label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  id="phone"
                  value={formatPhone(formData.phone)}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '')
                    if (value.length <= 11) {
                      handleInputChange('phone', value)
                    }
                  }}
                  placeholder="(11) 99999-9999"
                  maxLength={15}
                  className="h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="status" className="text-sm font-semibold text-gray-700 mb-2 block">
                Status
              </Label>
              <Select value={formData.status} onValueChange={(value: 'active' | 'inactive') => handleInputChange('status', value)}>
                <SelectTrigger className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300">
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

        {/* Address Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-orange-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Endereço</h3>
              <p className="text-gray-600 text-sm">Localização do provider</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Label htmlFor="address" className="text-sm font-semibold text-gray-700 mb-2 block">
                Endereço
              </Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="Rua, Avenida, número"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="zip_code" className="text-sm font-semibold text-gray-700 mb-2 block">
                CEP
              </Label>
              <Input
                id="zip_code"
                value={formatZipCode(formData.zip_code)}
                onChange={(e) => handleInputChange('zip_code', e.target.value.replace(/\D/g, ''))}
                placeholder="00000-000"
                maxLength={9}
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="city" className="text-sm font-semibold text-gray-700 mb-2 block">
                Cidade
              </Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                placeholder="Nome da cidade"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="state" className="text-sm font-semibold text-gray-700 mb-2 block">
                Estado
              </Label>
              <Select 
                key={formData.state} 
                value={formData.state} 
                onValueChange={(value) => handleInputChange('state', value)}
              >
                <SelectTrigger className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300">
                  <SelectValue placeholder="Selecione o estado" />
                </SelectTrigger>
                <SelectContent>
                  {BRAZILIAN_STATES.map((state) => (
                    <SelectItem key={state.value} value={state.value}>
                      {state.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Bank Information Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-orange-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Dados Bancários</h3>
              <p className="text-gray-600 text-sm">Informações bancárias para recebimento</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="bank_code" className="text-sm font-semibold text-gray-700 mb-2 block">
                Código do Banco
              </Label>
              <Input
                id="bank_code"
                value={formData.bank_code}
                onChange={(e) => handleInputChange('bank_code', e.target.value)}
                placeholder="001"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="bank_name" className="text-sm font-semibold text-gray-700 mb-2 block">
                Nome do Banco
              </Label>
              <Input
                id="bank_name"
                value={formData.bank_name}
                onChange={(e) => handleInputChange('bank_name', e.target.value)}
                placeholder="Banco do Brasil"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="agency" className="text-sm font-semibold text-gray-700 mb-2 block">
                Agência
              </Label>
              <Input
                id="agency"
                value={formData.agency}
                onChange={(e) => handleInputChange('agency', e.target.value)}
                placeholder="1234"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="account" className="text-sm font-semibold text-gray-700 mb-2 block">
                Conta
              </Label>
              <Input
                id="account"
                value={formData.account}
                onChange={(e) => handleInputChange('account', e.target.value)}
                placeholder="12345-6"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="account_type" className="text-sm font-semibold text-gray-700 mb-2 block">
                Tipo de Conta
              </Label>
              <Select value={formData.account_type} onValueChange={(value) => handleInputChange('account_type', value)}>
                <SelectTrigger className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300">
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="checking">Corrente</SelectItem>
                  <SelectItem value="savings">Poupança</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="bns_provider_id" className="text-sm font-semibold text-gray-700 mb-2 block">
                Número Conta BNS
              </Label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  id="bns_provider_id"
                  type="text"
                  value={formData.bns_provider_id || ''}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '')
                    if (value === '' || !isNaN(Number(value))) {
                      handleInputChange('bns_provider_id', value === '' ? '' : Number(value))
                    }
                  }}
                  placeholder="1001"
                  className="h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Responsible Person Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-orange-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Responsável</h3>
              <p className="text-gray-600 text-sm">Pessoa de contato principal</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="responsible_name" className="text-sm font-semibold text-gray-700 mb-2 block">
                Nome do Responsável
              </Label>
              <Input
                id="responsible_name"
                value={formData.responsible_name}
                onChange={(e) => handleInputChange('responsible_name', e.target.value)}
                placeholder="Nome completo"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="responsible_role" className="text-sm font-semibold text-gray-700 mb-2 block">
                Cargo
              </Label>
              <Input
                id="responsible_role"
                value={formData.responsible_role}
                onChange={(e) => handleInputChange('responsible_role', e.target.value)}
                placeholder="Ex: Diretor Financeiro"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="responsible_email" className="text-sm font-semibold text-gray-700 mb-2 block">
                Email do Responsável
              </Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  id="responsible_email"
                  type="email"
                  value={formData.responsible_email}
                  onChange={(e) => handleInputChange('responsible_email', e.target.value)}
                  placeholder="responsavel@provider.com"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500 ${errors.responsible_email ? 'border-red-300 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.responsible_email && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.responsible_email}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="responsible_phone" className="text-sm font-semibold text-gray-700 mb-2 block">
                Telefone do Responsável
              </Label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  id="responsible_phone"
                  value={formatPhone(formData.responsible_phone)}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '')
                    if (value.length <= 11) {
                      handleInputChange('responsible_phone', value)
                    }
                  }}
                  placeholder="(11) 99999-9999"
                  maxLength={15}
                  className="h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200 placeholder:text-gray-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-6 shadow-lg shadow-orange-500/5">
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
              className="min-w-[140px] h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/25 transition-all duration-200"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {provider ? 'Atualizar Provider' : 'Salvar Provider'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

