// hooks/use-toast.ts
import type { ReactNode } from 'react'
import { toast as sonnerToast } from 'sonner'

interface ToastProps {
  title: string
  description?: ReactNode
  variant?: 'default' | 'destructive'
  className?: string
  duration?: number
}

export function useToast() {
  const toast = ({ title, description, variant, className, duration }: ToastProps) => {
    const options = {
      description,
      className,
      duration: duration ?? 5000,
    }

    if (variant === 'destructive') {
      sonnerToast.error(title, options)
    } else {
      sonnerToast.success(title, options)
    }
  }

  return { toast }
}