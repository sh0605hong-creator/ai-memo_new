// __tests__/components/notes/sort-select.test.tsx
// SortSelect 컴포넌트 단위 테스트
// 정렬 옵션 렌더링, URL 파라미터 처리, 사용자 상호작용 테스트
// Jest + React Testing Library 사용

import { render, screen, fireEvent } from '@testing-library/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { SortSelect, SORT_OPTIONS, SORT_LABELS, DEFAULT_SORT } from '@/components/notes/sort-select'

// Next.js navigation hooks 모킹
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}))

const mockPush = jest.fn()
const mockSearchParams = {
  get: jest.fn(),
  toString: jest.fn(() => ''),
}

beforeEach(() => {
  ;(useRouter as jest.Mock).mockReturnValue({
    push: mockPush,
  })
  ;(useSearchParams as jest.Mock).mockReturnValue(mockSearchParams)
  
  jest.clearAllMocks()
})

describe('SortSelect', () => {
  it('기본 정렬 옵션으로 렌더링된다', () => {
    mockSearchParams.get.mockReturnValue(null)
    
    render(<SortSelect />)
    
    expect(screen.getByText(SORT_LABELS[DEFAULT_SORT])).toBeInTheDocument()
  })

  it('URL에서 정렬 옵션을 읽어온다', () => {
    mockSearchParams.get.mockReturnValue(SORT_OPTIONS.TITLE_ASC)
    
    render(<SortSelect />)
    
    expect(screen.getByText(SORT_LABELS[SORT_OPTIONS.TITLE_ASC])).toBeInTheDocument()
  })

  it('모든 정렬 옵션이 드롭다운에 표시된다', () => {
    mockSearchParams.get.mockReturnValue(null)
    
    render(<SortSelect />)
    
    // 드롭다운 트리거 클릭
    const trigger = screen.getByRole('combobox')
    fireEvent.click(trigger)
    
    // 모든 정렬 옵션 확인
    Object.values(SORT_LABELS).forEach(label => {
      expect(screen.getByText(label)).toBeInTheDocument()
    })
  })

  it('정렬 옵션 변경 시 올바른 URL로 네비게이션한다', () => {
    mockSearchParams.get.mockReturnValue(null)
    mockSearchParams.toString.mockReturnValue('page=2')
    
    render(<SortSelect />)
    
    // 드롭다운 트리거 클릭
    const trigger = screen.getByRole('combobox')
    fireEvent.click(trigger)
    
    // 제목순 옵션 선택
    const titleOption = screen.getByText(SORT_LABELS[SORT_OPTIONS.TITLE_ASC])
    fireEvent.click(titleOption)
    
    // 올바른 URL로 네비게이션 확인 (페이지는 초기화됨)
    expect(mockPush).toHaveBeenCalledWith('/notes?sort=title_asc')
  })

  it('disabled 상태에서 비활성화된다', () => {
    mockSearchParams.get.mockReturnValue(null)
    
    render(<SortSelect disabled={true} />)
    
    const trigger = screen.getByRole('combobox')
    expect(trigger).toBeDisabled()
  })

  it('페이지 파라미터가 있을 때 정렬 변경 시 페이지가 초기화된다', () => {
    mockSearchParams.get.mockReturnValue(SORT_OPTIONS.UPDATED_DESC)
    mockSearchParams.toString.mockReturnValue('page=3&sort=updated_desc')
    
    // URLSearchParams 모킹
    const mockURLSearchParams = {
      set: jest.fn(),
      delete: jest.fn(),
      toString: jest.fn(() => 'sort=created_asc'),
    }
    global.URLSearchParams = jest.fn(() => mockURLSearchParams) as any
    
    render(<SortSelect />)
    
    // 드롭다운 트리거 클릭
    const trigger = screen.getByRole('combobox')
    fireEvent.click(trigger)
    
    // 생성일순 옵션 선택
    const createdOption = screen.getByText(SORT_LABELS[SORT_OPTIONS.CREATED_ASC])
    fireEvent.click(createdOption)
    
    // 페이지 파라미터 삭제 확인
    expect(mockURLSearchParams.delete).toHaveBeenCalledWith('page')
    expect(mockURLSearchParams.set).toHaveBeenCalledWith('sort', SORT_OPTIONS.CREATED_ASC)
  })
})
