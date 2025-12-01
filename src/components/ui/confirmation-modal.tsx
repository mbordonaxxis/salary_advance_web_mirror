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
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open && !loading) {
        onClose()
      }
    }}>
      <DialogContent className="max-w-md !bg-white border border-gray-200 shadow-lg rounded-lg" onInteractOutside={(e) => {
        if (loading) {
          e.preventDefault()
        }
      }}>
        <DialogHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            <div className={`w-12 h-12 ${styles.iconBg} rounded-lg flex items-center justify-center`}>
              <IconComponent className={`w-6 h-6 ${styles.iconColor}`} />
            </div>
          </div>
          <DialogTitle className="text-lg font-semibold text-gray-900 mb-2">
            {title}
          </DialogTitle>
          <DialogDescription className="text-gray-600 text-sm">
            {description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex items-center justify-center gap-3 pt-4">
          <Button
            onClick={onClose}
            variant="outline"
            disabled={loading}
            className="h-9 px-4"
          >
            <X className="w-4 h-4 mr-2" />
            {cancelText}
          </Button>
          <Button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              console.log('Botão confirmar clicado')
              onConfirm()
            }}
            disabled={loading}
            className={`h-9 px-4 ${styles.button} text-white`}
            type="button"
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