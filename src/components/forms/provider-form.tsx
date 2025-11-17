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
  CreditCard,
  FileText
} from 'lucide-react'
import { Provider } from '@/types'
import { providersAPI } from '@/lib/client'
import { toast } from 'react-hot-toast'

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
  bns_provider_id?: string
  status: 'active' | 'inactive'
  responsible_name: string
  responsible_role: string
  responsible_email: string
  responsible_phone: string
  create_bns_account?: boolean
  foundation_date?: string
  legal_nature?: string
  business_activity?: string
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
    responsible_phone: '',
    create_bns_account: false,
    foundation_date: undefined,
    legal_nature: undefined,
    business_activity: undefined
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCreatingBnsAccount, setIsCreatingBnsAccount] = useState(false)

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
        bns_provider_id: provider.bns_provider_id || undefined,
        status: provider.status || 'active',
        responsible_name: provider.responsible_name || '',
        responsible_role: provider.responsible_role || '',
        responsible_email: provider.responsible_email || '',
        responsible_phone: provider.responsible_phone || '',
        foundation_date: provider.foundation_date || undefined,
        legal_nature: provider.legal_nature || undefined,
        business_activity: provider.business_activity || undefined
      })
      setErrors({})
    }
  }, [provider])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Required fields
    if (!formData.name.trim()) newErrors.name = 'Nome do parceiro é obrigatório'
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
        bns_provider_id: formData.bns_provider_id !== undefined && formData.bns_provider_id !== null ? formData.bns_provider_id : undefined,
        status: formData.status,
        responsible_name: formData.responsible_name || undefined,
        responsible_role: formData.responsible_role || undefined,
        responsible_email: formData.responsible_email || undefined,
        responsible_phone: formData.responsible_phone || undefined,
        create_bns_account: !provider ? formData.create_bns_account : undefined,
        foundation_date: formData.foundation_date || undefined,
        legal_nature: formData.legal_nature || undefined,
        business_activity: formData.business_activity || undefined
      }
      
      let savedProvider: Provider

      if (provider) {
        savedProvider = await providersAPI.update(provider.id, cleanData)
      } else {
        savedProvider = await providersAPI.create(cleanData)
      }

      onSave(savedProvider)
    } catch (error: any) {
      setErrors({ general: error.message || 'Erro ao salvar parceiro' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: keyof FormData, value: string | number | boolean) => {
    const processedValue = (field === 'bns_provider_id' && value === '') ? undefined : value
    setFormData(prev => ({ ...prev, [field]: processedValue }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleCreateBnsAccount = async () => {
    if (!provider?.id) {
      toast.error('Provider não encontrado')
      return
    }

    setIsCreatingBnsAccount(true)
    try {
      await providersAPI.createBnsAccount(provider.id)
      toast.success('Solicitação de criação de conta BNS enviada com sucesso!')
      // Recarregar o provider para atualizar o BNS ID
      const updatedProvider = await providersAPI.get(provider.id)
      if (updatedProvider) {
        onSave(updatedProvider)
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao criar conta BNS')
    } finally {
      setIsCreatingBnsAccount(false)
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
                placeholder="Digite o nome do parceiro"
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
                  placeholder="contato@parceiro.com"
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
              <p className="text-gray-600 text-sm">Localização do parceiro</p>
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

        {/* Legal Entity Data Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-orange-500/5">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-orange-600" />
            Dados Jurídicos
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <Label htmlFor="foundation_date" className="text-sm font-semibold text-gray-700 mb-2 block">
                Data de Fundação
              </Label>
              <Input
                id="foundation_date"
                type="date"
                value={formData.foundation_date || ''}
                onChange={(e) => handleInputChange('foundation_date', e.target.value)}
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300 transition-all duration-200"
              />
            </div>

            <div>
              <Label htmlFor="legal_nature" className="text-sm font-semibold text-gray-700 mb-2 block">
                Natureza Jurídica
              </Label>
              <Select 
                value={formData.legal_nature || ''} 
                onValueChange={(value) => handleInputChange('legal_nature', value)}
              >
                <SelectTrigger className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300">
                  <SelectValue placeholder="Selecione a natureza jurídica" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EIRELI">EIRELI</SelectItem>
                  <SelectItem value="LTDA">LTDA</SelectItem>
                  <SelectItem value="SA">SA</SelectItem>
                  <SelectItem value="ME">ME</SelectItem>
                  <SelectItem value="EPP">EPP</SelectItem>
                  <SelectItem value="COOPERATIVA">COOPERATIVA</SelectItem>
                  <SelectItem value="ASSOCIACAO">ASSOCIAÇÃO</SelectItem>
                  <SelectItem value="FUNDACAO">FUNDAÇÃO</SelectItem>
                  <SelectItem value="OUTRO">OUTRO</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="business_activity" className="text-sm font-semibold text-gray-700 mb-2 block">
                Ramo de Atividade
              </Label>
              <Select 
                value={formData.business_activity || ''} 
                onValueChange={(value) => handleInputChange('business_activity', value)}
              >
                <SelectTrigger className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-orange-300">
                  <SelectValue placeholder="Selecione o ramo de atividade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="COMERCIO">COMÉRCIO</SelectItem>
                  <SelectItem value="INDUSTRIA">INDÚSTRIA</SelectItem>
                  <SelectItem value="SERVICOS">SERVIÇOS</SelectItem>
                  <SelectItem value="TECNOLOGIA">TECNOLOGIA</SelectItem>
                  <SelectItem value="SAUDE">SAÚDE</SelectItem>
                  <SelectItem value="EDUCACAO">EDUCAÇÃO</SelectItem>
                  <SelectItem value="FINANCEIRO">FINANCEIRO</SelectItem>
                  <SelectItem value="CONSTRUCAO">CONSTRUÇÃO</SelectItem>
                  <SelectItem value="TRANSPORTE">TRANSPORTE</SelectItem>
                  <SelectItem value="AGRICULTURA">AGRICULTURA</SelectItem>
                  <SelectItem value="OUTRO">OUTRO</SelectItem>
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
                    handleInputChange('bns_provider_id', value)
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
                  placeholder="responsavel@parceiro.com"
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

        {/* BNS Account Section - Only show when editing and BNS account not created */}
        {provider && !provider.bns_provider_id && (
          <div className="bg-yellow-50/80 backdrop-blur-sm border border-yellow-200/60 rounded-2xl p-6 shadow-lg shadow-yellow-500/5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Conta BNS</h3>
                <p className="text-sm text-gray-600">Este parceiro ainda não possui conta BNS criada.</p>
              </div>
              <Button
                type="button"
                onClick={handleCreateBnsAccount}
                disabled={isCreatingBnsAccount}
                className="min-w-[180px] h-12 bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white shadow-lg shadow-yellow-500/25 transition-all duration-200"
              >
                {isCreatingBnsAccount ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Criando...
                  </>
                ) : (
                  <>
                    <Hash className="w-4 h-4 mr-2" />
                    Criar Conta BNS
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Create BNS Account Checkbox - Only show when creating */}
        {!provider && (
          <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-6 shadow-lg shadow-orange-500/5">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="create_bns_account"
                checked={formData.create_bns_account || false}
                onChange={(e) => handleInputChange('create_bns_account', e.target.checked)}
                className="w-5 h-5 text-orange-600 border-gray-300 rounded focus:ring-orange-500 focus:ring-2"
              />
              <Label htmlFor="create_bns_account" className="text-sm font-medium text-gray-700 cursor-pointer">
                Criar conta no BNS
              </Label>
            </div>
            <p className="text-xs text-gray-500 mt-2 ml-8">
              Se marcado, uma solicitação será enviada para criar a conta BNS automaticamente após o cadastro.
            </p>
          </div>
        )}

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
              {provider ? 'Atualizar Parceiro' : 'Salvar Parceiro'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

