// components/notes/note-header.tsx
// 노트 상세 페이지의 헤더 정보를 표시하는 컴포넌트
// 제목, 작성일시, 수정일시를 포함한 메타데이터 표시
// 깔끔한 타이포그래피와 시각적 계층 구조 제공

import { formatRelativeTime } from '@/lib/utils'
import { Note } from '@/lib/db/schema/notes'
import { Calendar, Clock } from 'lucide-react'

interface NoteHeaderProps {
    note: Note
}

export function NoteHeader({ note }: NoteHeaderProps) {
    const isModified = note.updatedAt?.getTime() !== note.createdAt?.getTime()

    return (
        <div className="border-b border-gray-200 pb-6 mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                {note.title}
            </h1>
            
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>
                        {formatRelativeTime(note.createdAt?.toISOString() || '')}에 작성
                    </span>
                </div>
                
                {isModified && (
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>
                            {formatRelativeTime(note.updatedAt?.toISOString() || '')}에 수정
                        </span>
                    </div>
                )}
                
                <div className="hidden sm:block h-4 w-px bg-gray-300" />
                
                <div className="text-xs text-gray-500">
                    ID: {note.id.slice(0, 8)}...
                </div>
            </div>
        </div>
    )
}
