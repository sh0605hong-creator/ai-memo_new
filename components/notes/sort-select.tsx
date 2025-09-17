// components/notes/sort-select.tsx
// 노트 목록 정렬 옵션 선택 컴포넌트
// URL 쿼리 파라미터와 연동되어 정렬 상태를 관리
// 모바일 반응형 디자인 적용

'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowUpDown } from 'lucide-react'

// 정렬 옵션 상수 정의
export const SORT_OPTIONS = {
  UPDATED_DESC: 'updated_desc',
  TITLE_ASC: 'title_asc', 
  CREATED_ASC: 'created_asc'
} as const

export type SortOption = typeof SORT_OPTIONS[keyof typeof SORT_OPTIONS]

// 정렬 옵션 라벨 매핑
export const SORT_LABELS: Record<SortOption, string> = {
  [SORT_OPTIONS.UPDATED_DESC]: '최신 수정순',
  [SORT_OPTIONS.TITLE_ASC]: '제목순 (A-Z)',
  [SORT_OPTIONS.CREATED_ASC]: '생성일순 (오래된 순)'
}

// 기본 정렬 옵션
export const DEFAULT_SORT = SORT_OPTIONS.UPDATED_DESC

interface SortSelectProps {
  disabled?: boolean
}

export function SortSelect({ disabled = false }: SortSelectProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // 현재 정렬 값 (기본값: 최신 수정순)
  const currentSort = (searchParams.get('sort') as SortOption) || DEFAULT_SORT
  
  const handleSortChange = (newSort: SortOption) => {
    const params = new URLSearchParams(searchParams.toString())
    
    // 정렬 변경 시 첫 페이지로 이동
    params.set('sort', newSort)
    params.delete('page') // 페이지 초기화
    
    router.push(`/notes?${params.toString()}`)
  }

  return (
    <div className="flex items-center gap-2">
      <ArrowUpDown className="w-4 h-4 text-gray-500 hidden sm:block" />
      <Select 
        value={currentSort} 
        onValueChange={handleSortChange}
        disabled={disabled}
      >
        <SelectTrigger className="w-full sm:w-[180px]">
          <SelectValue placeholder="정렬 기준 선택" />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
