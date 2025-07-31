"use client"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'

export default function Home() {
  const router = useRouter()
  const { checkAuth, isAuthenticated, loading } = useAuthStore()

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
        router.replace('/login')
      }
    }
    
    initAuth()
  }, [checkAuth, router])

  console.log('🎨 Rendering home page:', { isAuthenticated, loading })

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Verificando autenticação...</p>
      </div>
    </div>
  )
}
