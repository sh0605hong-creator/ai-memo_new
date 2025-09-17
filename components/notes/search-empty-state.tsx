// components/notes/search-empty-state.tsx
// 검색 결과가 없을 때 표시되는 빈 상태 컴포넌트
// 검색어 초기화 및 새 노트 작성 제안으로 사용자 가이드 제공
// EmptyState 공통 컴포넌트 활용한 일관된 UX

'use client'

import { EmptyState } from '@/components/ui/empty-state'
import { Button } from '@/components/ui/button'
import { Search, RotateCcw } from 'lucide-react'
import Link from 'next/link'

interface SearchEmptyStateProps {
    /**
     * 검색어
     */
    searchQuery: string
    
    /**
     * 검색 초기화 콜백
     */
    onClearSearch?: () => void
    
    /**
     * 새 노트 작성 링크 표시 여부
     */
    showCreateNote?: boolean
}

export function SearchEmptyState({ 
    searchQuery, 
    onClearSearch,
    showCreateNote = true 
}: SearchEmptyStateProps) {
    return (
        <EmptyState
            icon={Search}
            title={`"${searchQuery}"에 대한 검색 결과가 없습니다`}
            description="다른 키워드로 검색하거나 새로운 노트를 작성해보세요."
            action={{
                label: "검색 초기화",
                onClick: onClearSearch,
                variant: "outline"
            }}
            size="lg"
        >
            {showCreateNote && (
                <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={onClearSearch}>
                        <RotateCcw className="w-4 h-4 mr-2" />
                        다시 검색
                    </Button>
                    <Button asChild size="sm">
                        <Link href="/notes/new">새 노트 작성</Link>
                    </Button>
                </div>
            )}
        </EmptyState>
    )
}
