// components/notes/note-tags.tsx
// 노트 태그 표시 및 상호작용을 위한 React 컴포넌트
// 클릭 가능한 태그 형태로 렌더링하고 태그별 필터링 기능 제공
// 관련 파일: lib/db/schema/notes.ts, components/notes/tag-generator.tsx

'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tag, Clock } from 'lucide-react'
import Link from 'next/link'

interface NoteTagsProps {
  tags: {
    id: string
    tag: string
    model: string
    createdAt: Date
  }[]
  isLoading: boolean
}

export function NoteTags({ tags, isLoading }: NoteTagsProps) {
  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <Tag className="w-4 h-4" />
            AI 태그
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 bg-gray-200 rounded animate-pulse w-4/5" />
            <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!tags || tags.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <Tag className="w-4 h-4" />
            AI 태그
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-gray-500">아직 생성된 태그가 없습니다.</p>
        </CardContent>
      </Card>
    )
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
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
          {/* 태그 목록 */}
          <div className="flex flex-wrap gap-2">
            {tags.map((tagItem) => (
              <Link
                key={tagItem.id}
                href={`/notes?tag=${encodeURIComponent(tagItem.tag)}`}
                className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 hover:bg-blue-200 transition-colors duration-200"
              >
                {tagItem.tag}
              </Link>
            ))}
          </div>
          
          {/* 메타 정보 */}
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{formatDate(tags[0].createdAt)}</span>
            </div>
            <div className="text-gray-400">
              {tags[0].model}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
