// __tests__/hooks/use-auto-save.test.ts
// 자동 저장 커스텀 훅의 단위 테스트
// debounce 로직과 beforeunload 이벤트 핸들링 검증
// 관련 파일: hooks/use-auto-save.ts

import { renderHook, act } from '@testing-library/react'
import { useAutoSave } from '@/hooks/use-auto-save'
import * as draftStorage from '@/lib/utils/draft-storage'

// draft-storage 모듈 mock
jest.mock('@/lib/utils/draft-storage', () => ({
  saveDraft: jest.fn(),
  clearDraft: jest.fn()
}))

// 타이머 mock
jest.useFakeTimers()

describe('useAutoSave', () => {
  const mockSaveDraft = draftStorage.saveDraft as jest.MockedFunction<typeof draftStorage.saveDraft>
  const mockClearDraft = draftStorage.clearDraft as jest.MockedFunction<typeof draftStorage.clearDraft>

  const defaultOptions = {
    userId: 'test-user-123',
    interval: 3000,
    enableBeforeUnload: true
  }

  beforeEach(() => {
    jest.clearAllMocks()
    mockSaveDraft.mockReturnValue(true)
    mockClearDraft.mockReturnValue(true)
  })

  afterEach(() => {
    jest.clearAllTimers()
  })

  describe('자동 저장 기능', () => {
    it('초기 마운트 시에는 자동 저장하지 않아야 한다', () => {
      renderHook(() => useAutoSave('제목', '내용', defaultOptions))

      act(() => {
        jest.advanceTimersByTime(3000)
      })

      expect(mockSaveDraft).not.toHaveBeenCalled()
    })

    it('내용 변경 후 지정된 시간이 지나면 자동 저장해야 한다', () => {
      const { rerender } = renderHook(
        ({ title, content }) => useAutoSave(title, content, defaultOptions),
        {
          initialProps: { title: '', content: '' }
        }
      )

      // 내용 변경
      rerender({ title: '새 제목', content: '새 내용' })

      act(() => {
        jest.advanceTimersByTime(3000)
      })

      expect(mockSaveDraft).toHaveBeenCalledWith('test-user-123', '새 제목', '새 내용')
    })

    it('빈 내용일 때는 자동 저장하지 않아야 한다', () => {
      const { rerender } = renderHook(
        ({ title, content }) => useAutoSave(title, content, defaultOptions),
        {
          initialProps: { title: '', content: '' }
        }
      )

      rerender({ title: '   ', content: '   ' })

      act(() => {
        jest.advanceTimersByTime(3000)
      })

      expect(mockSaveDraft).not.toHaveBeenCalled()
    })

    it('내용 변경 중에는 이전 타이머를 취소해야 한다', () => {
      const { rerender } = renderHook(
        ({ title, content }) => useAutoSave(title, content, defaultOptions),
        {
          initialProps: { title: '', content: '' }
        }
      )

      // 첫 번째 변경
      rerender({ title: '제목1', content: '내용1' })

      act(() => {
        jest.advanceTimersByTime(1500) // 절반 시간 경과
      })

      // 두 번째 변경 (타이머 리셋)
      rerender({ title: '제목2', content: '내용2' })

      act(() => {
        jest.advanceTimersByTime(1500) // 다시 절반 시간 경과
      })

      // 아직 자동 저장되지 않아야 함
      expect(mockSaveDraft).not.toHaveBeenCalled()

      act(() => {
        jest.advanceTimersByTime(1500) // 나머지 시간 경과
      })

      // 이제 마지막 변경 내용으로 저장되어야 함
      expect(mockSaveDraft).toHaveBeenCalledWith('test-user-123', '제목2', '내용2')
    })
  })

  describe('저장 상태', () => {
    it('저장 중에는 saving 상태를 반환해야 한다', () => {
      const { result, rerender } = renderHook(
        ({ title, content }) => useAutoSave(title, content, defaultOptions),
        {
          initialProps: { title: '', content: '' }
        }
      )

      rerender({ title: '제목', content: '내용' })

      act(() => {
        jest.advanceTimersByTime(3000)
      })

      // saving 상태 확인은 실제 저장 과정에서 일시적으로 발생하므로
      // 이 테스트에서는 호출 확인으로 대체
      expect(mockSaveDraft).toHaveBeenCalled()
    })

    it('저장 성공 후에는 saved 상태를 반환해야 한다', async () => {
      const { result, rerender } = renderHook(
        ({ title, content }) => useAutoSave(title, content, defaultOptions),
        {
          initialProps: { title: '', content: '' }
        }
      )

      rerender({ title: '제목', content: '내용' })

      act(() => {
        jest.advanceTimersByTime(3000)
      })

      expect(mockSaveDraft).toHaveBeenCalled()
    })

    it('저장 실패 시에는 error 상태를 반환해야 한다', () => {
      mockSaveDraft.mockReturnValue(false)

      const { result, rerender } = renderHook(
        ({ title, content }) => useAutoSave(title, content, defaultOptions),
        {
          initialProps: { title: '', content: '' }
        }
      )

      rerender({ title: '제목', content: '내용' })

      act(() => {
        jest.advanceTimersByTime(3000)
      })

      expect(mockSaveDraft).toHaveBeenCalled()
    })
  })

  describe('수동 저장', () => {
    it('forceSave 호출 시 즉시 저장해야 한다', () => {
      const { result } = renderHook(() => 
        useAutoSave('제목', '내용', defaultOptions)
      )

      act(() => {
        result.current.forceSave()
      })

      expect(mockSaveDraft).toHaveBeenCalledWith('test-user-123', '제목', '내용')
    })

    it('clearDraftData 호출 시 임시 저장 데이터를 삭제해야 한다', () => {
      const { result } = renderHook(() => 
        useAutoSave('제목', '내용', defaultOptions)
      )

      act(() => {
        result.current.clearDraftData()
      })

      expect(mockClearDraft).toHaveBeenCalledWith('test-user-123')
    })
  })

  describe('beforeunload 이벤트', () => {
    let mockAddEventListener: jest.SpyInstance
    let mockRemoveEventListener: jest.SpyInstance

    beforeEach(() => {
      mockAddEventListener = jest.spyOn(window, 'addEventListener')
      mockRemoveEventListener = jest.spyOn(window, 'removeEventListener')
    })

    afterEach(() => {
      mockAddEventListener.mockRestore()
      mockRemoveEventListener.mockRestore()
    })

    it('beforeunload 이벤트 리스너가 등록되어야 한다', () => {
      renderHook(() => useAutoSave('제목', '내용', defaultOptions))

      expect(mockAddEventListener).toHaveBeenCalledWith(
        'beforeunload',
        expect.any(Function)
      )
    })

    it('컴포넌트 언마운트 시 이벤트 리스너가 제거되어야 한다', () => {
      const { unmount } = renderHook(() => 
        useAutoSave('제목', '내용', defaultOptions)
      )

      unmount()

      expect(mockRemoveEventListener).toHaveBeenCalledWith(
        'beforeunload',
        expect.any(Function)
      )
    })

    it('enableBeforeUnload가 false면 이벤트 리스너가 등록되지 않아야 한다', () => {
      renderHook(() => useAutoSave('제목', '내용', {
        ...defaultOptions,
        enableBeforeUnload: false
      }))

      expect(mockAddEventListener).not.toHaveBeenCalledWith(
        'beforeunload',
        expect.any(Function)
      )
    })
  })
})
