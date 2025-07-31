'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LucideIcon } from 'lucide-react'

interface FormLayoutProps {
  title: string
  subtitle: string
  icon: LucideIcon
  children: React.ReactNode
  className?: string
}

export default function FormLayout({ 
  title, 
  subtitle, 
  icon: Icon, 
  children, 
  className = '' 
}: FormLayoutProps) {
  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-6 ${className}`}>
      <div className="max-w-6xl mx-auto">
        <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-xl shadow-blue-500/5">
          <CardHeader className="pb-8">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                <Icon className="w-8 h-8 text-white" />
              </div>
              <div>
                <CardTitle className="text-3xl font-bold text-gray-900">
                  {title}
                </CardTitle>
                <p className="text-gray-600 mt-2 text-lg">
                  {subtitle}
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="px-8 pb-8">
            {children}
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 