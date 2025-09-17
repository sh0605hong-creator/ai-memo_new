// __tests__/components/notes/note-tags.test.tsx
// NoteTags 컴포넌트의 단위 테스트
// 렌더링, 상태 표시, 사용자 상호작용 테스트
// 관련 파일: components/notes/note-tags.tsx

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { NoteTags } from '@/components/notes/note-tags'
import { NoteTag } from '@/lib/db/schema/notes'

// Mock Next.js Link
vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string; [key: string]: unknown }) => (
    <a href={href} {...props}>
      {children}
    </a>
  )
}))

describe('NoteTags', () => {
  const mockTags = [
    {
      id: '1',
      tag: '개발',
      model: 'gemini-2.0-flash-001',
      createdAt: new Date('2024-01-15T10:30:00Z')
    },
    {
      id: '2',
      tag: 'React',
      model: 'gemini-2.0-flash-001',
      createdAt: new Date('2024-01-15T10:30:00Z')
    },
    {
      id: '3',
      tag: 'TypeScript',
      model: 'gemini-2.0-flash-001',
      createdAt: new Date('2024-01-15T10:30:00Z')
    }
  ]

  it('should render loading state', () => {
    render(<NoteTags tags={[]} isLoading={true} />)
    
    expect(screen.getByText('AI 태그')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('AI 태그')
    
    // 로딩 스켈레톤 확인
    const skeletonElements = screen.getAllByRole('generic')
    expect(skeletonElements.some(el => el.className.includes('animate-pulse'))).toBe(true)
  })

  it('should render empty state when no tags', () => {
    render(<NoteTags tags={[]} isLoading={false} />)
    
    expect(screen.getByText('AI 태그')).toBeInTheDocument()
    expect(screen.getByText('아직 생성된 태그가 없습니다.')).toBeInTheDocument()
  })

  it('should render tags correctly', () => {
    render(<NoteTags tags={mockTags} isLoading={false} />)
    
    expect(screen.getByText('AI 태그')).toBeInTheDocument()
    
    // 태그들이 렌더링되는지 확인
    expect(screen.getByText('개발')).toBeInTheDocument()
    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.getByText('TypeScript')).toBeInTheDocument()
    
    // 태그들이 링크로 렌더링되는지 확인
    const tagLinks = screen.getAllByRole('link')
    expect(tagLinks).toHaveLength(3)
    
    // 각 태그 링크의 href 확인
    expect(tagLinks[0]).toHaveAttribute('href', '/notes?tag=%EA%B0%9C%EB%B0%9C')
    expect(tagLinks[1]).toHaveAttribute('href', '/notes?tag=React')
    expect(tagLinks[2]).toHaveAttribute('href', '/notes?tag=TypeScript')
  })

  it('should display creation date and model info', () => {
    render(<NoteTags tags={mockTags} isLoading={false} />)
    
    // 날짜 형식 확인 (한국어 형식)
    expect(screen.getByText(/2024년 1월 15일/)).toBeInTheDocument()
    
    // 모델 정보 확인
    expect(screen.getByText('gemini-2.0-flash-001')).toBeInTheDocument()
  })

  it('should have correct CSS classes for tag links', () => {
    render(<NoteTags tags={mockTags} isLoading={false} />)
    
    const tagLinks = screen.getAllByRole('link')
    tagLinks.forEach(link => {
      expect(link).toHaveClass('inline-flex', 'items-center', 'px-3', 'py-1.5', 'rounded-full')
      expect(link).toHaveClass('text-xs', 'font-medium', 'bg-blue-100', 'text-blue-800')
      expect(link).toHaveClass('hover:bg-blue-200', 'transition-colors', 'duration-200')
    })
  })

  it('should handle single tag correctly', () => {
    const singleTag = [mockTags[0]]
    render(<NoteTags tags={singleTag} isLoading={false} />)
    
    expect(screen.getByText('개발')).toBeInTheDocument()
    expect(screen.queryByText('React')).not.toBeInTheDocument()
    expect(screen.queryByText('TypeScript')).not.toBeInTheDocument()
  })

  it('should handle undefined tags array', () => {
    render(<NoteTags tags={undefined as NoteTag[]} isLoading={false} />)
    
    expect(screen.getByText('아직 생성된 태그가 없습니다.')).toBeInTheDocument()
  })
})
