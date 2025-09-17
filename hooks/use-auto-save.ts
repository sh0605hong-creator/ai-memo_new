// hooks/use-auto-save.ts
// 노트 작성 중 자동 임시 저장을 위한 커스텀 훅
// debounce와 beforeunload 이벤트를 활용한 안전한 임시 저장
// 관련 파일: lib/utils/draft-storage.ts, components/notes/note-form.tsx

import { useEffect, useCallback, useRef, useState } from 'react'
import { saveDraft, clearDraft } from '@/lib/utils/draft-storage'

export interface UseAutoSaveOptions {
  userId: string
  interval?: number // milliseconds, default: 3000
  enableBeforeUnload?: boolean // default: true
}

export interface UseAutoSaveReturn {
  saveStatus: 'idle' | 'saving' | 'saved' | 'error'
  forceSave: () => void
  clearDraftData: () => void
}

export function useAutoSave(
  title: string,
  content: string,
  options: UseAutoSaveOptions
): UseAutoSaveReturn {
  const { userId, interval = 3000, enableBeforeUnload = true } = options
  
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isInitialMount = useRef(true)

  // 임시 저장 실행 함수
  const performSave = useCallback(() => {
    // 제목과 본문이 모두 비어있으면 저장하지 않음
    if (!title.trim() && !content.trim()) {
      setSaveStatus('idle')
      return
    }

    setSaveStatus('saving')
    
    try {
      const success = saveDraft(userId, title, content)
      if (success) {
        setSaveStatus('saved')
        // 2초 후 상태를 idle로 변경
        setTimeout(() => setSaveStatus('idle'), 2000)
      } else {
        setSaveStatus('error')
        setTimeout(() => setSaveStatus('idle'), 3000)
      }
    } catch (error) {
      console.error('Auto-save error:', error)
      setSaveStatus('error')
      setTimeout(() => setSaveStatus('idle'), 3000)
    }
  }, [userId, title, content])

  // 강제 저장 함수
  const forceSave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    performSave()
  }, [performSave])

  // 임시 저장 데이터 삭제 함수
  const clearDraftData = useCallback(() => {
    clearDraft(userId)
    setSaveStatus('idle')
  }, [userId])

  // debounced 자동 저장
  useEffect(() => {
    // 첫 마운트 시에는 자동 저장하지 않음
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }

    // 기존 타이머 클리어
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    // 새 타이머 설정
    timeoutRef.current = setTimeout(() => {
      performSave()
    }, interval)

    // 클린업
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [title, content, interval, performSave])

  // beforeunload 이벤트 처리
  useEffect(() => {
    if (!enableBeforeUnload) {
      return
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      // 제목이나 본문이 있으면 임시 저장
      if (title.trim() || content.trim()) {
        saveDraft(userId, title, content)
        
        // 사용자에게 경고 메시지 표시
        event.preventDefault()
        event.returnValue = '작성 중인 내용이 있습니다. 페이지를 떠나시겠습니까?'
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [userId, title, content, enableBeforeUnload])

  // 컴포넌트 언마운트 시 타이머 정리
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return {
    saveStatus,
    forceSave,
    clearDraftData
  }
}
