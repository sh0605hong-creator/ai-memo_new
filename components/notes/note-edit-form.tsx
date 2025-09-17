// components/notes/note-edit-form.tsx
// 노트 편집을 위한 폼 컴포넌트
// 실시간 자동 저장 기능과 Server Actions을 활용한 사용자 친화적 편집 인터페이스
// 변경사항 감지 및 키보드 단축키 지원

'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { updateNote, autoSaveNote } from '@/lib/notes/actions'
import { Note } from '@/lib/db/schema/notes'
import { Loader2, Save, X, Check, AlertCircle, Clock } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { AIUpdateStatus, useAIUpdateStatus } from './ai-update-status'

interface NoteEditFormProps {
    note: Note
}

type AutoSaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export function NoteEditForm({ note }: NoteEditFormProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [showCancelDialog, setShowCancelDialog] = useState(false)
    const [autoSaveStatus, setAutoSaveStatus] = useState<AutoSaveStatus>('idle')
    const [formData, setFormData] = useState({
        title: note.title,
        content: note.content || ''
    })
    const [initialData] = useState({
        title: note.title,
        content: note.content || ''
    })
    
    const router = useRouter()
    const aiUpdateStatus = useAIUpdateStatus()

    // 변경사항 확인
    const hasChanges = formData.title !== initialData.title || formData.content !== initialData.content

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        setError(null)
    }

    // 자동 저장 함수
    const performAutoSave = useCallback(async () => {
        if (!hasChanges) return

        setAutoSaveStatus('saving')
        
        // 내용이 변경되었고 충분한 길이인 경우 AI 업데이트 시작
        const contentChanged = formData.content !== initialData.content
        const shouldUpdateAI = contentChanged && formData.content && formData.content.length >= 50
        
        if (shouldUpdateAI) {
            aiUpdateStatus.startUpdate()
        }
        
        const formDataObj = new FormData()
        formDataObj.append('title', formData.title)
        formDataObj.append('content', formData.content)

        try {
            const result = await autoSaveNote(note.id, formDataObj)
            
            if (result?.error) {
                setAutoSaveStatus('error')
                if (shouldUpdateAI) {
                    aiUpdateStatus.setUpdateError(result.error)
                }
                setTimeout(() => setAutoSaveStatus('idle'), 3000)
            } else {
                setAutoSaveStatus('saved')
                if (shouldUpdateAI) {
                    // AI 업데이트는 비동기로 실행되므로 시뮬레이션
                    setTimeout(() => {
                        aiUpdateStatus.updateSummary()
                        aiUpdateStatus.updateTags()
                    }, 2000)
                }
                setTimeout(() => setAutoSaveStatus('idle'), 2000)
            }
        } catch (err) {
            console.error('Auto-save error:', err)
            setAutoSaveStatus('error')
            if (shouldUpdateAI) {
                aiUpdateStatus.setUpdateError('자동 저장 중 오류가 발생했습니다.')
            }
            setTimeout(() => setAutoSaveStatus('idle'), 3000)
        }
    }, [note.id, formData, hasChanges, initialData.content, aiUpdateStatus])

    const handleSubmit = useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setIsLoading(true)
        setError(null)

        try {
            const formDataObj = new FormData()
            formDataObj.append('title', formData.title)
            formDataObj.append('content', formData.content)

            const result = await updateNote(note.id, formDataObj)

            if (result?.error) {
                setError(result.error)
                setIsLoading(false)
            }
            // 성공 시 redirect가 Server Action에서 처리됨
        } catch (err) {
            console.error('Note update error:', err)
            setError('예상치 못한 오류가 발생했습니다. 다시 시도해주세요.')
            setIsLoading(false)
        }
    }, [formData, note.id])

    const handleCancel = useCallback(() => {
        if (hasChanges) {
            setShowCancelDialog(true)
        } else {
            router.push(`/notes/${note.id}`)
        }
    }, [hasChanges, note.id, router])

    const handleConfirmCancel = () => {
        router.push(`/notes/${note.id}`)
    }

    // 5초 자동 저장
    useEffect(() => {
        if (!hasChanges) return

        const timer = setTimeout(performAutoSave, 5000)
        return () => clearTimeout(timer)
    }, [hasChanges, performAutoSave])

    // 키보드 단축키 - useCallback으로 정의된 함수들을 의존성으로 사용
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault()
                // 현재 formData를 사용해서 저장
                const data = new FormData()
                data.append('title', formData.title || '')
                data.append('content', formData.content || '')
                
                setIsLoading(true)
                updateNote(note.id, data).then((result) => {
                    setIsLoading(false)
                    if (result?.error) {
                        setError(result.error)
                    }
                    // 성공 시 자동으로 redirect됨
                }).catch(() => {
                    setIsLoading(false)
                    setError('저장 중 오류가 발생했습니다.')
                })
            }
            if (e.key === 'Escape') {
                handleCancel()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [handleCancel, note.id, formData.title, formData.content])

    const getAutoSaveIcon = () => {
        switch (autoSaveStatus) {
            case 'saving':
                return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
            case 'saved':
                return <Check className="w-4 h-4 text-green-500" />
            case 'error':
                return <AlertCircle className="w-4 h-4 text-red-500" />
            default:
                return null
        }
    }

    const getAutoSaveText = () => {
        switch (autoSaveStatus) {
            case 'saving':
                return '저장 중...'
            case 'saved':
                return '저장됨'
            case 'error':
                return '저장 실패'
            default:
                return hasChanges ? '변경사항 있음' : '저장됨'
        }
    }

    return (
        <>
            <Card className="shadow-sm">
                <CardHeader>
                    <CardTitle>노트 편집</CardTitle>
                    <CardDescription>
                        노트의 제목과 내용을 수정할 수 있습니다. 변경사항은 자동으로 저장됩니다.
                    </CardDescription>
                    
                    {/* 자동 저장 상태 표시 */}
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        {getAutoSaveIcon()}
                        <span>{getAutoSaveText()}</span>
                        {hasChanges && autoSaveStatus === 'idle' && (
                            <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                <span>5초 후 자동 저장</span>
                            </div>
                        )}
                    </div>
                </CardHeader>
                
                <CardContent>
                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                            <p className="text-sm text-red-600">{error}</p>
                        </div>
                    )}

                    {/* AI 업데이트 상태 표시 */}
                    <AIUpdateStatus
                        isUpdating={aiUpdateStatus.isUpdating}
                        summaryUpdated={aiUpdateStatus.summaryUpdated}
                        tagsUpdated={aiUpdateStatus.tagsUpdated}
                        error={aiUpdateStatus.error}
                    />

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">제목 (최대 200자)</Label>
                            <Input
                                id="title"
                                name="title"
                                placeholder="노트 제목을 입력하세요..."
                                value={formData.title}
                                onChange={e => handleInputChange('title', e.target.value)}
                                disabled={isLoading}
                                maxLength={200}
                                className="font-medium"
                            />
                            <p className="text-xs text-gray-500">
                                {formData.title.length}/200자
                            </p>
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
                                rows={15}
                                className="resize-y"
                            />
                        </div>

                        <div className="flex justify-between items-center pt-4">
                            <div className="text-sm text-gray-500">
                                <strong>단축키:</strong> Ctrl+S 저장, Esc 취소
                            </div>
                            
                            <div className="flex space-x-2">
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
                        </div>
                    </form>
                </CardContent>
            </Card>

            {/* 취소 확인 다이얼로그 */}
            <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>변경사항을 저장하지 않고 나가시겠습니까?</DialogTitle>
                        <DialogDescription>
                            저장하지 않은 변경사항은 모두 사라집니다. 계속하시겠습니까?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setShowCancelDialog(false)}
                        >
                            계속 편집
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleConfirmCancel}
                        >
                            나가기
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}
