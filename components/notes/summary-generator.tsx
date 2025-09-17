// components/notes/summary-generator.tsx
// 요약 생성 버튼 및 상호작용 컴포넌트
// 노트 길이 검증, 로딩 상태, 성공/실패 피드백 처리
// 관련 파일: lib/ai/actions.ts, components/notes/note-summary.tsx

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sparkles, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import { generateAndSaveNoteSummary } from '@/lib/ai/actions'
import { Summary } from '@/lib/db/schema/notes'

interface SummaryGeneratorProps {
  noteId: string
  noteContent: string
  onSummaryGenerated: (summary: Summary) => void
  hasSummary?: boolean
  disabled?: boolean
}

export function SummaryGenerator({
  noteId,
  noteContent,
  onSummaryGenerated,
  hasSummary = false,
  disabled = false
}: SummaryGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: 'success' | 'error' | null
    text: string
  }>({ type: null, text: '' })

  // 노트 내용 길이 검증
  const isContentTooShort = !noteContent || noteContent.trim().length < 50
  const isButtonDisabled = disabled || isContentTooShort || hasSummary || isGenerating

  const handleGenerateSummary = async () => {
    if (isButtonDisabled) return

    setIsGenerating(true)
    setFeedbackMessage({ type: null, text: '' })

    try {
      const result = await generateAndSaveNoteSummary(noteId, noteContent)

      if (result.success) {
        onSummaryGenerated(result.data)
        setFeedbackMessage({
          type: 'success',
          text: '요약이 성공적으로 생성되었습니다!'
        })
        
        // 성공 메시지 3초 후 자동 숨김
        setTimeout(() => {
          setFeedbackMessage({ type: null, text: '' })
        }, 3000)
      } else {
        setFeedbackMessage({
          type: 'error',
          text: result.error
        })
      }
    } catch (error) {
      console.error('Summary generation error:', error)
      setFeedbackMessage({
        type: 'error',
        text: '요약 생성 중 예상치 못한 오류가 발생했습니다.'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  // 요약이 이미 존재하는 경우 버튼 숨김
  if (hasSummary) {
    return null
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <Button
          onClick={handleGenerateSummary}
          disabled={isButtonDisabled}
          className="flex items-center gap-2 min-w-[200px]"
          variant={isContentTooShort ? "outline" : "default"}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              요약 생성 중...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              AI 요약 생성
            </>
          )}
        </Button>

        {/* 짧은 노트에 대한 안내 메시지 */}
        {isContentTooShort && (
          <div className="flex items-center gap-2 text-sm text-amber-600">
            <AlertCircle className="w-4 h-4" />
            <span>요약을 생성하려면 노트 내용이 최소 50자 이상이어야 합니다.</span>
          </div>
        )}
      </div>

      {/* 피드백 메시지 */}
      {feedbackMessage.type && (
        <div className={`flex items-center gap-2 p-3 rounded-md text-sm ${
          feedbackMessage.type === 'success'
            ? 'bg-green-50 text-green-800 border border-green-200'
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {feedbackMessage.type === 'success' ? (
            <CheckCircle className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          <span>{feedbackMessage.text}</span>
        </div>
      )}

      {/* 요약 생성 중 추가 안내 */}
      {isGenerating && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
          <p className="text-sm text-blue-800">
            AI가 노트 내용을 분석하여 핵심 포인트를 추출하고 있습니다. 
            잠시만 기다려주세요... (최대 10초 소요)
          </p>
        </div>
      )}
    </div>
  )
}

export default SummaryGenerator
