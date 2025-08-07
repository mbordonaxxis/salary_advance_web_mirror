'use client'

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Search, Filter, Download, Plus, RotateCw } from 'lucide-react'

interface CrudLayoutProps {
  children: React.ReactNode
  title: string
  description: string
  stats?: Array<{
    label: string
    value: string | number
    icon: React.ReactNode
    color?: string
    iconBg?: string
    iconColor?: string
    trend?: {
      value: string
      type: 'up' | 'down'
      color?: string
    }
  }>
  filters?: {
    search?: {
      placeholder: string
      value: string
      onChange: (value: string) => void
    }
    buttons?: Array<{
      label: string
      active: boolean
      onClick: () => void
      variant?: 'default' | 'outline'
    }>
    custom?: React.ReactNode
  }
  actions?: Array<{
    label: string
    icon: React.ReactNode
    onClick: () => void
    variant?: 'default' | 'outline' | 'secondary'
    className?: string
  }>
  loading?: boolean
  onRefresh?: () => void
}

export default function CrudLayout({
  children,
  title,
  description,
  stats,
  filters,
  actions,
  loading,
  onRefresh
}: CrudLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e2e8f0' fill-opacity='0.3'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}
      ></div>
      
      <div className="relative z-10 p-6 space-y-8">
        {/* Header Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-xl shadow-blue-500/5 p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full"></div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{title}</h1>
              </div>
              <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">{description}</p>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              {onRefresh && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRefresh}
                  disabled={loading}
                  className="border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 hover:text-gray-900"
                >
                  <RotateCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
              )}
              
              {actions?.map((action, index) => (
                <Button
                  key={index}
                  variant={action.variant || 'default'}
                  onClick={action.onClick}
                  className={`${action.className || ''} ${
                    action.variant === 'default' 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/25' 
                      : ''
                  }`}
                >
                  {action.icon}
                  <span className="ml-2">{action.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && stats.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <Card key={index} className="group bg-white/90 backdrop-blur-sm border-white/40 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-slate-300/60 transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] overflow-hidden relative">
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <CardContent className="p-8 relative z-10">
                  <div className="flex items-start justify-between">
                    <div className="space-y-4 flex-1">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-gray-700 uppercase tracking-[0.1em] letter-spacing-wider">
                          {stat.label}
                        </p>
                        <p className="text-4xl font-black text-gray-900 tracking-tight leading-none">
                          {stat.value}
                        </p>
                      </div>
                      
                      {stat.trend && (
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant="outline" 
                            className={`px-3 py-1 text-xs font-semibold border-0 ${
                              stat.trend.color || (stat.trend.type === 'up' 
                                ? 'text-emerald-700 bg-emerald-100' 
                                : 'text-red-700 bg-red-100')
                            }`}
                          >
                            {stat.trend.value}
                          </Badge>
                        </div>
                      )}
                    </div>
                    
                    <div className={`p-4 rounded-2xl shadow-lg ${stat.iconBg || stat.color || 'bg-gradient-to-br from-blue-500 to-blue-600'} ${stat.iconColor || 'text-white'} group-hover:scale-110 transition-transform duration-300`}>
                      {stat.icon}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Filters Section */}
        {filters && (
          <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-lg shadow-blue-500/5">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Filter className="w-5 h-5 text-gray-600" />
                Filtros
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col lg:flex-row gap-4 lg:items-center">
                {/* Search */}
                {filters.search && (
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder={filters.search.placeholder}
                        value={filters.search.value}
                        onChange={(e) => filters.search!.onChange(e.target.value)}
                        className="pl-10 bg-white/50 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>
                )}
                
                {/* Filter Buttons */}
                {filters.buttons && filters.buttons.length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    {filters.buttons.map((button, index) => (
                      <Button
                        key={index}
                        variant={button.active ? 'default' : 'outline'}
                        size="sm"
                        onClick={button.onClick}
                        className={`whitespace-nowrap ${
                          button.active 
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md shadow-blue-500/25' 
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 hover:text-gray-900'
                        }`}
                      >
                        {button.label}
                      </Button>
                    ))}
                  </div>
                )}
                
                {/* Custom Filters */}
                {filters.custom && (
                  <div className="flex items-center gap-2">
                    {filters.custom}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        <Card className="bg-white/80 backdrop-blur-sm border-white/20 shadow-xl shadow-blue-500/5 min-h-[600px]">
          {children}
        </Card>
      </div>
    </div>
  )
} 