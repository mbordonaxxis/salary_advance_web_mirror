"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'

export default function Home() {
  const router = useRouter()
  const { checkAuth, isAuthenticated, loading } = useAuthStore()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    console.log('🏠 Home page mounted')
    
    const initAuth = async () => {
      try {
        console.log('🔄 Starting auth check...')
        await checkAuth()
        
        // Wait a bit for state to update
        setTimeout(() => {
          console.log('📊 Auth state:', { isAuthenticated, loading })
          if (isAuthenticated) {
            console.log('➡️ Redirecting to dashboard')
            router.replace('/dashboard')
          } else {
            console.log('➡️ Redirecting to login')
            router.replace('/login')
          }
        }, 200)
      } catch (error) {
        console.error('❌ Auth check error:', error)
        setError('Erro ao verificar autenticação')
        // Em caso de erro, redirecionar para login após um delay
        setTimeout(() => {
          router.replace('/login')
        }, 2000)
      }
    }
    
    initAuth()
  }, [checkAuth, router])

  console.log('🎨 Rendering home page:', { isAuthenticated, loading })

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-100">
        <div className="text-center">
          <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-xl">!</span>
          </div>
          <p className="text-red-600 mb-2">Erro de autenticação</p>
          <p className="text-gray-600 text-sm">Redirecionando para login...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Verificando autenticação...</p>
      </div>
    </div>
  )
}
