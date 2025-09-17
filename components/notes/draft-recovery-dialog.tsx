// components/notes/draft-recovery-dialog.tsx
// 임시 저장된 노트 복구를 위한 다이얼로그 컴포넌트
// 사용자가 이전 작업을 복구하거나 새로 시작할 수 있는 선택권 제공
// 관련 파일: lib/utils/draft-storage.ts, components/notes/note-form.tsx

'use client'

import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { DraftData } from '@/lib/utils/draft-storage'
import { FileText, Clock } from 'lucide-react'

interface DraftRecoveryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  draftData: DraftData | null
  onRecover: (draft: DraftData) => void
  onDiscard: () => void
}

export function DraftRecoveryDialog({
  open,
  onOpenChange,
  draftData,
  onRecover,
  onDiscard
}: DraftRecoveryDialogProps) {
  const [isRecovering, setIsRecovering] = useState(false)
  const [isDiscarding, setIsDiscarding] = useState(false)

  if (!draftData) {
    return null
  }

  const handleRecover = () => {
    setIsRecovering(true)
    try {
      onRecover(draftData)
      onOpenChange(false)
    } finally {
      setIsRecovering(false)
    }
  }

  const handleDiscard = () => {
    setIsDiscarding(true)
    try {
      onDiscard()
      onOpenChange(false)
    } finally {
      setIsDiscarding(false)
    }
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPreviewText = (text: string, maxLength: number = 50) => {
    if (!text.trim()) return '(내용 없음)'
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            임시 저장된 노트 발견
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3">
              <p>
                이전에 작성 중이던 노트가 있습니다. 복구하시겠습니까?
              </p>
              
              <div className="bg-gray-50 p-3 rounded-lg space-y-2 text-sm">
                <div>
                  <span className="font-medium text-gray-700">제목:</span>
                  <p className="text-gray-600 mt-1">
                    {getPreviewText(draftData.title || '제목 없음')}
                  </p>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700">내용:</span>
                  <p className="text-gray-600 mt-1">
                    {getPreviewText(draftData.content)}
                  </p>
                </div>
                
                <div className="flex items-center gap-1 text-xs text-gray-500 mt-2">
                  <Clock className="w-3 h-3" />
                  {formatDate(draftData.timestamp)}에 저장됨
                </div>
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel 
            onClick={handleDiscard}
            disabled={isRecovering || isDiscarding}
            className="bg-gray-100 hover:bg-gray-200"
          >
            {isDiscarding ? '삭제 중...' : '새로 시작'}
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleRecover}
            disabled={isRecovering || isDiscarding}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isRecovering ? '복구 중...' : '복구하기'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
