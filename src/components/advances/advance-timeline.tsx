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
  approvedAt?: string
  rejectedAt?: string
  paidAt?: string
  settledAt?: string
  failedAt?: string
  className?: string
}

const timelineSteps: TimelineStep[] = [
  {
    status: 'pending',
    label: 'Solicitado',
    description: 'Adiantamento solicitado pelo funcionário',
    icon: Clock,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100'
  },
  {
    status: 'approved',
    label: 'Aprovado',
    description: 'Adiantamento aprovado pela empresa',
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-100'
  },
  {
    status: 'processing',
    label: 'Processando',
    description: 'Pagamento sendo processado',
    icon: Loader,
    color: 'text-amber-600',
    bgColor: 'bg-amber-100'
  },
  {
    status: 'completed',
    label: 'Concluído',
    description: 'Adiantamento pago e liquidado',
    icon: DollarSign,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-100'
  }
]

const errorSteps: TimelineStep[] = [
  {
    status: 'rejected',
    label: 'Rejeitado',
    description: 'Adiantamento rejeitado pela empresa',
    icon: XCircle,
    color: 'text-red-600',
    bgColor: 'bg-red-100'
  },
  {
    status: 'failed',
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
  approvedAt,
  rejectedAt,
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
      case 'pending': return requestedAt
      case 'approved': return approvedAt
      case 'rejected': return rejectedAt
      case 'processing': return paidAt
      case 'completed': return settledAt
      case 'failed': return failedAt
      default: return null
    }
  }

  const isStepCompleted = (status: AdvanceStatus) => {
    const statusOrder = ['pending', 'approved', 'processing', 'completed']
    const currentIndex = statusOrder.indexOf(currentStatus)
    const stepIndex = statusOrder.indexOf(status)
    
    // Handle error states
    if (currentStatus === 'rejected' || currentStatus === 'failed') {
      return status === 'pending' || status === currentStatus
    }
    
    return stepIndex <= currentIndex
  }

  const isStepActive = (status: AdvanceStatus) => {
    return status === currentStatus
  }

  // Determine which steps to show
  const stepsToShow = currentStatus === 'rejected' || currentStatus === 'failed'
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
                      step.status === 'processing' ? 'animate-pulse' : ''
                    } bg-current`} />
                    {step.status === 'pending' && 'Aguardando aprovação'}
                    {step.status === 'approved' && 'Aprovado - Aguardando pagamento'}
                    {step.status === 'processing' && 'Processando pagamento...'}
                    {step.status === 'completed' && 'Finalizado com sucesso'}
                    {step.status === 'rejected' && 'Solicitação rejeitada'}
                    {step.status === 'failed' && 'Erro no processamento'}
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
            {currentStatus === 'completed' ? '100%' : 
             currentStatus === 'processing' ? '75%' :
             currentStatus === 'approved' ? '50%' :
             currentStatus === 'pending' ? '25%' :
             currentStatus === 'rejected' || currentStatus === 'failed' ? '0%' : '0%'}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${
              currentStatus === 'completed' ? 'bg-green-500 w-full' :
              currentStatus === 'processing' ? 'bg-amber-500 w-3/4' :
              currentStatus === 'approved' ? 'bg-blue-500 w-1/2' :
              currentStatus === 'pending' ? 'bg-blue-500 w-1/4' :
              'bg-red-500 w-0'
            }`}
          />
        </div>
      </div>
    </div>
  )
} 