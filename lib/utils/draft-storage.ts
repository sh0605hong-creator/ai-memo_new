// lib/utils/draft-storage.ts
// 노트 임시 저장을 위한 localStorage 유틸리티 함수들
// 사용자별 임시 저장 데이터 관리 및 만료 처리
// 관련 파일: components/notes/note-form.tsx, hooks/use-auto-save.ts

export interface DraftData {
  title: string
  content: string
  timestamp: number
  userId: string
}

const DRAFT_KEY_PREFIX = 'memo_draft_'
const DRAFT_EXPIRY_TIME = 24 * 60 * 60 * 1000 // 24시간

/**
 * 사용자별 임시 저장 키 생성
 */
function getDraftKey(userId: string): string {
  return `${DRAFT_KEY_PREFIX}${userId}`
}

/**
 * 임시 저장 데이터 저장
 */
export function saveDraft(userId: string, title: string, content: string): boolean {
  if (!isLocalStorageAvailable()) {
    return false
  }

  try {
    const draftData: DraftData = {
      title,
      content,
      timestamp: Date.now(),
      userId
    }

    const key = getDraftKey(userId)
    localStorage.setItem(key, JSON.stringify(draftData))
    return true
  } catch (error) {
    console.error('Failed to save draft:', error)
    return false
  }
}

/**
 * 임시 저장 데이터 로드
 */
export function loadDraft(userId: string): DraftData | null {
  if (!isLocalStorageAvailable()) {
    return null
  }

  try {
    const key = getDraftKey(userId)
    const stored = localStorage.getItem(key)
    
    if (!stored) {
      return null
    }

    const draftData: DraftData = JSON.parse(stored)

    // 만료 시간 확인
    if (Date.now() - draftData.timestamp > DRAFT_EXPIRY_TIME) {
      clearDraft(userId)
      return null
    }

    // 사용자 ID 검증
    if (draftData.userId !== userId) {
      clearDraft(userId)
      return null
    }

    return draftData
  } catch (error) {
    console.error('Failed to load draft:', error)
    clearDraft(userId)
    return null
  }
}

/**
 * 임시 저장 데이터 삭제
 */
export function clearDraft(userId: string): boolean {
  if (!isLocalStorageAvailable()) {
    return false
  }

  try {
    const key = getDraftKey(userId)
    localStorage.removeItem(key)
    return true
  } catch (error) {
    console.error('Failed to clear draft:', error)
    return false
  }
}

/**
 * 임시 저장 데이터 존재 여부 확인
 */
export function hasDraft(userId: string): boolean {
  const draft = loadDraft(userId)
  if (!draft) {
    return false
  }

  // 빈 내용인 경우 드래프트가 없는 것으로 간주
  return !!(draft.title.trim() || draft.content.trim())
}

/**
 * localStorage 사용 가능 여부 확인
 */
function isLocalStorageAvailable(): boolean {
  try {
    if (typeof window === 'undefined') {
      return false
    }

    const test = '__localStorage_test__'
    localStorage.setItem(test, 'test')
    localStorage.removeItem(test)
    return true
  } catch {
    return false
  }
}

/**
 * 만료된 임시 저장 데이터 정리
 */
export function cleanupExpiredDrafts(): void {
  if (!isLocalStorageAvailable()) {
    return
  }

  try {
    const keysToRemove: string[] = []
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith(DRAFT_KEY_PREFIX)) {
        try {
          const stored = localStorage.getItem(key)
          if (stored) {
            const draftData: DraftData = JSON.parse(stored)
            if (Date.now() - draftData.timestamp > DRAFT_EXPIRY_TIME) {
              keysToRemove.push(key)
            }
          }
        } catch {
          // 파싱 실패한 데이터도 삭제
          keysToRemove.push(key)
        }
      }
    }

    keysToRemove.forEach(key => localStorage.removeItem(key))
  } catch (error) {
    console.error('Failed to cleanup expired drafts:', error)
  }
}
