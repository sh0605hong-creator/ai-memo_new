// components/notes/tag-generator.tsx
// AI 태그 생성 버튼 및 상호작용을 위한 React 컴포넌트
// 태그 생성 요청, 로딩 상태, 성공/실패 피드백 처리
// 관련 파일: lib/ai/actions.ts, components/notes/note-tags.tsx

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Tag, AlertCircle, CheckCircle } from 'lucide-react'
import { generateAndSaveNoteTags } from '@/lib/ai/actions'
import { NoteTag } from '@/lib/db/schema/notes'

interface TagGeneratorProps {
  noteId: string
  noteContent: string
  onTagsCreated: (tags: NoteTag[]) => void
  hasExistingTags: boolean
}

export function TagGenerator({
  noteId,
  noteContent,
  onTagsCreated,
  hasExistingTags,
}: TagGeneratorProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleGenerateTags = async () => {
    if (isLoading) return

    setIsLoading(true)
    setMessage(null)

    try {
      const result = await generateAndSaveNoteTags(noteId, noteContent)

      if (result.success) {
        // NoteTag 형태로 변환
        const noteTags: NoteTag[] = result.data.tags.map((tag, index) => ({
          id: `${noteId}-${index}`, // 임시 ID
          noteId,
          userId: '', // 서버에서 설정됨
          tag,
          model: result.data.model,
          createdAt: result.data.createdAt
        }))

        onTagsCreated(noteTags)
        setMessage({
          type: 'success',
          text: `${result.data.tags.length}개의 태그가 생성되었습니다!`
        })
      } else {
        setMessage({
          type: 'error',
          text: result.error
        })
      }
    } catch (error) {
      console.error('Tag generation error:', error)
      setMessage({
        type: 'error',
        text: '태그 생성 중 오류가 발생했습니다. 다시 시도해주세요.'
      })
    } finally {
      setIsLoading(false)
    }
  }

  // 노트 내용이 너무 짧은 경우
  if (noteContent.length < 30) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <Tag className="w-4 h-4" />
            AI 태그
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-center py-6">
            <Tag className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500 mb-4">
              태그를 생성하려면 노트 내용이 최소 30자 이상이어야 합니다.
            </p>
            <p className="text-xs text-gray-400">
              현재 {noteContent.length}자 / 30자
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
          <Tag className="w-4 h-4" />
          AI 태그
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-4">
          {hasExistingTags ? (
            <p className="text-sm text-gray-500">이미 태그가 생성된 노트입니다.</p>
          ) : (
            <div className="text-center py-4">
              <Tag className="w-8 h-8 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-600 mb-4">
                AI가 노트 내용을 분석하여 관련 태그를 자동으로 생성합니다.
              </p>
              <Button
                onClick={handleGenerateTags}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    태그 생성 중...
                  </>
                ) : (
                  <>
                    <Tag className="w-4 h-4 mr-2" />
                    AI 태그 생성
                  </>
                )}
              </Button>
            </div>
          )}

          {/* 메시지 표시 */}
          {message && (
            <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
              message.type === 'success' 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {message.type === 'success' ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              <span>{message.text}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
