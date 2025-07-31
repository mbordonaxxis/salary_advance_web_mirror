'use client'

import React from 'react'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { AlertTriangle, X, Trash2 } from 'lucide-react'

interface ConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'warning' | 'info'
  loading?: boolean
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'danger',
  loading = false
}: ConfirmationModalProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          button: 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800',
          icon: Trash2
        }
      case 'warning':
        return {
          iconBg: 'bg-yellow-100',
          iconColor: 'text-yellow-600',
          button: 'bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800',
          icon: AlertTriangle
        }
      case 'info':
        return {
          iconBg: 'bg-blue-100',
          iconColor: 'text-blue-600',
          button: 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800',
          icon: AlertTriangle
        }
      default:
        return {
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          button: 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800',
          icon: Trash2
        }
    }
  }

  const styles = getVariantStyles()
  const IconComponent = styles.icon

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-white/95 backdrop-blur-sm border-white/20 shadow-2xl shadow-black/10">
        <DialogHeader className="text-center pb-6">
          <div className="flex justify-center mb-6">
            <div className={`w-16 h-16 ${styles.iconBg} rounded-full flex items-center justify-center shadow-lg`}>
              <IconComponent className={`w-8 h-8 ${styles.iconColor}`} />
            </div>
          </div>
          <DialogTitle className="text-2xl font-bold text-gray-900 mb-3">
            {title}
          </DialogTitle>
          <DialogDescription className="text-gray-600 text-base leading-relaxed">
            {description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex items-center justify-center gap-4 pt-6">
          <Button
            onClick={onClose}
            variant="outline"
            disabled={loading}
            className="min-w-[120px] h-12 bg-white/60 border-white/40 hover:bg-white/80 hover:border-gray-300 transition-all duration-200"
          >
            <X className="w-4 h-4 mr-2" />
            {cancelText}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={loading}
            className={`min-w-[120px] h-12 ${styles.button} text-white shadow-lg transition-all duration-200`}
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
            ) : (
              <IconComponent className="w-4 h-4 mr-2" />
            )}
            {confirmText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
} 