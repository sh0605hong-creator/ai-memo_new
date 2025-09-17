// components/notes/note-card.tsx
// 개별 노트를 카드 형태로 표시하는 컴포넌트
// 제목, 내용 미리보기, 작성일시를 포함한 클릭 가능한 카드
// 반응형 디자인과 호버 효과 적용

'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatRelativeTime, truncateText } from '@/lib/utils'
import { Note } from '@/lib/db/schema/notes'
import { useRouter } from 'next/navigation'

interface NoteCardProps {
    note: Note
}

export function NoteCard({ note }: NoteCardProps) {
    const router = useRouter()

    const handleClick = () => {
        router.push(`/notes/${note.id}`)
    }

    return (
        <Card 
            className="cursor-pointer hover:shadow-md transition-shadow duration-200 h-full"
            onClick={handleClick}
        >
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold line-clamp-2 min-h-[3.5rem]">
                    {note.title}
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground">
                    {formatRelativeTime(note.createdAt?.toISOString() || '')}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-gray-700 line-clamp-3 min-h-[4.5rem]">
                    {note.content 
                        ? truncateText(note.content, 100)
                        : '내용이 없습니다.'
                    }
                </p>
            </CardContent>
        </Card>
    )
}
