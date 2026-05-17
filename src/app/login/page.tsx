"use client"

import React, { useState } from 'react'
import { Eye, EyeOff, Lock, Mail, Shield, TrendingUp, Users, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert } from '@/components/ui/alert'
import { useAuthStore } from '@/stores/auth-store'
import { useRouter } from 'next/navigation'

interface LoginFormData {
  email: string
  password: string
  rememberMe: boolean
}

export default function LoginPage() {
  const companyName = "BNS"
  const companyLogo = "💰"
  const { login } = useAuthStore()
  const router = useRouter()
  
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    rememberMe: false
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onLogin = async (data: LoginFormData) => {
    setIsLoading(true)
    setError(null)

    try {
      await login(data.email, data.password)
      const role = (useAuthStore.getState().user?.role || '').toString().toUpperCase()
      if (role === 'CORPORATE_PARTNER') {
        router.push('/partner/statement')
      } else {
        router.push('/dashboard')
      }
    } catch (error: any) {
      setError(error.message || 'Erro ao fazer login')
    } finally {
      setIsLoading(false)
    }
  }

  // Removido verificação automática de autenticação para evitar loops de redirecionamento

  const features = [
    {
      icon: TrendingUp,
      title: "Análise em Tempo Real",
      description: "Acompanhe seus adiantamentos e saldo disponível instantaneamente"
    },
    {
      icon: Shield,
      title: "Segurança Avançada",
      description: "Proteção bancária com criptografia de ponta a ponta"
    },
    {
      icon: Users,
      title: "Gestão Simplificada",
      description: "Interface intuitiva para RH e colaboradores"
    }
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onLogin(formData)
  }

  const handleInputChange = (field: keyof LoginFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (error) setError(null)
  }

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isLoading) {
      try {
        router.push('/forgot-password')
      } catch (error) {
        // Fallback caso router não funcione
        window.location.href = '/forgot-password'
      }
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-transparent" />
        <div className="absolute inset-0 opacity-50" style={{backgroundImage: "url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.05%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%222%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')"}} />
        
        <div className="relative z-10 flex flex-col justify-center px-12 py-16 text-white">
          <div className="mb-8">
            <div className="flex items-center mb-6">
              <div className="text-4xl mr-3">{companyLogo}</div>
              <div className="text-2xl font-bold">{companyName}</div>
            </div>
            <h1 className="text-4xl font-bold mb-4 leading-tight">
              Sistema de<br />
              Adiantamento Salarial
            </h1>
            <p className="text-blue-100 text-lg mb-8 max-w-md">
              Gerencie adiantamentos salariais de forma segura e eficiente. 
              Controle total sobre fluxo de caixa e benefícios dos colaboradores.
            </p>
          </div>

          <div className="space-y-6">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <feature.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1">{feature.title}</h3>
                  <p className="text-blue-100 text-sm leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 flex items-center space-x-2 text-blue-100">
            <CheckCircle className="w-5 h-5" />
            <span className="text-sm">Mais de 10.000 empresas confiam em nossa plataforma</span>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="text-3xl mr-2">{companyLogo}</div>
              <div className="text-xl font-bold text-foreground">{companyName}</div>
            </div>
            <h2 className="text-2xl font-bold text-foreground">Sistema de Adiantamento</h2>
          </div>

          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold text-foreground mb-2">Bem-vindo de volta</h2>
            <p className="text-muted-foreground">
              Faça login para acessar sua conta e gerenciar adiantamentos
            </p>
          </div>

          {error && (
            <Alert className="border-red-200 bg-red-50 text-red-800">
              <div className="flex items-center">
                <div className="text-sm">{error}</div>
              </div>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-sm font-medium text-foreground">
                  Email
                </Label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="pl-10 h-12"
                    placeholder="seu@email.com"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="password" className="text-sm font-medium text-foreground">
                  Senha
                </Label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className="pl-10 pr-10 h-12"
                    placeholder="••••••••"
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={formData.rememberMe}
                  onCheckedChange={(checked) => handleInputChange('rememberMe', checked as boolean)}
                  disabled={isLoading}
                />
                <Label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">
                  Lembrar de mim
                </Label>
              </div>
              <button
                type="button"
                onClick={handleForgotPassword}
                onMouseEnter={(e) => e.currentTarget.style.cursor = 'pointer'}
                onMouseLeave={(e) => e.currentTarget.style.cursor = 'pointer'}
                className="text-sm text-blue-600 hover:text-blue-500 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 underline"
                disabled={isLoading}
              >
                Esqueceu a senha?
              </button>
            </div>

            <Button
              type="submit"
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Entrando...</span>
                </div>
              ) : (
                'Entrar'
              )}
            </Button>
          </form>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Não tem uma conta?{' '}
              <button className="text-blue-600 hover:text-blue-500 font-medium transition-colors">
                Entre em contato com o RH
              </button>
            </p>
          </div>

          <div className="text-center text-xs text-muted-foreground">
            <p>© 2024 {companyName}. Todos os direitos reservados.</p>
            <p className="mt-1">
              <button className="hover:text-foreground transition-colors">Política de Privacidade</button>
              {' • '}
              <button className="hover:text-foreground transition-colors">Termos de Uso</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}


