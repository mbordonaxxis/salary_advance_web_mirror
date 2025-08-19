'use client'

import { AdvanceStatus } from '@/types'
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  DollarSign, 
  AlertTriangle,
  Loader,
  Calendar
} from 'lucide-react'

interface TimelineStep {
  status: AdvanceStatus
  label: string
  description: string
  icon: any
  color: string
  bgColor: string
}

interface AdvanceTimelineProps {
  currentStatus: AdvanceStatus
  requestedAt: string
  paidAt?: string
  settledAt?: string
  failedAt?: string
  className?: string
}

const timelineSteps: TimelineStep[] = [
  {
    status: 'solicitado',
    label: 'Solicitado',
    description: 'Adiantamento solicitado pelo funcionário',
    icon: Clock,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100'
  },
  {
    status: 'processando',
    label: 'Processando',
    description: 'Pagamento sendo processado',
    icon: Loader,
    color: 'text-amber-600',
    bgColor: 'bg-amber-100'
  },
  {
    status: 'pago',
    label: 'Pago',
    description: 'Adiantamento pago com sucesso',
    icon: DollarSign,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-100'
  },
  {
    status: 'liquidado',
    label: 'Liquidado',
    description: 'Adiantamento liquidado na folha de pagamento',
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-100'
  }
]

const errorSteps: TimelineStep[] = [
  {
    status: 'falha',
    label: 'Falhou',
    description: 'Erro no processamento do pagamento',
    icon: AlertTriangle,
    color: 'text-red-600',
    bgColor: 'bg-red-100'
  }
]

export default function AdvanceTimeline({
  currentStatus,
  requestedAt,
  paidAt,
  settledAt,
  failedAt,
  className = ''
}: AdvanceTimelineProps) {
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStepDate = (status: AdvanceStatus) => {
    switch (status) {
      case 'solicitado': return requestedAt
      case 'processando': return paidAt
      case 'pago': return settledAt
      case 'liquidado': return null // No specific date for liquidado
      case 'falha': return failedAt
      default: return null
    }
  }

  const isStepCompleted = (status: AdvanceStatus) => {
    const statusOrder = ['solicitado', 'processando', 'pago', 'liquidado']
    const currentIndex = statusOrder.indexOf(currentStatus)
    const stepIndex = statusOrder.indexOf(status)
    
    // Handle error states
    if (currentStatus === 'falha') {
      return status === 'solicitado' || status === currentStatus
    }
    
    return stepIndex <= currentIndex
  }

  const isStepActive = (status: AdvanceStatus) => {
    return status === currentStatus
  }

  // Determine which steps to show
  const stepsToShow = currentStatus === 'falha'
    ? [timelineSteps[0], ...errorSteps.filter(step => step.status === currentStatus)]
    : timelineSteps

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="relative">
        {stepsToShow.map((step, index) => {
          const Icon = step.icon
          const isCompleted = isStepCompleted(step.status)
          const isActive = isStepActive(step.status)
          const stepDate = getStepDate(step.status)
          const isLast = index === stepsToShow.length - 1

          return (
            <div key={step.status} className="relative flex items-start">
              {/* Vertical Line */}
              {!isLast && (
                <div 
                  className={`absolute left-6 top-12 w-0.5 h-16 ${
                    isCompleted ? 'bg-green-300' : 'bg-gray-200'
                  }`}
                />
              )}
              
              {/* Step Icon */}
              <div className={`relative z-10 flex items-center justify-center w-12 h-12 rounded-full border-2 ${
                isActive 
                  ? `${step.bgColor} ${step.color} border-current shadow-lg scale-110` 
                  : isCompleted
                  ? 'bg-green-100 text-green-600 border-green-300'
                  : 'bg-gray-100 text-gray-400 border-gray-300'
              } transition-all duration-300`}>
                <Icon className={`w-5 h-5 ${isActive && step.icon === Loader ? 'animate-spin' : ''}`} />
              </div>
              
              {/* Step Content */}
              <div className="ml-6 flex-1 pb-8">
                <div className="flex items-center justify-between">
                  <h3 className={`text-lg font-semibold ${
                    isActive ? step.color : isCompleted ? 'text-green-700' : 'text-gray-500'
                  }`}>
                    {step.label}
                  </h3>
                  
                  {stepDate && (
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="w-4 h-4 mr-1" />
                      {formatDate(stepDate)}
                    </div>
                  )}
                </div>
                
                <p className={`text-sm mt-1 ${
                  isActive ? 'text-gray-700' : isCompleted ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  {step.description}
                </p>
                
                {/* Status Badge */}
                {isActive && (
                  <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 ${
                    step.bgColor
                  } ${step.color}`}>
                    <div className={`w-2 h-2 rounded-full mr-2 ${
                      step.status === 'processando' ? 'animate-pulse' : ''
                    } bg-current`} />
                    {step.status === 'solicitado' && 'Aguardando aprovação'}
                    {step.status === 'processando' && 'Processando pagamento...'}
                    {step.status === 'pago' && 'Finalizado com sucesso'}
                    {step.status === 'liquidado' && 'Liquidado na folha'}
                    {step.status === 'falha' && 'Erro no processamento'}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
      
      {/* Progress Bar */}
      <div className="mt-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Progresso</span>
          <span>
            {currentStatus === 'pago' || currentStatus === 'liquidado' ? '100%' : 
             currentStatus === 'processando' ? '75%' :
             currentStatus === 'solicitado' ? '25%' :
             currentStatus === 'falha' ? '0%' : '0%'}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${
              currentStatus === 'pago' || currentStatus === 'liquidado' ? 'bg-green-500 w-full' :
              currentStatus === 'processando' ? 'bg-amber-500 w-3/4' :
              currentStatus === 'solicitado' ? 'bg-blue-500 w-1/4' :
              currentStatus === 'falha' ? 'bg-red-500 w-0' : 'bg-gray-200 w-0'
            }`}
          />
        </div>
      </div>
    </div>
  )
} 