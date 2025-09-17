// components/notes/save-status-indicator.tsx
// 임시 저장 상태를 표시하는 인디케이터 컴포넌트
// 사용자에게 자동 저장 진행 상황을 시각적으로 알려줌
// 관련 파일: hooks/use-auto-save.ts, components/notes/note-form.tsx

'use client'

import { Loader2, AlertCircle, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SaveStatusIndicatorProps {
  status: 'idle' | 'saving' | 'saved' | 'error'
  className?: string
}

export function SaveStatusIndicator({ status, className }: SaveStatusIndicatorProps) {
  if (status === 'idle') {
    return null
  }

  const getStatusConfig = () => {
    switch (status) {
      case 'saving':
        return {
          icon: Loader2,
          text: '저장 중...',
          className: 'text-blue-600',
          iconClassName: 'animate-spin'
        }
      case 'saved':
        return {
          icon: Check,
          text: '임시 저장됨',
          className: 'text-green-600',
          iconClassName: ''
        }
      case 'error':
        return {
          icon: AlertCircle,
          text: '저장 실패',
          className: 'text-red-600',
          iconClassName: ''
        }
      default:
        return null
    }
  }

  const config = getStatusConfig()
  if (!config) return null

  const Icon = config.icon

  return (
    <div className={cn(
      'flex items-center gap-1 text-xs font-medium transition-all duration-200',
      config.className,
      className
    )}>
      <Icon className={cn('w-3 h-3', config.iconClassName)} />
      <span>{config.text}</span>
    </div>
  )
}
