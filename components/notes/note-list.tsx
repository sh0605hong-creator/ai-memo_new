// components/notes/note-list.tsx
// 노트 목록을 표시하는 메인 컨테이너 컴포넌트
// 그리드 레이아웃으로 노트 카드들을 배치하고 빈 상태 처리
// 반응형 디자인과 EmptyState 컴포넌트로 일관된 UX 제공

import { NoteCard } from './note-card'
import { Note } from '@/lib/db/schema/notes'
import { EmptyState } from '@/components/ui/empty-state'
import { PenTool } from 'lucide-react'

interface NoteListProps {
    notes: Note[]
    isEmpty: boolean
    emptyMessage?: string
}

export function NoteList({ notes, isEmpty, emptyMessage }: NoteListProps) {
    if (isEmpty) {
        return (
            <EmptyState
                icon={PenTool}
                title={emptyMessage || "아직 작성된 노트가 없습니다"}
                description={emptyMessage ? "다른 태그를 선택하거나 새 노트를 작성해보세요." : "AI가 자동으로 요약하고 태그를 생성해드립니다. 첫 번째 노트로 시작해보세요!"}
                action={emptyMessage ? undefined : {
                    label: "첫 번째 노트 작성하기",
                    href: "/notes/new"
                }}
                size="lg"
            />
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.map((note) => (
                <NoteCard key={note.id} note={note} />
            ))}
        </div>
    )
}
