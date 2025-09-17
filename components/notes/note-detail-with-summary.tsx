// components/notes/note-detail-with-summary.tsx
// 노트 상세와 요약 기능을 통합한 클라이언트 컴포넌트
// 상태 관리를 통해 요약 생성/표시 상호작용 처리
// 관련 파일: components/notes/note-summary.tsx, components/notes/summary-generator.tsx

'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { NoteHeader } from '@/components/notes/note-header'
import { NoteContent } from '@/components/notes/note-content'
import { NoteActions } from '@/components/notes/note-actions'
import { NoteSummary } from '@/components/notes/note-summary'
import { SummaryGenerator } from '@/components/notes/summary-generator'
import { Note, Summary } from '@/lib/db/schema/notes'

// SummaryData는 Summary 타입으로 대체됨

interface NoteDetailWithSummaryProps {
  note: Note
  initialSummary?: Summary | null
  hasSummary: boolean
}

export function NoteDetailWithSummary({ 
  note, 
  initialSummary = null, 
  hasSummary: initialHasSummary = false 
}: NoteDetailWithSummaryProps) {
  const [summary, setSummary] = useState<Summary | null>(initialSummary)
  const [hasSummary, setHasSummary] = useState(initialHasSummary)

  const handleSummaryGenerated = (newSummary: Summary) => {
    setSummary(newSummary)
    setHasSummary(true)
  }

  return (
    <div className="space-y-6">
      {/* 메인 노트 카드 */}
      <Card className="shadow-sm">
        <CardContent className="p-8">
          <NoteHeader note={note} />
          <NoteContent note={note} />
          <NoteActions note={note} />
        </CardContent>
      </Card>

      {/* 요약 섹션 */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">AI 요약</h2>
        
        {/* 요약 생성 버튼 (요약이 없을 때만 표시) */}
        {!hasSummary && (
          <SummaryGenerator
            noteId={note.id}
            noteContent={note.content || ''}
            onSummaryGenerated={handleSummaryGenerated}
            hasSummary={hasSummary}
          />
        )}

        {/* 요약 표시 */}
        <NoteSummary summary={summary} />
      </div>
    </div>
  )
}

export default NoteDetailWithSummary
