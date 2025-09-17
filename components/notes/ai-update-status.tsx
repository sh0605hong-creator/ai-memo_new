// components/notes/ai-update-status.tsx
// AI 요약과 태그 업데이트 상태를 표시하는 컴포넌트
// 노트 수정 시 AI가 자동으로 업데이트되는 과정을 사용자에게 알림
// 관련 파일: lib/notes/actions.ts, components/notes/note-edit-form.tsx

'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Sparkles, Tag, Loader2, CheckCircle, AlertCircle } from 'lucide-react'

interface AIUpdateStatusProps {
  isUpdating: boolean
  summaryUpdated?: boolean
  tagsUpdated?: boolean
  error?: string | null
}

export function AIUpdateStatus({ 
  isUpdating, 
  summaryUpdated = false, 
  tagsUpdated = false, 
  error 
}: AIUpdateStatusProps) {
  if (!isUpdating && !summaryUpdated && !tagsUpdated && !error) {
    return null
  }

  return (
    <Card className="mb-4 border-blue-200 bg-blue-50">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            {isUpdating ? (
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            ) : error ? (
              <AlertCircle className="w-5 h-5 text-red-600" />
            ) : (
              <CheckCircle className="w-5 h-5 text-green-600" />
            )}
          </div>
          
          <div className="flex-1">
            <h4 className="font-medium text-gray-900 mb-1">
              {isUpdating ? 'AI 업데이트 중...' : 
               error ? 'AI 업데이트 실패' : 
               'AI 업데이트 완료'}
            </h4>
            
            <div className="text-sm text-gray-600 space-y-1">
              {isUpdating ? (
                <p>노트 내용이 변경되어 AI 요약과 태그를 자동으로 업데이트하고 있습니다.</p>
              ) : error ? (
                <p className="text-red-600">{error}</p>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span className={summaryUpdated ? 'text-green-600' : 'text-gray-400'}>
                      요약 {summaryUpdated ? '업데이트됨' : '대기 중'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Tag className="w-4 h-4 text-green-600" />
                    <span className={tagsUpdated ? 'text-green-600' : 'text-gray-400'}>
                      태그 {tagsUpdated ? '업데이트됨' : '대기 중'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// AI 업데이트 상태를 관리하는 훅
export function useAIUpdateStatus() {
  const [isUpdating, setIsUpdating] = useState(false)
  const [summaryUpdated, setSummaryUpdated] = useState(false)
  const [tagsUpdated, setTagsUpdated] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startUpdate = () => {
    setIsUpdating(true)
    setSummaryUpdated(false)
    setTagsUpdated(false)
    setError(null)
  }

  const updateSummary = () => {
    setSummaryUpdated(true)
  }

  const updateTags = () => {
    setTagsUpdated(true)
  }

  const setUpdateError = (errorMessage: string) => {
    setError(errorMessage)
    setIsUpdating(false)
  }

  const reset = () => {
    setIsUpdating(false)
    setSummaryUpdated(false)
    setTagsUpdated(false)
    setError(null)
  }

  return {
    isUpdating,
    summaryUpdated,
    tagsUpdated,
    error,
    startUpdate,
    updateSummary,
    updateTags,
    setUpdateError,
    reset
  }
}
