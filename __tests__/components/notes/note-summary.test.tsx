// __tests__/components/notes/note-summary.test.tsx
// NoteSummary 컴포넌트 단위 테스트
// 요약 표시, 로딩 상태, 빈 상태 렌더링 테스트
// React Testing Library를 사용한 컴포넌트 상호작용 테스트

import { describe, it, expect } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { NoteSummary } from '@/components/notes/note-summary'

describe('NoteSummary Component', () => {
  const mockSummary = {
    id: 'summary-123',
    content: [
      '첫 번째 요약 포인트입니다.',
      '두 번째 중요한 내용입니다.',
      '세 번째 핵심 사항입니다.'
    ],
    model: 'gemini-2.0-flash-001',
    createdAt: new Date('2024-01-01T12:00:00Z')
  }

  describe('렌더링 상태', () => {
    it('should render loading state correctly', () => {
      render(<NoteSummary summary={null} isLoading={true} />)
      
      expect(screen.getByText('AI 요약')).toBeInTheDocument()
      expect(screen.getByText('AI 요약').closest('div')).toHaveClass('flex', 'items-center', 'gap-2')
      
      // 로딩 애니메이션 확인
      const loadingElements = screen.getAllByRole('generic')
      const animatedElements = loadingElements.filter(el => 
        el.className.includes('animate-pulse')
      )
      expect(animatedElements.length).toBeGreaterThan(0)
    })

    it('should render empty state when no summary', () => {
      render(<NoteSummary summary={null} isLoading={false} />)
      
      expect(screen.getByText('AI 요약')).toBeInTheDocument()
      expect(screen.getByText('아직 요약이 생성되지 않았습니다.')).toBeInTheDocument()
    })

    it('should render summary content correctly', () => {
      render(<NoteSummary summary={mockSummary} isLoading={false} />)
      
      // 제목 확인
      expect(screen.getByText('AI 요약')).toBeInTheDocument()
      
      // 요약 내용 확인
      expect(screen.getByText('첫 번째 요약 포인트입니다.')).toBeInTheDocument()
      expect(screen.getByText('두 번째 중요한 내용입니다.')).toBeInTheDocument()
      expect(screen.getByText('세 번째 핵심 사항입니다.')).toBeInTheDocument()
      
      // 모델 정보 확인
      expect(screen.getByText('gemini-2.0-flash-001로 생성됨')).toBeInTheDocument()
    })
  })

  describe('날짜 표시', () => {
    it('should display creation date correctly', () => {
      render(<NoteSummary summary={mockSummary} isLoading={false} />)
      
      // 날짜가 표시되는지 확인 (정확한 포맷은 로케일에 따라 다를 수 있음)
      const dateElement = screen.getByText(/2024/)
      expect(dateElement).toBeInTheDocument()
    })
  })

  describe('스타일링', () => {
    it('should apply correct styling classes', () => {
      render(<NoteSummary summary={mockSummary} isLoading={false} />)
      
      // 카드 컨테이너 확인
      const cardElement = screen.getByText('AI 요약').closest('.border')
      expect(cardElement).toHaveClass('w-full')
      
      // 불릿 포인트 스타일 확인
      const bulletPoints = screen.getAllByText(/포인트|내용|사항/)
      bulletPoints.forEach(point => {
        const container = point.closest('.flex')
        expect(container).toHaveClass('items-start', 'gap-3')
      })
    })

    it('should show purple accent color for sparkles icon', () => {
      render(<NoteSummary summary={mockSummary} isLoading={false} />)
      
      // Sparkles 아이콘의 색상 클래스 확인
      const sparklesIcon = screen.getByText('AI 요약').previousElementSibling
      expect(sparklesIcon).toHaveClass('text-purple-600')
    })
  })

  describe('접근성', () => {
    it('should have proper heading structure', () => {
      render(<NoteSummary summary={mockSummary} isLoading={false} />)
      
      // AI 요약 제목이 적절한 헤딩 레벨을 가지는지 확인
      const heading = screen.getByText('AI 요약')
      expect(heading.tagName).toBe('H3') // CardTitle의 기본 태그
    })

    it('should have readable text content', () => {
      render(<NoteSummary summary={mockSummary} isLoading={false} />)
      
      // 텍스트 콘텐츠가 적절한 대비를 가지는지 확인
      const contentElements = screen.getAllByText(/포인트|내용|사항/)
      contentElements.forEach(element => {
        expect(element).toHaveClass('text-gray-700')
      })
    })
  })

  describe('반응형 디자인', () => {
    it('should have responsive layout classes', () => {
      render(<NoteSummary summary={mockSummary} isLoading={false} />)
      
      // 카드가 전체 너비를 차지하는지 확인
      const cardElement = screen.getByText('AI 요약').closest('.w-full')
      expect(cardElement).toBeInTheDocument()
    })
  })
})
