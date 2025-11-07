'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Building2, 
  Save, 
  X, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Percent,
  DollarSign,
  AlertCircle,
  Hash,
  Handshake
} from 'lucide-react'
import { Company, ProviderResponseDTO } from '@/types'
import { companiesAPI, providersAPI } from '@/lib/client'

interface CompanyFormProps {
  company?: Company | null
  onSave: (company: Company) => void
  onCancel: () => void
  loading?: boolean
}

interface FormData {
  name: string
  company_code: string
  trade_name: string
  cnpj: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  zip_code: string
  advance_percentage: number
  fee_percentage: number
  payroll_day: number
  status: 'active' | 'inactive'
  responsible_name: string
  responsible_email: string
  responsible_phone: string
  responsible_role: string
  bns_company_id?: number
  axxis_fee_percentage?: number
  uses_telemed?: boolean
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

export default function CompanyForm({ company, onSave, onCancel, loading }: CompanyFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    company_code: '',
    trade_name: '',
    cnpj: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    advance_percentage: 40,
    fee_percentage: 2.5,
    payroll_day: 5,
    status: 'active',
    responsible_name: '',
    responsible_email: '',
    responsible_phone: '',
    responsible_role: '',
    bns_company_id: undefined,
    axxis_fee_percentage: undefined,
    uses_telemed: true
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [provider, setProvider] = useState<ProviderResponseDTO | null>(null)
  // Estados locais para valores de percentual como string (permite digitar decimais)
  const [advancePercentageStr, setAdvancePercentageStr] = useState<string>('')
  const [feePercentageStr, setFeePercentageStr] = useState<string>('')
  const [axxisFeePercentageStr, setAxxisFeePercentageStr] = useState<string>('')

  // Load provider if company has provider_id
  useEffect(() => {
    const loadProvider = async () => {
      if (company?.provider_id) {
        try {
          const response: any = await providersAPI.get(company.provider_id)
          setProvider(response?.data || response)
        } catch (err) {
          console.error('Erro ao carregar provider:', err)
          setProvider(null)
        }
      } else {
        setProvider(null)
      }
    }
    loadProvider()
  }, [company?.provider_id])

  // Load company data if editing
  useEffect(() => {
    if (company) {
      console.log('Loading company data:', company)
      console.log('Company state:', company.state)
      const newFormData = {
        name: company.name || '',
        company_code: company.company_code || '',
        trade_name: company.trade_name || '',
        cnpj: company.cnpj || '',
        email: company.email || '',
        phone: company.phone || '',
        address: company.address || '',
        city: company.city || '',
        state: company.state || '',
        zip_code: company.zip_code || '',
        advance_percentage: typeof company.advance_percentage === 'number' ? company.advance_percentage : 40,
        fee_percentage: typeof company.fee_percentage === 'number' ? company.fee_percentage : 2.5,
        payroll_day: typeof company.payroll_day === 'number' ? company.payroll_day : 5,
        status: company.status || 'active',
        responsible_name: company.responsible_name || '',
        responsible_email: company.responsible_email || '',
        responsible_phone: company.responsible_phone || '',
        responsible_role: company.responsible_role || '',
        bns_company_id: company.bns_company_id,
        axxis_fee_percentage: company.axxis_fee_percentage,
        uses_telemed: company.uses_telemed ?? true
      }
      console.log('New FormData state:', newFormData.state)
      setFormData(newFormData)
      // Inicializar estados de string para os campos de percentual
      setAdvancePercentageStr(newFormData.advance_percentage?.toString() ?? '')
      setFeePercentageStr(newFormData.fee_percentage?.toString() ?? '')
      setAxxisFeePercentageStr(newFormData.axxis_fee_percentage?.toString() ?? '')
    } else {
      // Inicializar valores padrão quando criando nova company
      setAdvancePercentageStr('40')
      setFeePercentageStr('2.5')
      setAxxisFeePercentageStr('')
    }
  }, [company])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Required fields
    if (!formData.name.trim()) newErrors.name = 'Nome da empresa é obrigatório'
    if (!formData.cnpj.trim()) newErrors.cnpj = 'CNPJ é obrigatório'
    if (!formData.email.trim()) newErrors.email = 'Email é obrigatório'
    if (!formData.phone.trim()) newErrors.phone = 'Telefone é obrigatório'
    if (!formData.city.trim()) newErrors.city = 'Cidade é obrigatória'
    if (!formData.state.trim()) newErrors.state = 'Estado é obrigatório'
    if (!formData.responsible_name.trim()) newErrors.responsible_name = 'Nome do responsável é obrigatório'
    if (!formData.responsible_email.trim()) newErrors.responsible_email = 'Email do responsável é obrigatório'

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Email inválido'
    }
    if (formData.responsible_email && !emailRegex.test(formData.responsible_email)) {
      newErrors.responsible_email = 'Email do responsável inválido'
    }

