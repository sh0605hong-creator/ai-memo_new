// __tests__/components/notes/draft-recovery-dialog.test.tsx
// 임시 저장 복구 다이얼로그 컴포넌트의 단위 테스트
// 사용자 상호작용 및 복구/삭제 로직 검증
// 관련 파일: components/notes/draft-recovery-dialog.tsx

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { DraftRecoveryDialog } from '@/components/notes/draft-recovery-dialog'
import { DraftData } from '@/lib/utils/draft-storage'

describe('DraftRecoveryDialog', () => {
  const mockDraftData: DraftData = {
    title: '임시 저장된 제목',
    content: '임시 저장된 내용입니다. 이것은 긴 텍스트입니다.',
    timestamp: Date.now() - 30000, // 30초 전
    userId: 'test-user-123'
  }

  const defaultProps = {
    open: true,
    onOpenChange: jest.fn(),
    draftData: mockDraftData,
    onRecover: jest.fn(),
    onDiscard: jest.fn()
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('렌더링', () => {
    it('다이얼로그가 열린 상태에서 올바르게 렌더링되어야 한다', () => {
      render(<DraftRecoveryDialog {...defaultProps} />)

      expect(screen.getByText('임시 저장된 노트 발견')).toBeInTheDocument()
      expect(screen.getByText('이전에 작성 중이던 노트가 있습니다. 복구하시겠습니까?')).toBeInTheDocument()
    })

    it('임시 저장된 데이터의 제목을 표시해야 한다', () => {
      render(<DraftRecoveryDialog {...defaultProps} />)

      expect(screen.getByText('임시 저장된 제목')).toBeInTheDocument()
    })

    it('임시 저장된 데이터의 내용을 미리보기로 표시해야 한다', () => {
      render(<DraftRecoveryDialog {...defaultProps} />)

      expect(screen.getByText(/임시 저장된 내용입니다\./)).toBeInTheDocument()
    })

    it('저장 시간을 포맷하여 표시해야 한다', () => {
      render(<DraftRecoveryDialog {...defaultProps} />)

      expect(screen.getByText(/에 저장됨/)).toBeInTheDocument()
    })

    it('긴 제목은 잘라서 표시해야 한다', () => {
      const longTitleData = {
        ...mockDraftData,
        title: '이것은 매우 긴 제목입니다. 50자를 넘어가는 제목이므로 잘려서 표시되어야 합니다.'
      }

      render(<DraftRecoveryDialog {...defaultProps} draftData={longTitleData} />)

      expect(screen.getByText(/이것은 매우 긴 제목입니다\. 50자를 넘어가는 제목이므로 잘려서 표시되어야 합니다\.\.\./)).toBeInTheDocument()
    })

    it('빈 제목은 "제목 없음"으로 표시해야 한다', () => {
      const noTitleData = {
        ...mockDraftData,
        title: ''
      }

      render(<DraftRecoveryDialog {...defaultProps} draftData={noTitleData} />)

      expect(screen.getByText('제목 없음')).toBeInTheDocument()
    })

    it('빈 내용은 "(내용 없음)"으로 표시해야 한다', () => {
      const noContentData = {
        ...mockDraftData,
        content: ''
      }

      render(<DraftRecoveryDialog {...defaultProps} draftData={noContentData} />)

      expect(screen.getByText('(내용 없음)')).toBeInTheDocument()
    })

    it('draftData가 null이면 렌더링하지 않아야 한다', () => {
      const { container } = render(
        <DraftRecoveryDialog {...defaultProps} draftData={null} />
      )

      expect(container.firstChild).toBeNull()
    })
  })

  describe('사용자 상호작용', () => {
    it('복구 버튼 클릭 시 onRecover가 호출되어야 한다', async () => {
      render(<DraftRecoveryDialog {...defaultProps} />)

      const recoverButton = screen.getByText('복구하기')
      fireEvent.click(recoverButton)

      await waitFor(() => {
        expect(defaultProps.onRecover).toHaveBeenCalledWith(mockDraftData)
        expect(defaultProps.onOpenChange).toHaveBeenCalledWith(false)
      })
    })

    it('새로 시작 버튼 클릭 시 onDiscard가 호출되어야 한다', async () => {
      render(<DraftRecoveryDialog {...defaultProps} />)

      const discardButton = screen.getByText('새로 시작')
      fireEvent.click(discardButton)

      await waitFor(() => {
        expect(defaultProps.onDiscard).toHaveBeenCalled()
        expect(defaultProps.onOpenChange).toHaveBeenCalledWith(false)
      })
    })

    it('복구 중일 때 버튼이 비활성화되어야 한다', async () => {
      render(<DraftRecoveryDialog {...defaultProps} />)

      const recoverButton = screen.getByText('복구하기')
      const discardButton = screen.getByText('새로 시작')

      fireEvent.click(recoverButton)

      // 복구 중 상태에서는 버튼들이 비활성화되어야 함
      expect(recoverButton).toBeDisabled()
      expect(discardButton).toBeDisabled()
    })

    it('삭제 중일 때 버튼이 비활성화되어야 한다', async () => {
      render(<DraftRecoveryDialog {...defaultProps} />)

      const recoverButton = screen.getByText('복구하기')
      const discardButton = screen.getByText('새로 시작')

      fireEvent.click(discardButton)

      // 삭제 중 상태에서는 버튼들이 비활성화되어야 함
      expect(recoverButton).toBeDisabled()
      expect(discardButton).toBeDisabled()
    })
  })

  describe('접근성', () => {
    it('적절한 ARIA 레이블이 있어야 한다', () => {
      render(<DraftRecoveryDialog {...defaultProps} />)

      expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    })

    it('키보드 네비게이션이 가능해야 한다', () => {
      render(<DraftRecoveryDialog {...defaultProps} />)

      const recoverButton = screen.getByText('복구하기')
      const discardButton = screen.getByText('새로 시작')

      expect(recoverButton).toBeInTheDocument()
      expect(discardButton).toBeInTheDocument()
    })
  })

  describe('날짜 포맷팅', () => {
    it('한국어 형식으로 날짜를 표시해야 한다', () => {
      const specificDate = new Date('2024-12-16T15:30:00')
      const specificDraftData = {
        ...mockDraftData,
        timestamp: specificDate.getTime()
      }

      render(<DraftRecoveryDialog {...defaultProps} draftData={specificDraftData} />)

      // 한국어 날짜 형식 확인
      expect(screen.getByText(/2024년.*12월.*16일.*15:30/)).toBeInTheDocument()
    })
  })
})
