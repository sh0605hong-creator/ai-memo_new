// components/notes/pagination.tsx
// 노트 목록의 페이지네이션 UI 컴포넌트
// 이전/다음 버튼과 페이지 번호를 제공하는 네비게이션
// URL 쿼리 파라미터를 활용한 페이지 이동

'use client'

import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'

interface PaginationProps {
    currentPage: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
}

export function Pagination({ currentPage, totalPages, hasNextPage, hasPrevPage }: PaginationProps) {
    const router = useRouter()
    const searchParams = useSearchParams()

    const navigateToPage = (page: number) => {
        const params = new URLSearchParams(searchParams.toString())
        
        if (page === 1) {
            params.delete('page')
        } else {
            params.set('page', page.toString())
        }
        
        const queryString = params.toString()
        const url = queryString ? `/notes?${queryString}` : '/notes'
        
        router.push(url)
    }

    // 표시할 페이지 번호들 계산
    const getPageNumbers = () => {
        const pages: number[] = []
        const maxVisible = 5 // 최대 5개 페이지 번호 표시
        
        if (totalPages <= maxVisible) {
            // 총 페이지가 5개 이하면 모두 표시
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i)
            }
        } else {
            // 현재 페이지 기준으로 앞뒤 2개씩 표시
            const start = Math.max(1, currentPage - 2)
            const end = Math.min(totalPages, currentPage + 2)
            
            for (let i = start; i <= end; i++) {
                pages.push(i)
            }
        }
        
        return pages
    }

    if (totalPages <= 1) {
        return null // 페이지가 1개 이하면 페이지네이션 숨김
    }

    const pageNumbers = getPageNumbers()

    return (
        <div className="flex items-center justify-center space-x-2 mt-8">
            {/* 이전 버튼 */}
            <Button
                variant="outline"
                size="sm"
                onClick={() => navigateToPage(currentPage - 1)}
                disabled={!hasPrevPage}
                className="flex items-center space-x-1"
            >
                <ChevronLeft className="w-4 h-4" />
                <span>이전</span>
            </Button>

            {/* 페이지 번호들 */}
            <div className="flex items-center space-x-1">
                {pageNumbers.map((page) => (
                    <Button
                        key={page}
                        variant={page === currentPage ? "default" : "outline"}
                        size="sm"
                        onClick={() => navigateToPage(page)}
                        className="min-w-[2.5rem]"
                    >
                        {page}
                    </Button>
                ))}
            </div>

            {/* 다음 버튼 */}
            <Button
                variant="outline"
                size="sm"
                onClick={() => navigateToPage(currentPage + 1)}
                disabled={!hasNextPage}
                className="flex items-center space-x-1"
            >
                <span>다음</span>
                <ChevronRight className="w-4 h-4" />
            </Button>
        </div>
    )
}
