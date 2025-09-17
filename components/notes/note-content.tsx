// components/notes/note-content.tsx
// 노트 본문을 읽기 좋은 형태로 렌더링하는 컴포넌트
// 적절한 타이포그래피와 여백으로 가독성 극대화
// 빈 내용에 대한 처리 및 텍스트 포맷팅 제공

import { Note } from '@/lib/db/schema/notes'
import { FileText } from 'lucide-react'

interface NoteContentProps {
    note: Note
}

export function NoteContent({ note }: NoteContentProps) {
    if (!note.content || note.content.trim() === '') {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <FileText className="w-12 h-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-500 mb-2">
                    내용이 없습니다
                </h3>
                <p className="text-gray-400">
                    이 노트에는 작성된 내용이 없습니다.
                </p>
            </div>
        )
    }

    return (
        <div className="note-content">
            <div className="prose prose-gray max-w-none">
                <div 
                    className="whitespace-pre-wrap text-gray-800 leading-relaxed"
                    style={{
                        fontSize: '16px',
                        lineHeight: '1.7',
                        wordBreak: 'break-word'
                    }}
                >
                    {note.content}
                </div>
            </div>
        </div>
    )
}
