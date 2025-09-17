// components/notes/note-detail-with-tags.tsx
// 노트 상세 페이지에 태그 기능을 통합한 클라이언트 컴포넌트
// 노트 표시, 요약, 태그 생성 및 표시를 모두 관리
// 관련 파일: components/notes/note-detail-with-summary.tsx, components/notes/note-tags.tsx

'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { NoteHeader } from '@/components/notes/note-header'
import { NoteContent } from '@/components/notes/note-content'
import { NoteActions } from '@/components/notes/note-actions'
import { NoteSummary } from '@/components/notes/note-summary'
import { SummaryGenerator } from '@/components/notes/summary-generator'
// import { NoteTags } from '@/components/notes/note-tags' // 사용하지 않음
import { TagGenerator } from '@/components/notes/tag-generator'
import { TagEditor } from '@/components/notes/tag-editor'
import { Note, Summary, NoteTag } from '@/lib/db/schema/notes'

interface NoteDetailWithTagsProps {
  note: Note
  initialSummary: Summary | null
  hasSummary: boolean
  initialTags: NoteTag[]
  hasTags: boolean
}

export function NoteDetailWithTags({
  note,
  initialSummary,
  hasSummary: initialHasSummary,
  initialTags,
  hasTags: initialHasTags,
}: NoteDetailWithTagsProps) {
  const [summary, setSummary] = useState<Summary | null>(initialSummary)
  const [hasSummary, setHasSummary] = useState(initialHasSummary)
  const [tags, setTags] = useState<NoteTag[]>(initialTags)
  const [hasTags, setHasTags] = useState(initialHasTags)

  const handleSummaryCreated = (newSummary: Summary) => {
    setSummary(newSummary)
    setHasSummary(true)
  }

  const handleTagsCreated = (newTags: NoteTag[]) => {
    setTags(newTags)
    setHasTags(true)
  }

  return (
    <div className="space-y-6">
      {/* 노트 기본 정보 */}
      <Card className="shadow-sm">
        <CardContent className="p-8">
          <NoteHeader note={note} />
          <NoteContent note={note} />
          <NoteActions note={note} />
        </CardContent>
      </Card>

      {/* AI 요약 섹션 */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">AI 요약</h2>
        {hasSummary && summary ? (
          <NoteSummary summary={summary} isLoading={false} />
        ) : (
          <SummaryGenerator
            noteId={note.id}
            noteContent={note.content || ''}
            onSummaryGenerated={handleSummaryCreated}
            hasSummary={hasSummary}
          />
        )}
      </div>

      {/* AI 태그 섹션 */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">AI 태그</h2>
        {hasTags && tags.length > 0 ? (
          <TagEditor
            noteId={note.id}
            noteContent={note.content || ''}
            existingTags={tags}
            onTagsUpdated={handleTagsCreated}
          />
        ) : (
          <TagGenerator
            noteId={note.id}
            noteContent={note.content || ''}
            onTagsCreated={handleTagsCreated}
            hasExistingTags={hasTags}
          />
        )}
      </div>
    </div>
  )
}
