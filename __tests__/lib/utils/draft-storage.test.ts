// __tests__/lib/utils/draft-storage.test.ts
// 임시 저장 유틸리티 함수들의 단위 테스트
// localStorage mock을 사용한 저장/로드/삭제 기능 검증
// 관련 파일: lib/utils/draft-storage.ts

import {
  saveDraft,
  loadDraft,
  clearDraft,
  hasDraft,
  cleanupExpiredDrafts
} from '@/lib/utils/draft-storage'

// localStorage mock
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn()
}

// window mock
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
})

describe('draft-storage', () => {
  const testUserId = 'test-user-123'
  const testTitle = '테스트 제목'
  const testContent = '테스트 내용입니다.'

  beforeEach(() => {
    jest.clearAllMocks()
    localStorageMock.getItem.mockReturnValue(null)
  })

  describe('saveDraft', () => {
    it('임시 저장 데이터를 올바르게 저장해야 한다', () => {
      const result = saveDraft(testUserId, testTitle, testContent)

      expect(result).toBe(true)
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        `memo_draft_${testUserId}`,
        expect.stringContaining(testTitle)
      )
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        `memo_draft_${testUserId}`,
        expect.stringContaining(testContent)
      )
    })

    it('localStorage 에러 시 false를 반환해야 한다', () => {
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Storage error')
      })

      const result = saveDraft(testUserId, testTitle, testContent)

      expect(result).toBe(false)
    })
  })

  describe('loadDraft', () => {
    it('저장된 임시 데이터를 올바르게 로드해야 한다', () => {
      const mockDraftData = {
        title: testTitle,
        content: testContent,
        timestamp: Date.now(),
        userId: testUserId
      }

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockDraftData))

      const result = loadDraft(testUserId)

      expect(result).toEqual(mockDraftData)
      expect(localStorageMock.getItem).toHaveBeenCalledWith(`memo_draft_${testUserId}`)
    })

    it('만료된 데이터는 삭제하고 null을 반환해야 한다', () => {
      const expiredData = {
        title: testTitle,
        content: testContent,
        timestamp: Date.now() - (25 * 60 * 60 * 1000), // 25시간 전
        userId: testUserId
      }

      localStorageMock.getItem.mockReturnValue(JSON.stringify(expiredData))

      const result = loadDraft(testUserId)

      expect(result).toBeNull()
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(`memo_draft_${testUserId}`)
    })

    it('잘못된 사용자 ID 데이터는 삭제하고 null을 반환해야 한다', () => {
      const wrongUserData = {
        title: testTitle,
        content: testContent,
        timestamp: Date.now(),
        userId: 'wrong-user-id'
      }

      localStorageMock.getItem.mockReturnValue(JSON.stringify(wrongUserData))

      const result = loadDraft(testUserId)

      expect(result).toBeNull()
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(`memo_draft_${testUserId}`)
    })

    it('존재하지 않는 데이터에 대해 null을 반환해야 한다', () => {
      localStorageMock.getItem.mockReturnValue(null)

      const result = loadDraft(testUserId)

      expect(result).toBeNull()
    })

    it('파싱 에러 시 데이터를 삭제하고 null을 반환해야 한다', () => {
      localStorageMock.getItem.mockReturnValue('invalid-json')

      const result = loadDraft(testUserId)

      expect(result).toBeNull()
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(`memo_draft_${testUserId}`)
    })
  })

  describe('clearDraft', () => {
    it('임시 저장 데이터를 삭제해야 한다', () => {
      const result = clearDraft(testUserId)

      expect(result).toBe(true)
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(`memo_draft_${testUserId}`)
    })

    it('localStorage 에러 시 false를 반환해야 한다', () => {
      localStorageMock.removeItem.mockImplementation(() => {
        throw new Error('Storage error')
      })

      const result = clearDraft(testUserId)

      expect(result).toBe(false)
    })
  })

  describe('hasDraft', () => {
    it('유효한 임시 저장 데이터가 있으면 true를 반환해야 한다', () => {
      const mockDraftData = {
        title: testTitle,
        content: testContent,
        timestamp: Date.now(),
        userId: testUserId
      }

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockDraftData))

      const result = hasDraft(testUserId)

      expect(result).toBe(true)
    })

    it('빈 내용이면 false를 반환해야 한다', () => {
      const emptyDraftData = {
        title: '',
        content: '   ',
        timestamp: Date.now(),
        userId: testUserId
      }

      localStorageMock.getItem.mockReturnValue(JSON.stringify(emptyDraftData))

      const result = hasDraft(testUserId)

      expect(result).toBe(false)
    })

    it('임시 저장 데이터가 없으면 false를 반환해야 한다', () => {
      localStorageMock.getItem.mockReturnValue(null)

      const result = hasDraft(testUserId)

      expect(result).toBe(false)
    })
  })

  describe('cleanupExpiredDrafts', () => {
    it('만료된 임시 저장 데이터들을 정리해야 한다', () => {
      const validData = {
        title: '유효한 데이터',
        content: '내용',
        timestamp: Date.now(),
        userId: testUserId
      }

      const expiredData = {
        title: '만료된 데이터',
        content: '내용',
        timestamp: Date.now() - (25 * 60 * 60 * 1000),
        userId: testUserId
      }

      // localStorage.length와 key() mock 설정
      localStorageMock.length = 3
      localStorageMock.key
        .mockReturnValueOnce('memo_draft_user1')
        .mockReturnValueOnce('memo_draft_user2')
        .mockReturnValueOnce('other_key')

      localStorageMock.getItem
        .mockReturnValueOnce(JSON.stringify(validData))
        .mockReturnValueOnce(JSON.stringify(expiredData))

      cleanupExpiredDrafts()

      expect(localStorageMock.removeItem).toHaveBeenCalledWith('memo_draft_user2')
      expect(localStorageMock.removeItem).not.toHaveBeenCalledWith('memo_draft_user1')
    })
  })
})
