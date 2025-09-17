// components/notes/note-summary.tsx
// 노트 요약 표시 컴포넌트
// 불릿 포인트 형태로 요약을 렌더링하고 생성 시간을 표시
// 관련 파일: lib/ai/actions.ts, components/notes/summary-generator.tsx

'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Sparkles, Clock } from 'lucide-react'
import { Summary } from '@/lib/db/schema/notes'
// date-fns 대신 내장 Intl API 사용

interface NoteSummaryProps {
  summary: Summary | null
  isLoading?: boolean
}

export function NoteSummary({ summary, isLoading = false }: NoteSummaryProps) {
  // 로딩 상태
  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="w-5 h-5 text-purple-600" />
            AI 요약
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 bg-gray-200 rounded animate-pulse w-4/5" />
            <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
          </div>
        </CardContent>
      </Card>
    )
  }

  // 빈 상태 (요약 없음)
  if (!summary) {
    return (
      <Card className="w-full border-dashed border-gray-300">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg text-gray-500">
            <Sparkles className="w-5 h-5" />
            AI 요약
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500 text-sm">
            아직 요약이 생성되지 않았습니다.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="w-5 h-5 text-purple-600" />
            AI 요약
          </CardTitle>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            {summary.createdAt?.toLocaleDateString('ko-KR', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-4 border-t border-gray-100">
        <div className="space-y-3">
          {(() => {
            try {
              const contentArray = JSON.parse(summary.content)
              return contentArray.map((point: string, index: number) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-1.5 h-1.5 bg-purple-600 rounded-full mt-2" />
                  <p className="text-sm leading-relaxed text-gray-700 flex-1">
                    {point}
                  </p>
                </div>
              ))
            } catch {
              return (
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-1.5 h-1.5 bg-purple-600 rounded-full mt-2" />
                  <p className="text-sm leading-relaxed text-gray-700 flex-1">
                    {summary.content}
                  </p>
                </div>
              )
            }
          })()}
        </div>
        
        <div className="mt-4 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            {summary.model}로 생성됨
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

export default NoteSummary
