// __tests__/components/notes/note-list.test.tsx
// NoteList 컴포넌트 단위 테스트
// 노트 목록 표시 및 빈 상태 렌더링 로직 검증
// EmptyState 컴포넌트 통합 테스트 포함

import { render, screen } from '@testing-library/react'
import { NoteList } from '@/components/notes/note-list'
import { Note } from '@/lib/db/schema/notes'

// Mock next/navigation
jest.mock('next/navigation', () => ({
    useRouter: () => ({
        push: jest.fn(),
        replace: jest.fn(),
        back: jest.fn(),
        forward: jest.fn(),
        refresh: jest.fn(),
        prefetch: jest.fn(),
    }),
}))

const mockNotes: Note[] = [
    {
        id: '1',
        user_id: 'user1',
        title: 'Test Note 1',
        content: 'Content of test note 1',
        created_at: '2024-12-16T10:00:00Z',
        updated_at: '2024-12-16T10:00:00Z'
    },
    {
        id: '2',
        user_id: 'user1',
        title: 'Test Note 2',
        content: 'Content of test note 2',
        created_at: '2024-12-16T11:00:00Z',
        updated_at: '2024-12-16T11:00:00Z'
    }
]

describe('NoteList', () => {
    it('노트가 있을 때 그리드 레이아웃으로 노트 카드들을 렌더링한다', () => {
        render(<NoteList notes={mockNotes} isEmpty={false} />)
        
        // 그리드 컨테이너 확인
        const gridContainer = document.querySelector('.grid')
        expect(gridContainer).toBeInTheDocument()
        expect(gridContainer).toHaveClass('grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3')
        
        // 노트 제목들이 렌더링되었는지 확인
        expect(screen.getByText('Test Note 1')).toBeInTheDocument()
        expect(screen.getByText('Test Note 2')).toBeInTheDocument()
    })
    
    it('isEmpty가 true일 때 EmptyState를 렌더링한다', () => {
        render(<NoteList notes={[]} isEmpty={true} />)
        
        // EmptyState 메시지 확인
        expect(screen.getByText('아직 작성된 노트가 없습니다')).toBeInTheDocument()
        expect(screen.getByText(/AI가 자동으로 요약하고 태그를 생성해드립니다/)).toBeInTheDocument()
        
        // 액션 버튼 확인
        const createButton = screen.getByRole('link', { name: '첫 번째 노트 작성하기' })
        expect(createButton).toBeInTheDocument()
        expect(createButton).toHaveAttribute('href', '/notes/new')
    })
    
    it('노트 배열이 비어있어도 isEmpty가 false면 그리드를 렌더링한다', () => {
        render(<NoteList notes={[]} isEmpty={false} />)
        
        // 그리드 컨테이너는 렌더링되지만 비어있음
        const gridContainer = document.querySelector('.grid')
        expect(gridContainer).toBeInTheDocument()
        expect(gridContainer.children).toHaveLength(0)
        
        // EmptyState는 렌더링되지 않음
        expect(screen.queryByText('아직 작성된 노트가 없습니다')).not.toBeInTheDocument()
    })
    
    it('노트가 있어도 isEmpty가 true면 EmptyState를 렌더링한다', () => {
        render(<NoteList notes={mockNotes} isEmpty={true} />)
        
        // EmptyState가 우선적으로 렌더링
        expect(screen.getByText('아직 작성된 노트가 없습니다')).toBeInTheDocument()
        
        // 노트 카드들은 렌더링되지 않음
        expect(screen.queryByText('Test Note 1')).not.toBeInTheDocument()
        expect(screen.queryByText('Test Note 2')).not.toBeInTheDocument()
    })
    
    it('많은 수의 노트도 올바르게 렌더링한다', () => {
        const manyNotes: Note[] = Array.from({ length: 10 }, (_, i) => ({
            id: `note-${i}`,
            user_id: 'user1',
            title: `Note ${i + 1}`,
            content: `Content of note ${i + 1}`,
            created_at: '2024-12-16T10:00:00Z',
            updated_at: '2024-12-16T10:00:00Z'
        }))
        
        render(<NoteList notes={manyNotes} isEmpty={false} />)
        
        // 모든 노트 제목이 렌더링되었는지 확인
        manyNotes.forEach((note, i) => {
            expect(screen.getByText(`Note ${i + 1}`)).toBeInTheDocument()
        })
        
        // 그리드 레이아웃 클래스 확인
        const gridContainer = document.querySelector('.grid')
        expect(gridContainer).toHaveClass('gap-6')
    })
    
    it('컴포넌트 접근성이 올바르게 구현되어 있다', () => {
        render(<NoteList notes={[]} isEmpty={true} />)
        
        // 링크가 적절한 접근성 속성을 가지고 있는지 확인
        const createButton = screen.getByRole('link', { name: '첫 번째 노트 작성하기' })
        expect(createButton).toBeInTheDocument()
        
        // 제목과 설명이 적절한 의미 구조를 가지고 있는지 확인
        const heading = screen.getByText('아직 작성된 노트가 없습니다')
        expect(heading.tagName).toBe('H3')
    })
})
