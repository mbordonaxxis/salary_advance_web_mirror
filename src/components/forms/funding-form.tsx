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
  Hash,
  User,
  Briefcase,
  Building,
  MapPin,
  Calendar,
  FileText
} from 'lucide-react'
import { Funding } from '@/types'
import { fundingsAPI } from '@/lib/client'
import { toast } from 'react-hot-toast'

interface FundingFormProps {
  funding?: Funding | null
  onSave: (funding: Funding) => void
  onCancel: () => void
  loading?: boolean
}

interface AssociatedCompany {
  id: string
  name: string
  cnpj: string
  is_primary: boolean
  assigned_at: string
}

interface FormData {
  name: string // Razão Social
  trade_name: string // Nome fantasia
  code: string // Código
  cnpj: string // CNPJ
  email: string // Email da empresa
  phone: string // Telefone da empresa
  address: string // Endereço
  zip_code: string // CEP
  city: string // Cidade
  state: string // Estado
  advance_fee: number
  status: 'active' | 'inactive'
  responsible_name: string
  responsible_role: string
  responsible_email: string
  responsible_phone: string
  bns_funding_id?: string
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

export default function FundingForm({ funding, onSave, onCancel, loading }: FundingFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    trade_name: '',
    code: '',
    cnpj: '',
    email: '',
    phone: '',
    address: '',
    zip_code: '',
    city: '',
    state: '',
    advance_fee: 3.0,
    status: 'active',
    responsible_name: '',
    responsible_role: '',
    responsible_email: '',
    responsible_phone: '',
    bns_funding_id: undefined,
    create_bns_account: false,
    foundation_date: undefined,
    legal_nature: undefined,
    business_activity: undefined
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCreatingBnsAccount, setIsCreatingBnsAccount] = useState(false)
  const [associatedCompanies, setAssociatedCompanies] = useState<AssociatedCompany[]>([])

  // Function to load associated companies from funding data
  const loadAssociatedCompanies = (funding: Funding) => {
    if (funding.associated_companies && funding.associated_companies.length > 0) {
      setAssociatedCompanies(funding.associated_companies)
    } else {
      setAssociatedCompanies([])
    }
  }

  // Load funding data if editing
  useEffect(() => {
    if (funding) {
      console.log('Loading funding data:', funding)
      setFormData({
        name: funding.name || '',
        trade_name: funding.trade_name || '',
        code: (funding.code || '').toString().toUpperCase(),
        cnpj: funding.cnpj || '',
        email: funding.email || '',
        phone: funding.phone || '',
        address: funding.address || '',
        zip_code: funding.zip_code || '',
        city: funding.city || '',
        state: funding.state || '',
        advance_fee: typeof funding.advance_fee === 'number' ? funding.advance_fee : 3.0,
        status: (funding.status as any) || 'active',
        responsible_name: funding.responsible_name || '',
        responsible_role: funding.responsible_role || '',
        responsible_email: funding.responsible_email || '',
        responsible_phone: funding.responsible_phone || '',
        bns_funding_id: funding.bns_funding_id || undefined,
        foundation_date: funding.foundation_date || undefined,
        legal_nature: funding.legal_nature || undefined,
        business_activity: funding.business_activity || undefined
      })
      
      // Clear any existing errors when loading data
      setErrors({})
      
      // Load associated companies from funding data
      loadAssociatedCompanies(funding)
    }
  }, [funding])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Required fields
    if (!formData.name.trim()) newErrors.name = 'Nome do funding é obrigatório'
    if (!formData.code.trim()) newErrors.code = 'Código é obrigatório'
    if (!formData.responsible_name.trim()) newErrors.responsible_name = 'Nome do responsável é obrigatório'
    if (!formData.responsible_email.trim()) newErrors.responsible_email = 'Email do responsável é obrigatório'
    if (!formData.responsible_phone.trim()) newErrors.responsible_phone = 'Telefone do responsável é obrigatório'

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (formData.responsible_email && !emailRegex.test(formData.responsible_email)) {
      newErrors.responsible_email = 'Email inválido'
    }

    // Code validation (uppercase letters and numbers only)
    if (formData.code && !/^[A-Z0-9]+$/.test(formData.code)) {
      newErrors.code = 'Código deve conter apenas letras maiúsculas e números'
    }

    // Fee validation
    if (formData.advance_fee < 0) {
      newErrors.advance_fee = 'Tarifa não pode ser negativa'
    }

    // BNS Funding ID validation removed - no range restrictions

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSubmitting(true)
    
