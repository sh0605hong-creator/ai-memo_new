// components/notes/delete-note-dialog.tsx
// 노트 삭제 확인 다이얼로그 컴포넌트
// 사용자가 실수로 노트를 삭제하지 않도록 안전장치를 제공
// 명확한 경고 메시지와 취소/삭제 옵션 제공

'use client'

import { useState } from 'react'
import { Note } from '@/lib/db/schema/notes'
import { deleteNote } from '@/lib/notes/actions'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { AlertTriangle, Loader2 } from 'lucide-react'

interface DeleteNoteDialogProps {
  note: Note
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteNoteDialog({ note, open, onOpenChange }: DeleteNoteDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleConfirmDelete = async () => {
    setIsDeleting(true)
    setError(null)

    try {
      const result = await deleteNote(note.id)
      
      if (result?.error) {
        setError(result.error)
        setIsDeleting(false)
      }
      // 성공 시 redirect가 Server Action에서 처리됨
    } catch (err) {
      console.error('Delete note error:', err)
      setError('예상치 못한 오류가 발생했습니다. 다시 시도해주세요.')
      setIsDeleting(false)
    }
  }

  const handleCancel = () => {
    if (isDeleting) return // 삭제 중일 때는 취소 불가
    onOpenChange(false)
    setError(null)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-[425px]">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            노트 삭제
          </AlertDialogTitle>
          <AlertDialogDescription className="text-left space-y-2">
            <div className="space-y-2">
              <div>
                <strong className="text-gray-900">&ldquo;{note.title}&rdquo;</strong> 노트를 삭제하시겠습니까?
              </div>
              <div className="text-red-600 font-medium">
                ⚠️ 삭제된 노트는 복구할 수 없습니다.
              </div>
              {error && (
                <div className="text-red-600 text-sm bg-red-50 p-2 rounded border border-red-200">
                  {error}
                </div>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <AlertDialogFooter>
          <AlertDialogCancel 
            onClick={handleCancel}
            disabled={isDeleting}
          >
            취소
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                삭제 중...
              </>
            ) : (
              '삭제'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
