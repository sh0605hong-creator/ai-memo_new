// components/notes/note-actions.tsx
// 노트 상세 페이지의 액션 버튼들을 관리하는 컴포넌트
// 편집, 삭제, 공유 등의 버튼을 그룹화하여 제공
// 향후 기능 확장을 위한 구조적 기반 마련

'use client'

import { Button } from '@/components/ui/button'
import { Edit, Trash2, Share2, Copy } from 'lucide-react'
import { Note } from '@/lib/db/schema/notes'
import { DeleteNoteDialog } from './delete-note-dialog'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface NoteActionsProps {
    note: Note
}

export function NoteActions({ note }: NoteActionsProps) {
    const router = useRouter()
    const [isCopying, setIsCopying] = useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)

    const handleEdit = () => {
        router.push(`/notes/${note.id}/edit`)
    }

    const handleDelete = () => {
        setShowDeleteDialog(true)
    }

    const handleShare = () => {
        // TODO: 공유 기능 구현 (추후)
        alert('공유 기능은 추후 구현될 예정입니다.')
    }

    const handleCopyLink = async () => {
        try {
            setIsCopying(true)
            const url = `${window.location.origin}/notes/${note.id}`
            await navigator.clipboard.writeText(url)
            
            // 간단한 피드백 (추후 toast로 개선)
            setTimeout(() => {
                setIsCopying(false)
            }, 1000)
        } catch (error) {
            console.error('Failed to copy link:', error)
            setIsCopying(false)
        }
    }

    return (
        <div className="border-t border-gray-200 pt-6 mt-8">
            <div className="flex flex-col sm:flex-row gap-3 sm:justify-between sm:items-center">
                <div className="flex flex-wrap gap-2">
                    <Button 
                        variant="default" 
                        size="sm"
                        onClick={handleEdit}
                        className="flex items-center gap-2"
                    >
                        <Edit className="w-4 h-4" />
                        편집
                    </Button>
                    
                    <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleDelete}
                        className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:border-red-300"
                    >
                        <Trash2 className="w-4 h-4" />
                        삭제
                    </Button>
                </div>

                <div className="flex gap-2">
                    <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleCopyLink}
                        disabled={isCopying}
                        className="flex items-center gap-2"
                    >
                        <Copy className="w-4 h-4" />
                        {isCopying ? '복사됨!' : '링크 복사'}
                    </Button>
                    
                    <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleShare}
                        className="flex items-center gap-2"
                    >
                        <Share2 className="w-4 h-4" />
                        공유
                    </Button>
                </div>
            </div>

            {/* 삭제 확인 다이얼로그 */}
            <DeleteNoteDialog
                note={note}
                open={showDeleteDialog}
                onOpenChange={setShowDeleteDialog}
            />
        </div>
    )
}