    try {
      // Clean up the data before sending
      const cleanData: any = {
        name: formData.name,
        trade_name: formData.trade_name || undefined,
        code: formData.code,
        cnpj: formData.cnpj || undefined,
        email: formData.email || undefined,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        zip_code: formData.zip_code || undefined,
        city: formData.city || undefined,
        state: formData.state || undefined,
        advance_fee: formData.advance_fee,
        status: formData.status,
        responsible_name: formData.responsible_name,
        responsible_role: formData.responsible_role,
        responsible_email: formData.responsible_email,
        responsible_phone: formData.responsible_phone,
        bns_funding_id: formData.bns_funding_id,
        create_bns_account: !funding ? formData.create_bns_account : undefined,
        foundation_date: formData.foundation_date || undefined,
        legal_nature: formData.legal_nature || undefined,
        business_activity: formData.business_activity || undefined
      }

      let savedFunding: Funding

      if (funding) {
        // Edit existing funding
        savedFunding = await fundingsAPI.update(funding.id, cleanData)
      } else {
        // Create new funding
        savedFunding = await fundingsAPI.create(cleanData)
      }

      onSave(savedFunding)
    } catch (error: any) {
      setErrors({ general: error.message || 'Erro ao salvar funding' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: keyof FormData, value: string | number | boolean) => {
    // Convert empty string to undefined for optional fields
    const processedValue = (field === 'bns_funding_id' && value === '') ? undefined : value
    setFormData(prev => ({ ...prev, [field]: processedValue }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleCreateBnsAccount = async () => {
    if (!funding?.id) {
      toast.error('Funding não encontrado')
      return
    }

    setIsCreatingBnsAccount(true)
    try {
      await fundingsAPI.createBnsAccount(funding.id)
      toast.success('Solicitação de criação de conta BNS enviada com sucesso!')
      // Recarregar o funding para atualizar o BNS ID
      const updatedFunding = await fundingsAPI.get(funding.id)
      if (updatedFunding) {
        onSave(updatedFunding)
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
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* General Error */}
        {errors.general && (
          <div className="bg-red-50/80 backdrop-blur-sm border border-red-200/60 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-700 text-sm font-medium">{errors.general}</p>
          </div>
        )}

        {/* Funding Information Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-blue-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Building className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Informações do Funding</h3>
              <p className="text-gray-600 text-sm">Dados principais do funding</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="name" className="text-sm font-semibold text-gray-700 mb-2 block">
                Razão Social *
              </Label>
              <Input
                id="name"
                value={formData.name ?? ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Razão Social"
                className={`h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-400 ${errors.name ? 'border-red-300 focus:border-red-400' : ''}`}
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
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-400 ${errors.code ? 'border-red-300 focus:border-red-400' : ''}`}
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
              <Label htmlFor="trade_name" className="text-sm font-semibold text-gray-700 mb-2 block">
                Nome Fantasia
              </Label>
              <Input
                id="trade_name"
                value={formData.trade_name ?? ''}
                onChange={(e) => handleInputChange('trade_name', e.target.value)}
                placeholder="Nome Fantasia"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-400"
              />
            </div>

            <div>
              <Label htmlFor="cnpj" className="text-sm font-semibold text-gray-700 mb-2 block">
                CNPJ
              </Label>
              <Input
                id="cnpj"
                value={formatCNPJ(formData.cnpj)}
                onChange={(e) => handleInputChange('cnpj', e.target.value.replace(/\D/g, ''))}
                placeholder="00.000.000/0000-00"
                maxLength={18}
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-400"
              />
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

            <div>
              <Label htmlFor="email" className="text-sm font-semibold text-gray-700 mb-2 block">
                Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email ?? ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="contato@funding.com"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500 ${errors.email ? 'border-red-300 focus:border-red-400' : ''}`}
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
                  className="h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Address Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-blue-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Endereço</h3>
              <p className="text-gray-600 text-sm">Localização da empresa</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Label htmlFor="address" className="text-sm font-semibold text-gray-700 mb-2 block">
                Endereço
              </Label>
              <Input
                id="address"
                value={formData.address ?? ''}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="Rua, Avenida, número"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500"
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
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="city" className="text-sm font-semibold text-gray-700 mb-2 block">
                Cidade
              </Label>
              <Input
                id="city"
                value={formData.city ?? ''}
                onChange={(e) => handleInputChange('city', e.target.value)}
                placeholder="Nome da cidade"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="state" className="text-sm font-semibold text-gray-700 mb-2 block">
                Estado
              </Label>
              <Select 
                value={formData.state} 
                onValueChange={(value) => handleInputChange('state', value)}
              >
                <SelectTrigger className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300">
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
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-blue-500/5">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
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
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200"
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
                <SelectTrigger className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300">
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
                <SelectTrigger className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300">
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

        {/* Financial Configuration Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-blue-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25">
              <Percent className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Configuração Financeira</h3>
              <p className="text-gray-600 text-sm">Tarifa de adiantamento e identificação</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="advance_fee" className="text-sm font-semibold text-gray-700 mb-2 block">
                Tarifa de Adiantamento (%)
              </Label>
              <div className="relative">
                <Percent className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="advance_fee"
                  type="text"
                  value={formData.advance_fee}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9.]/g, '')
                    if (value === '' || (!isNaN(Number(value)) && Number(value) >= 0)) {
                      handleInputChange('advance_fee', value === '' ? 0 : Number(value))
                    }
                  }}
                  placeholder="3.0"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-400 ${errors.advance_fee ? 'border-red-300 focus:border-red-400' : ''}`}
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
                Número Conta BNS
              </Label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="bns_funding_id"
                  type="text"
                  value={formData.bns_funding_id || ''}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '')
                    handleInputChange('bns_funding_id', value)
                  }}
                  placeholder="1001"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-400 ${errors.bns_funding_id ? 'border-red-300 focus:border-red-400' : ''}`}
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
              <Label htmlFor="responsible_name" className="text-sm font-semibold text-gray-700 mb-2 block">
                Nome do Responsável *
              </Label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="responsible_name"
                  value={formData.responsible_name ?? ''}
                  onChange={(e) => handleInputChange('responsible_name', e.target.value)}
                  placeholder="João Silva"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-400 ${errors.responsible_name ? 'border-red-300 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.responsible_name && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.responsible_name}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="responsible_role" className="text-sm font-semibold text-gray-700 mb-2 block">
                Cargo
              </Label>
              <div className="relative">
                <Briefcase className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="responsible_role"
                  value={formData.responsible_role ?? ''}
                  onChange={(e) => handleInputChange('responsible_role', e.target.value)}
                  placeholder="Gerente Financeiro"
                  className="h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-400"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="responsible_email" className="text-sm font-semibold text-gray-700 mb-2 block">
                Email do Responsável *
              </Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="responsible_email"
                  type="email"
                  value={formData.responsible_email ?? ''}
                  onChange={(e) => handleInputChange('responsible_email', e.target.value)}
                  placeholder="responsavel@funding.com"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-400 ${errors.responsible_email ? 'border-red-300 focus:border-red-400' : ''}`}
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
                Telefone do Responsável *
              </Label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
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
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-400 ${errors.responsible_phone ? 'border-red-300 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.responsible_phone && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.responsible_phone}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Associated Companies Section */}
        {funding && (
          <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-blue-500/5">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25">
                <Building className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Empresas Financiadas</h3>
                <p className="text-gray-600 text-sm">Empresas associadas a este funding</p>
              </div>
            </div>

            <div className="space-y-4">
              {associatedCompanies.length > 0 ? (
                associatedCompanies.map((company, index) => (
                  <div key={company.id} className="bg-white/60 border border-white/40 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                          index % 3 === 0 ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/25' :
                          index % 3 === 1 ? 'bg-gradient-to-br from-purple-500 to-pink-600 shadow-purple-500/25' :
                          'bg-gradient-to-br from-green-500 to-emerald-600 shadow-green-500/25'
                        }`}>
                          <Building className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-gray-900">{company.name}</h4>
                            {company.is_primary && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                Principal
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">CNPJ: {company.cnpj}</p>
                          <p className="text-sm text-gray-500">
                            Associada em: {new Date(company.assigned_at).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-sm">Nenhuma empresa associada ainda</p>
                  <p className="text-gray-400 text-xs mt-1">As empresas aparecerão aqui quando forem associadas a este funding</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* BNS Account Section - Only show when editing and BNS account not created */}
        {funding && !funding.bns_funding_id && (
          <div className="bg-yellow-50/80 backdrop-blur-sm border border-yellow-200/60 rounded-2xl p-6 shadow-lg shadow-yellow-500/5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Conta BNS</h3>
                <p className="text-sm text-gray-600">Este funding ainda não possui conta BNS criada.</p>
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
        {!funding && (
          <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-6 shadow-lg shadow-blue-500/5">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="create_bns_account"
                checked={formData.create_bns_account || false}
                onChange={(e) => handleInputChange('create_bns_account', e.target.checked)}
                className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500 focus:ring-2"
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