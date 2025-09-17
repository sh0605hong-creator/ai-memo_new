// __tests__/components/ui/empty-state.test.tsx
// EmptyState 컴포넌트 단위 테스트
// 다양한 props 조합과 사용자 상호작용 시나리오 검증
// React Testing Library 및 Jest 활용

import { render, screen, fireEvent } from '@testing-library/react'
import { EmptyState } from '@/components/ui/empty-state'
import { PenTool, Search } from 'lucide-react'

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

describe('EmptyState', () => {
    const mockOnClick = jest.fn()
    
    beforeEach(() => {
        mockOnClick.mockClear()
    })
    
    it('기본 구성 요소들이 올바르게 렌더링된다', () => {
        render(
            <EmptyState
                icon={PenTool}
                title="Test Title"
                description="Test description"
            />
        )
        
        expect(screen.getByText('Test Title')).toBeInTheDocument()
        expect(screen.getByText('Test description')).toBeInTheDocument()
        
        // 아이콘이 존재하는지 확인 (SVG 요소로 확인)
        const iconElement = document.querySelector('svg')
        expect(iconElement).toBeInTheDocument()
    })
    
    it('action prop이 있을 때 버튼이 표시된다', () => {
        render(
            <EmptyState
                icon={PenTool}
                title="Test Title"
                description="Test description"
                action={{
                    label: "Test Action",
                    onClick: mockOnClick
                }}
            />
        )
        
        const button = screen.getByRole('button', { name: 'Test Action' })
        expect(button).toBeInTheDocument()
    })
    
    it('버튼 클릭 시 onClick 콜백이 호출된다', () => {
        render(
            <EmptyState
                icon={PenTool}
                title="Test Title"
                description="Test description"
                action={{
                    label: "Test Action",
                    onClick: mockOnClick
                }}
            />
        )
        
        const button = screen.getByRole('button', { name: 'Test Action' })
        fireEvent.click(button)
        
        expect(mockOnClick).toHaveBeenCalledTimes(1)
    })
    
    it('href prop이 있을 때 링크가 생성된다', () => {
        render(
            <EmptyState
                icon={PenTool}
                title="Test Title"
                description="Test description"
                action={{
                    label: "Test Action",
                    href: "/test-link"
                }}
            />
        )
        
        const link = screen.getByRole('link')
        expect(link).toHaveAttribute('href', '/test-link')
        expect(link).toHaveTextContent('Test Action')
    })
    
    it('size prop에 따라 다른 클래스가 적용된다', () => {
        const { rerender } = render(
            <EmptyState
                icon={PenTool}
                title="Small Size"
                description="Test description"
                size="sm"
            />
        )
        
        // 작은 아이콘 확인
        let container = document.querySelector('.py-8')
        expect(container).toBeInTheDocument()
        
        rerender(
            <EmptyState
                icon={PenTool}
                title="Large Size"
                description="Test description"
                size="lg"
            />
        )
        
        // 큰 아이콘 확인
        container = document.querySelector('.py-20')
        expect(container).toBeInTheDocument()
    })
    
    it('withCard prop이 true일 때 Card로 래핑된다', () => {
        render(
            <EmptyState
                icon={PenTool}
                title="Card Test"
                description="Test description"
                withCard={true}
            />
        )
        
        // Card 컴포넌트의 기본 클래스 확인
        const cardElement = document.querySelector('.bg-gray-50\\/50')
        expect(cardElement).toBeInTheDocument()
    })
    
    it('children이 제공될 때 추가 콘텐츠가 렌더링된다', () => {
        render(
            <EmptyState
                icon={Search}
                title="Test Title"
                description="Test description"
            >
                <div data-testid="custom-content">Custom Content</div>
            </EmptyState>
        )
        
        expect(screen.getByTestId('custom-content')).toBeInTheDocument()
        expect(screen.getByText('Custom Content')).toBeInTheDocument()
    })
    
    it('button variant prop이 올바르게 적용된다', () => {
        render(
            <EmptyState
                icon={PenTool}
                title="Test Title"
                description="Test description"
                action={{
                    label: "Outline Button",
                    onClick: mockOnClick,
                    variant: "outline"
                }}
            />
        )
        
        const button = screen.getByRole('button', { name: 'Outline Button' })
        expect(button).toBeInTheDocument()
        // outline variant의 클래스가 적용되었는지 확인
        expect(button.className).toContain('border')
    })
    
    it('다양한 아이콘으로 렌더링된다', () => {
        const { rerender } = render(
            <EmptyState
                icon={PenTool}
                title="PenTool Icon"
                description="Test description"
            />
        )
        
        expect(screen.getByText('PenTool Icon')).toBeInTheDocument()
        
        rerender(
            <EmptyState
                icon={Search}
                title="Search Icon"
                description="Test description"
            />
        )
        
        expect(screen.getByText('Search Icon')).toBeInTheDocument()
    })
})