    // CNPJ basic validation (simplified)
    if (formData.cnpj && formData.cnpj.replace(/\D/g, '').length !== 14) {
      newErrors.cnpj = 'CNPJ deve ter 14 dígitos'
    }

    // Percentage validations
    if (formData.advance_percentage < 0) {
      newErrors.advance_percentage = 'Percentual não pode ser negativo'
    }
    if (formData.fee_percentage < 0) {
      newErrors.fee_percentage = 'Tarifa não pode ser negativa'
    }

    // Payroll day validation
    if (formData.payroll_day < 1 || formData.payroll_day > 31) {
      newErrors.payroll_day = 'Dia deve estar entre 1 e 31'
    }


    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSubmitting(true)
    
    try {
      console.log('Form data being sent:', formData)
      
      // Clean up the data before sending
      const cleanData: any = {
        name: formData.name,
        company_code: formData.company_code,
        trade_name: formData.trade_name,
        cnpj: formData.cnpj,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zip_code: formData.zip_code,
        advance_percentage: formData.advance_percentage,
        fee_percentage: formData.fee_percentage,
        payroll_day: formData.payroll_day,
        status: formData.status,
        responsible_name: formData.responsible_name,
        responsible_email: formData.responsible_email,
        responsible_phone: formData.responsible_phone,
        responsible_role: formData.responsible_role,
        bns_company_id: formData.bns_company_id,
        axxis_fee_percentage: formData.axxis_fee_percentage,
        uses_telemed: formData.uses_telemed
      }

      // Provider fields are managed in the provider screen, not here
      
      console.log('Clean data being sent:', cleanData)
      let savedCompany: Company

      if (company) {
        // Edit existing company
        console.log('Updating company with ID:', company.id)
        savedCompany = await companiesAPI.update(company.id, cleanData)
        console.log('Updated company response:', savedCompany)
      } else {
        // Create new company
        savedCompany = await companiesAPI.create(cleanData)
      }

      onSave(savedCompany)
    } catch (error: any) {
      setErrors({ general: error.message || 'Erro ao salvar empresa' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: keyof FormData, value: string | number | boolean) => {
    // Convert empty string to undefined for optional fields
    const processedValue = (field === 'bns_company_id' && value === '') ? undefined : value
    setFormData(prev => ({ ...prev, [field]: processedValue }))
    // Clear error when user starts typing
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

        {/* Company Information Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-blue-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Informações da Empresa</h3>
              <p className="text-gray-600 text-sm">Dados principais da organização</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="name" className="text-sm font-semibold text-gray-700 mb-2 block">
                Razão Social *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Digite a razão social"
                className={`h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500 ${errors.name ? 'border-red-300 focus:border-red-400' : ''}`}
              />
              {errors.name && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="company_code" className="text-sm font-semibold text-gray-700 mb-2 block">
                Código da Empresa
              </Label>
              <Input
                id="company_code"
                value={formData.company_code}
                onChange={(e) => handleInputChange('company_code', e.target.value)}
                placeholder="EMP001"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="trade_name" className="text-sm font-semibold text-gray-700 mb-2 block">
                Nome Fantasia
              </Label>
              <Input
                id="trade_name"
                value={formData.trade_name}
                onChange={(e) => handleInputChange('trade_name', e.target.value)}
                placeholder="Digite o nome fantasia"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="cnpj" className="text-sm font-semibold text-gray-700 mb-2 block">
                CNPJ *
              </Label>
              <Input
                id="cnpj"
                value={formatCNPJ(formData.cnpj)}
                onChange={(e) => handleInputChange('cnpj', e.target.value.replace(/\D/g, ''))}
                placeholder="00.000.000/0000-00"
                maxLength={18}
                className={`h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500 ${errors.cnpj ? 'border-red-300 focus:border-red-400' : ''}`}
              />
              {errors.cnpj && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.cnpj}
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
                  <SelectItem value="active">Ativa</SelectItem>
                  <SelectItem value="inactive">Inativa</SelectItem>
                </SelectContent>
              </Select>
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
                  value={formData.email ?? ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="contato@empresa.com"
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
                Telefone *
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
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500 ${errors.phone ? 'border-red-300 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.phone && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.phone}
                </p>
              )}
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
                Cidade *
              </Label>
              <Input
                id="city"
                value={formData.city ?? ''}
                onChange={(e) => handleInputChange('city', e.target.value)}
                placeholder="Nome da cidade"
                className={`h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500 ${errors.city ? 'border-red-300 focus:border-red-400' : ''}`}
              />
              {errors.city && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.city}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="state" className="text-sm font-semibold text-gray-700 mb-2 block">
                Estado *
              </Label>
              <Select 
                key={formData.state} 
                value={formData.state} 
                onValueChange={(value) => handleInputChange('state', value)}
              >
                <SelectTrigger className={`h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 ${errors.state ? 'border-red-300 focus:border-red-400' : ''}`}>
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
              {errors.state && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.state}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Financial Configuration Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-blue-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Configurações Financeiras</h3>
            <p className="text-gray-600 text-sm">Parâmetros de adiantamento e taxas</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div>
              <Label htmlFor="advance_percentage" className="text-sm font-semibold text-gray-700 mb-2 block">
                % Máximo de Adiantamento
              </Label>
              <div className="relative">
                <Percent className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                id="advance_percentage"
                type="text"
                value={advancePercentageStr}
                onChange={(e) => {
                  let value = e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.')
                  // Permite apenas um ponto decimal
                  const parts = value.split('.')
                  if (parts.length > 2) {
                    value = parts[0] + '.' + parts.slice(1).join('')
                  }
                  // Atualiza o estado de string (permite digitar decimais)
                  if (value === '' || value === '.' || /^\d*\.?\d*$/.test(value)) {
                    setAdvancePercentageStr(value)
                    // Converte para número e atualiza formData
                    if (value !== '' && value !== '.') {
                      const numValue = parseFloat(value)
                      if (!isNaN(numValue) && numValue >= 0) {
                        handleInputChange('advance_percentage', numValue)
                      }
                    } else if (value === '') {
                      handleInputChange('advance_percentage', 0)
                    }
                  }
                }}
                onBlur={() => {
                  // Garante que o valor final seja um número válido
                  if (advancePercentageStr === '' || advancePercentageStr === '.') {
                    setAdvancePercentageStr('0')
                    handleInputChange('advance_percentage', 0)
                  }
                }}
                placeholder="40.0"
                className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500 ${errors.advance_percentage ? 'border-red-300 focus:border-red-400' : ''}`}
              />
              </div>
              {errors.advance_percentage && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.advance_percentage}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="fee_percentage" className="text-sm font-semibold text-gray-700 mb-2 block">
                Tarifa da Empresa (%)
              </Label>
              <div className="relative">
                <Percent className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                id="fee_percentage"
                type="text"
                value={feePercentageStr}
                onChange={(e) => {
                  let value = e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.')
                  // Permite apenas um ponto decimal
                  const parts = value.split('.')
                  if (parts.length > 2) {
                    value = parts[0] + '.' + parts.slice(1).join('')
                  }
                  // Atualiza o estado de string (permite digitar decimais)
                  if (value === '' || value === '.' || /^\d*\.?\d*$/.test(value)) {
                    setFeePercentageStr(value)
                    // Converte para número e atualiza formData
                    if (value !== '' && value !== '.') {
                      const numValue = parseFloat(value)
                      if (!isNaN(numValue) && numValue >= 0) {
                        handleInputChange('fee_percentage', numValue)
                      }
                    } else if (value === '') {
                      handleInputChange('fee_percentage', 0)
                    }
                  }
                }}
                onBlur={() => {
                  // Garante que o valor final seja um número válido
                  if (feePercentageStr === '' || feePercentageStr === '.') {
                    setFeePercentageStr('0')
                    handleInputChange('fee_percentage', 0)
                  }
                }}
                placeholder="18.0"
                className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500 ${errors.fee_percentage ? 'border-red-300 focus:border-red-400' : ''}`}
              />
              </div>
              {errors.fee_percentage && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.fee_percentage}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="bns_company_id" className="text-sm font-semibold text-gray-700 mb-2 block">
                Número Conta BNS
              </Label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  id="bns_company_id"
                  type="text"
                  value={formData.bns_company_id || ''}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '')
                    if (value === '' || !isNaN(Number(value))) {
                      handleInputChange('bns_company_id', value === '' ? '' : Number(value))
                    }
                  }}
                  placeholder="1001"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500 ${errors.bns_company_id ? 'border-red-300 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.bns_company_id && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.bns_company_id}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="payroll_day" className="text-sm font-semibold text-gray-700 mb-2 block">
                Dia do Pagamento
              </Label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                id="payroll_day"
                type="text"
                value={formData.payroll_day}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9]/g, '')
                  if (value === '' || (!isNaN(Number(value)) && Number(value) >= 1 && Number(value) <= 31)) {
                    handleInputChange('payroll_day', value === '' ? 0 : Number(value))
                  }
                }}
                placeholder="5"
                className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500 ${errors.payroll_day ? 'border-red-300 focus:border-red-400' : ''}`}
              />
              </div>
              {errors.payroll_day && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.payroll_day}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="axxis_fee_percentage" className="text-sm font-semibold text-gray-700 mb-2 block">
                Tarifa Axxis Pay (%)
              </Label>
              <div className="relative">
                <Percent className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  id="axxis_fee_percentage"
                  type="text"
                  value={axxisFeePercentageStr}
                  onChange={(e) => {
                    let value = e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.')
                    // Permite apenas um ponto decimal
                    const parts = value.split('.')
                    if (parts.length > 2) {
                      value = parts[0] + '.' + parts.slice(1).join('')
                    }
                    // Atualiza o estado de string (permite digitar decimais)
                    if (value === '' || value === '.' || /^\d*\.?\d*$/.test(value)) {
                      setAxxisFeePercentageStr(value)
                      // Converte para número e atualiza formData
                      if (value !== '' && value !== '.') {
                        const numValue = parseFloat(value)
                        if (!isNaN(numValue) && numValue >= 0) {
                          handleInputChange('axxis_fee_percentage', numValue)
                        }
                      } else if (value === '') {
                        setFormData(prev => ({ ...prev, axxis_fee_percentage: undefined }))
                      }
                    }
                  }}
                  onBlur={() => {
                    // Limpa o campo se estiver vazio ou apenas com ponto
                    if (axxisFeePercentageStr === '' || axxisFeePercentageStr === '.') {
                      setAxxisFeePercentageStr('')
                      setFormData(prev => ({ ...prev, axxis_fee_percentage: undefined }))
                    }
                  }}
                  placeholder="2.5"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500 ${errors.axxis_fee_percentage ? 'border-red-300 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.axxis_fee_percentage && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.axxis_fee_percentage}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="uses_telemed" className="text-sm font-semibold text-gray-700 mb-2 block">
                Utiliza Telemedicina
              </Label>
              <Select 
                value={formData.uses_telemed ? 'true' : 'false'} 
                onValueChange={(value) => handleInputChange('uses_telemed', value === 'true')}
              >
                <SelectTrigger className={`h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 ${errors.uses_telemed ? 'border-red-300 focus:border-red-400' : ''}`}>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Sim</SelectItem>
                  <SelectItem value="false">Não</SelectItem>
                </SelectContent>
              </Select>
              {errors.uses_telemed && (
                <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.uses_telemed}
                </p>
              )}
            </div>

          </div>
        </div>

        {/* Provider Information (Read-only) */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-blue-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/25">
              <Handshake className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Parceiro Associado</h3>
              <p className="text-gray-600 text-sm">Parceiro responsável por esta empresa</p>
            </div>
          </div>
          {company?.provider_id ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Parceiro
                  </Label>
                  <div className="h-12 bg-white/60 border border-white/40 rounded-md flex items-center px-4 text-gray-700">
                    {provider?.name || company.provider_id}
                  </div>
                </div>
                {company.provider_commission_percentage !== undefined && (
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Tarifa do Parceiro (%)
                    </Label>
                    <div className="relative">
                      <Percent className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <div className="h-12 bg-white/60 border border-white/40 rounded-md flex items-center pl-12 px-4 text-gray-700">
                        {company.provider_commission_percentage}%
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-4">
                Para gerenciar a associação de parceiros, acesse a tela de detalhes do parceiro.
              </p>
            </>
          ) : (
            <div className="text-center py-6">
              <Handshake className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="text-sm font-medium text-gray-700 mb-1">Nenhum parceiro associado</p>
              <p className="text-xs text-gray-500">
                Esta empresa não possui um parceiro associado. Para associar um parceiro, acesse a tela de detalhes do parceiro desejado.
              </p>
            </div>
          )}
        </div>

        {/* Responsible Person Section */}
        <div className="bg-white/40 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg shadow-blue-500/5">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/25">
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
                Nome do Responsável *
              </Label>
              <Input
                id="responsible_name"
                value={formData.responsible_name ?? ''}
                onChange={(e) => handleInputChange('responsible_name', e.target.value)}
                placeholder="Nome completo"
                className={`h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500 ${errors.responsible_name ? 'border-red-300 focus:border-red-400' : ''}`}
              />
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
              <Input
                id="responsible_role"
                value={formData.responsible_role ?? ''}
                onChange={(e) => handleInputChange('responsible_role', e.target.value)}
                placeholder="Ex: Diretor Financeiro"
                className="h-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500"
              />
            </div>

            <div>
              <Label htmlFor="responsible_email" className="text-sm font-semibold text-gray-700 mb-2 block">
                Email do Responsável *
              </Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  id="responsible_email"
                  type="email"
                  value={formData.responsible_email ?? ''}
                  onChange={(e) => handleInputChange('responsible_email', e.target.value)}
                  placeholder="responsavel@empresa.com"
                  className={`h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500 ${errors.responsible_email ? 'border-red-300 focus:border-red-400' : ''}`}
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
                  className="h-12 pl-12 bg-white/60 border-white/40 focus:bg-white/80 focus:border-blue-300 transition-all duration-200 placeholder:text-gray-500"
                />
              </div>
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
              className="min-w-[140px] h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/25 transition-all duration-200"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {company ? 'Atualizar Empresa' : 'Salvar Empresa'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
} 