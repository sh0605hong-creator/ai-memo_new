// components/notes/note-form.tsx
// 노트 작성/편집을 위한 폼 컴포넌트 (임시 저장 기능 포함)
// shadcn/ui 컴포넌트와 Server Actions을 활용한 사용자 친화적 인터페이스
// 자동 임시 저장, 복구 다이얼로그, 실시간 저장 상태 표시 포함

'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { createNote } from '@/lib/notes/actions'
import { Loader2, Save, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAutoSave } from '@/hooks/use-auto-save'
import { loadDraft, hasDraft, clearDraft, cleanupExpiredDrafts } from '@/lib/utils/draft-storage'
import { DraftRecoveryDialog } from './draft-recovery-dialog'
import { SaveStatusIndicator } from './save-status-indicator'

export function NoteForm() {
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [formData, setFormData] = useState({
        title: '',
        content: ''
    })
    const [userId, setUserId] = useState<string | null>(null)
    const [showRecoveryDialog, setShowRecoveryDialog] = useState(false)
    const [showCancelDialog, setShowCancelDialog] = useState(false)
    const [isInitialized, setIsInitialized] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    // 자동 저장 훅 (userId가 있을 때만 활성화)
    const { saveStatus /*, forceSave, clearDraftData */ } = useAutoSave(
        formData.title,
        formData.content,
        {
            userId: userId || '',
            interval: 3000,
            enableBeforeUnload: true
        }
    )

    // 초기화 및 사용자 인증 확인
    useEffect(() => {
        const initializeForm = async () => {
            try {
                // 만료된 임시 저장 데이터 정리
                cleanupExpiredDrafts()

                // 사용자 인증 상태 확인
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) {
                    router.push('/signin')
                    return
                }

                setUserId(user.id)

                // 임시 저장된 데이터 확인
                if (hasDraft(user.id)) {
                    setShowRecoveryDialog(true)
                }

                setIsInitialized(true)
            } catch (error) {
                console.error('Failed to initialize form:', error)
                setError('폼 초기화 중 오류가 발생했습니다.')
                setIsInitialized(true)
            }
        }

        initializeForm()
    }, [supabase.auth, router])

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        setError(null)
    }

  // 임시 저장 복구 처리
  const handleRecoverDraft = (draftData: { title: string; content: string }) => {
        setFormData({
            title: draftData.title,
            content: draftData.content
        })
        setShowRecoveryDialog(false)
    }

    // 임시 저장 삭제 처리
    const handleDiscardDraft = () => {
        if (userId) {
            clearDraft(userId)
        }
        setShowRecoveryDialog(false)
    }

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setIsLoading(true)
        setError(null)

        try {
            const formDataObj = new FormData()
            formDataObj.append('title', formData.title)
            formDataObj.append('content', formData.content)

            const result = await createNote(formDataObj)

            if (result?.error) {
                setError(result.error)
                setIsLoading(false)
            } else {
                // 성공적으로 저장되면 임시 저장 데이터 삭제
                if (userId) {
                    clearDraft(userId)
                }
                // Server Action에서 redirect가 실행되지 않은 경우 클라이언트에서 처리
                router.push('/notes')
            }
            // 성공 시 Server Action에서 redirect가 처리되거나 클라이언트에서 navigate
        } catch (err) {
            console.error('Note form error:', err)
            setError('예상치 못한 오류가 발생했습니다. 다시 시도해주세요.')
            setIsLoading(false)
        }
    }

    const handleCancel = () => {
        // 임시 저장된 내용이 있는지 확인
        if (userId && hasDraft(userId)) {
            setShowCancelDialog(true)
        } else {
            router.push('/notes')
        }
    }

    // 취소 다이얼로그에서 확인 시
    const handleConfirmCancel = () => {
        if (userId) {
            clearDraft(userId)
        }
        setShowCancelDialog(false)
        router.push('/notes')
    }

    // 초기화되지 않은 상태에서는 로딩 표시
    if (!isInitialized) {
        return (
            <Card className="w-full max-w-4xl mx-auto">
                <CardContent className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin mr-2" />
                    <span>폼을 준비하고 있습니다...</span>
                </CardContent>
            </Card>
        )
    }

    return (
        <>
            <Card className="w-full max-w-4xl mx-auto">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-2xl font-bold">새 노트 작성</CardTitle>
                            <CardDescription>
                                아이디어와 생각을 기록해보세요
                            </CardDescription>
                        </div>
                        {userId && (
                            <SaveStatusIndicator status={saveStatus} />
                        )}
                    </div>
                </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="title">제목</Label>
                        <Input
                            id="title"
                            name="title"
                            type="text"
                            placeholder="노트 제목을 입력하세요 (비워두면 '제목 없음'으로 저장됩니다)"
                            value={formData.title}
                            onChange={e => handleInputChange('title', e.target.value)}
                            disabled={isLoading}
                            autoFocus
                            maxLength={200}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="content">본문</Label>
                        <Textarea
                            id="content"
                            name="content"
                            placeholder="노트 내용을 입력하세요..."
                            value={formData.content}
                            onChange={e => handleInputChange('content', e.target.value)}
                            disabled={isLoading}
                            rows={12}
                            className="resize-y"
                        />
                    </div>

                    <div className="flex justify-end space-x-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancel}
                            disabled={isLoading}
                        >
                            <X className="w-4 h-4 mr-2" />
                            취소
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    저장 중...
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4 mr-2" />
                                    저장
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>

        {/* 임시 저장 복구 다이얼로그 */}
        <DraftRecoveryDialog
            open={showRecoveryDialog}
            onOpenChange={setShowRecoveryDialog}
            draftData={userId ? loadDraft(userId) : null}
            onRecover={handleRecoverDraft}
            onDiscard={handleDiscardDraft}
        />

        {/* 취소 확인 다이얼로그 */}
        <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>임시 저장된 내용이 있습니다</AlertDialogTitle>
                    <AlertDialogDescription>
                        작성 중인 노트가 임시 저장되어 있습니다. 
                        취소하시면 임시 저장된 내용이 삭제됩니다. 계속하시겠습니까?
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>계속 작성</AlertDialogCancel>
                    <AlertDialogAction 
                        onClick={handleConfirmCancel}
                        className="bg-red-600 hover:bg-red-700"
                    >
                        삭제하고 나가기
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
        </>
    )
}
