'use client'

import React from 'react'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Building2,
  Clock,
  CheckCircle,
  Shield,
  Star
} from 'lucide-react'

// Formatação de valores
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value)
}

const formatNumber = (value: number) => {
  return new Intl.NumberFormat('pt-BR').format(value)
}

// Componente para métricas de performance
interface PerformanceMetricProps {
  title: string
  value: string
  change: string
  trend: 'up' | 'down'
  icon: string
  color: 'green' | 'blue' | 'yellow' | 'red'
}

export const PerformanceMetric: React.FC<PerformanceMetricProps> = ({
  title,
  value,
  change,
  trend,
  icon,
  color
}) => {
  const getIcon = () => {
    switch (icon) {
      case 'CheckCircle': return <CheckCircle className="w-6 h-6" />
      case 'Clock': return <Clock className="w-6 h-6" />
      case 'Shield': return <Shield className="w-6 h-6" />
      case 'Star': return <Star className="w-6 h-6" />
      default: return <CheckCircle className="w-6 h-6" />
    }
  }

  const getColorClasses = () => {
    switch (color) {
      case 'green': return 'from-emerald-500 to-green-600 text-emerald-50'
      case 'blue': return 'from-blue-500 to-cyan-600 text-blue-50'
      case 'yellow': return 'from-yellow-500 to-orange-600 text-yellow-50'
      case 'red': return 'from-red-500 to-pink-600 text-red-50'
      default: return 'from-gray-500 to-gray-600 text-gray-50'
    }
  }

  const getTrendIcon = () => {
    return trend === 'up' ? (
      <TrendingUp className="w-4 h-4 text-green-600" />
    ) : (
      <TrendingDown className="w-4 h-4 text-red-600" />
    )
  }

  return (
    <Card className="bg-white/40 backdrop-blur-sm border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 bg-gradient-to-br ${getColorClasses()} rounded-xl flex items-center justify-center shadow-lg`}>
            {getIcon()}
          </div>
          <div className="flex items-center gap-1">
            {getTrendIcon()}
            <span className={`text-sm font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {change}
            </span>
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}

// Gráfico de linha para adiantamentos mensais
interface MonthlyAdvancesChartProps {
  data: Array<{
    month: string
    advances: number
    amount: number
    employees: number
  }>
}

export const MonthlyAdvancesChart: React.FC<MonthlyAdvancesChartProps> = ({ data }) => {
  return (
    <Card className="bg-white border border-gray-100 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/25">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">
              Adiantamentos por Mês
            </CardTitle>
            <p className="text-gray-600 text-xs">Volume e valor ao longo do ano</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
              dataKey="month" 
              stroke="#64748b" 
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              yAxisId="left"
              stroke="#64748b" 
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[0, 'dataMax + 100']}
            />
            <YAxis 
              yAxisId="right" 
              orientation="right"
              stroke="#64748b" 
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[0, 'dataMax + 100000']}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #e2e8f0', 
                borderRadius: '6px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              formatter={(value: any, name: string) => {
                if (name === 'Quantidade') return [value, 'Quantidade']
                if (name === 'Valor Total') return [`R$ ${(value / 1000).toFixed(0)}k`, 'Valor Total']
                return [value, name]
              }}
            />
            <Legend />
            <Bar 
              yAxisId="left"
              dataKey="quantidade" 
              fill="url(#quantidadeGradient)" 
              name="Quantidade"
              radius={[4, 4, 0, 0]}
            />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="valor" 
              stroke="#10b981" 
              strokeWidth={3}
              name="Valor Total"
              dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2 }}
            />
            <defs>
              <linearGradient id="quantidadeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.2}/>
              </linearGradient>
            </defs>
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Gráfico de pizza para distribuição por empresa
interface CompanyDistributionChartProps {
  data: Array<{
    name: string
    value: number
    amount: number
    color: string
  }>
}

export const CompanyDistributionChart: React.FC<CompanyDistributionChartProps> = ({ data }) => {
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316']

  return (
    <Card className="bg-white border border-gray-100 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/25">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">
              Distribuição por Empresa
            </CardTitle>
            <p className="text-gray-600 text-xs">Participação no volume total</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              outerRadius={100}
              innerRadius={40}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                border: 'none', 
                borderRadius: '8px',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Gráfico de barras para horários de pico
interface PeakHoursChartProps {
  data: Array<{
    hour: string
    requests: number
  }>
}

export const PeakHoursChart: React.FC<PeakHoursChartProps> = ({ data }) => {
  return (
    <Card className="bg-white border border-gray-100 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/25">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">
              Horários de Pico
            </CardTitle>
            <p className="text-gray-600 text-xs">Solicitações por hora do dia</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
            <XAxis 
              dataKey="hour" 
              stroke="#6b7280" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#6b7280" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                border: 'none', 
                borderRadius: '8px',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Bar 
              dataKey="requests" 
              fill="url(#peakGradient)"
              radius={[4, 4, 0, 0]}
              name="Solicitações"
            />
            <defs>
              <linearGradient id="peakGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#f97316" stopOpacity={0.2}/>
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Gráfico de área para análise de crescimento
interface GrowthAnalysisChartProps {
  data: Array<{
    period: string
    newCompanies: number
    newEmployees: number
    volume: number
  }>
}

export const GrowthAnalysisChart: React.FC<GrowthAnalysisChartProps> = ({ data }) => {
  return (
    <Card className="bg-white border border-gray-100 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-lg shadow-green-500/25">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">
              Análise de Crescimento
            </CardTitle>
            <p className="text-gray-600 text-xs">Evolução trimestral do negócio</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
            <XAxis 
              dataKey="quarter" 
              stroke="#6b7280" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#6b7280" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                border: 'none', 
                borderRadius: '8px',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="novasEmpresas" 
              stackId="1"
              stroke="#3b82f6" 
              fill="url(#empresasGradient)"
              name="Novas Empresas"
            />
            <Area 
              type="monotone" 
              dataKey="novosFuncionarios" 
              stackId="1"
              stroke="#10b981" 
              fill="url(#funcionariosGradient)"
              name="Novos Funcionários"
            />
            <Area 
              type="monotone" 
              dataKey="volume" 
              stackId="1"
              stroke="#f59e0b" 
              fill="url(#volumeGradient)"
              name="Volume"
            />
            <defs>
              <linearGradient id="empresasGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.6}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="funcionariosGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.6}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.6}/>
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Comparação de fundings
interface FundingComparisonChartProps {
  data: Array<{
    name: string
    advances: number
    amount: number
    avgTicket: number
    efficiency: number
  }>
}

export const FundingComparisonChart: React.FC<{ data: any[] }> = ({ data }) => {
  console.log('FundingComparisonChart data:', data);
  
  // Dados de teste hardcoded
  const testData = [
    { name: 'Funding A', value: 48 },
    { name: 'Funding B', value: 42 },
    { name: 'Funding C', value: 39 },
    { name: 'Funding D', value: 31 },
    { name: 'Funding E', value: 28 },
    { name: 'Funding F', value: 22 }
  ];
  
  // Usar dados de teste se os dados não chegaram
  const chartData = data && data.length > 0 ? data : testData;
  
  return (
    <Card className="bg-white border border-gray-100 shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <DollarSign className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">
              Comparação de Fundings
            </CardTitle>
            <p className="text-gray-600 text-xs">Performance por funding</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart 
            data={chartData} 
            margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
              dataKey="name" 
              stroke="#64748b" 
              fontSize={11}
              tickLine={false}
              axisLine={false}
              interval={0}
            />
            <YAxis 
              stroke="#64748b" 
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[0, 50]}
              width={35}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #e2e8f0', 
                borderRadius: '6px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              formatter={(value: any) => [`R$ ${value}M`, 'Volume']}
            />
            <Bar 
              dataKey="value" 
              fill="#8b5cf6"
              name="Volume (R$ Milhões)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Gráfico de status por departamento
interface DepartmentStatusChartProps {
  data: Array<{
    department: string
    approved: number
    pending: number
    rejected: number
  }>
}

export const DepartmentStatusChart: React.FC<DepartmentStatusChartProps> = ({ data }) => {
  return (
    <Card className="bg-white border border-gray-100 shadow-sm w-full">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-lg flex items-center justify-center shadow-sm">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">
              Status por Departamento
            </CardTitle>
            <p className="text-gray-600 text-xs">Distribuição de adiantamentos</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
              dataKey="department" 
              stroke="#64748b" 
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#64748b" 
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #e2e8f0', 
                borderRadius: '6px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Legend />
            <Bar dataKey="approved" fill="#10b981" name="Aprovados" radius={[4, 4, 0, 0]} />
            <Bar dataKey="pending" fill="#f59e0b" name="Pendentes" radius={[4, 4, 0, 0]} />
            <Bar dataKey="rejected" fill="#ef4444" name="Rejeitados" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Top funcionários
interface TopEmployeesProps {
  data: Array<{
    name: string
    company: string
    advances: number
    totalAmount: number
    avgAmount: number
  }>
}

export const TopEmployees: React.FC<TopEmployeesProps> = ({ data }) => {
  return (
    <Card className="bg-white border border-gray-100 shadow-sm h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-lg flex items-center justify-center shadow-sm">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">
              Top Funcionários
            </CardTitle>
            <p className="text-gray-600 text-xs">Maiores usuários do sistema</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="h-[320px] overflow-y-auto">
        <div className="space-y-2 pb-2">
          {data.map((employee, index) => (
            <div
              key={employee.name}
              className="flex items-center justify-between p-2.5 bg-white/60 rounded-lg border border-white/40 hover:bg-white/80 transition-all duration-200"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xs">
                  {index + 1}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{employee.name}</p>
                  <p className="text-xs text-gray-600">{employee.company}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900 text-sm">
                  {employee.advances} adiantamentos
                </p>
                <p className="text-xs text-gray-600">
                  {formatCurrency(employee.totalAmount)} total
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
} 

// Performance Metrics (substitui Top Employees)
interface PerformanceMetricsProps {
  data: {
    avgProcessingTime: string
    approvalRate: number
    totalVolume: number
    growthRate: number
    customerSatisfaction: number
  }
}

export const PerformanceMetrics: React.FC<PerformanceMetricsProps> = ({ data }) => {
  return (
    <Card className="bg-white border border-gray-100 shadow-sm h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">
              Métricas de Performance
            </CardTitle>
            <p className="text-gray-600 text-xs">Indicadores de eficiência</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-medium text-blue-700">Tempo Médio</span>
            </div>
            <p className="text-lg font-bold text-blue-900">{data.avgProcessingTime}</p>
          </div>
          
          <div className="p-3 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-100">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-xs font-medium text-green-700">Taxa Aprovação</span>
            </div>
            <p className="text-lg font-bold text-green-900">{data.approvalRate.toFixed(1)}%</p>
          </div>
          
          <div className="p-3 bg-gradient-to-br from-purple-50 to-violet-50 rounded-lg border border-purple-100">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="w-4 h-4 text-purple-600" />
              <span className="text-xs font-medium text-purple-700">Volume Total</span>
            </div>
            <p className="text-lg font-bold text-purple-900">{formatCurrency(data.totalVolume)}</p>
          </div>
          
          <div className="p-3 bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg border border-orange-100">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-orange-600" />
              <span className="text-xs font-medium text-orange-700">Crescimento</span>
            </div>
            <p className="text-lg font-bold text-orange-900">+{data.growthRate.toFixed(1)}%</p>
          </div>
        </div>
        
        <div className="p-3 bg-gradient-to-br from-yellow-50 to-amber-50 rounded-lg border border-yellow-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-700">Satisfação</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-lg font-bold text-yellow-900">{data.customerSatisfaction.toFixed(1)}</span>
              <span className="text-xs text-yellow-600">/5.0</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 