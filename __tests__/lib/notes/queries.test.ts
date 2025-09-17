// __tests__/lib/notes/queries.test.ts
// getNotes 함수 정렬 로직 단위 테스트
// Supabase 클라이언트 모킹을 통한 쿼리 로직 검증
// 정렬 조건별 orderBy 파라미터 테스트

import { getNotes } from '@/lib/notes/queries'
import { createClient } from '@/lib/supabase/server'

// Supabase 클라이언트 모킹
jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(),
}))

const mockSupabaseClient = {
  from: jest.fn(),
  select: jest.fn(),
  eq: jest.fn(),
  order: jest.fn(),
  range: jest.fn(),
}

// 체이닝 메서드 설정
const setupMockChain = (data: any = [], count: number = 0, error: any = null) => {
  mockSupabaseClient.range.mockResolvedValue({ data, error, count })
  mockSupabaseClient.order.mockReturnValue(mockSupabaseClient)
  mockSupabaseClient.eq.mockReturnValue(mockSupabaseClient)
  mockSupabaseClient.select.mockReturnValue(mockSupabaseClient)
  mockSupabaseClient.from.mockReturnValue(mockSupabaseClient)
}

beforeEach(() => {
  ;(createClient as jest.Mock).mockResolvedValue(mockSupabaseClient)
  jest.clearAllMocks()
})

describe('getNotes', () => {
  const userId = 'test-user-id'
  const mockNotes = [
    {
      id: '1',
      user_id: userId,
      title: 'Test Note 1',
      content: 'Content 1',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-02T00:00:00Z',
    },
    {
      id: '2',
      user_id: userId,
      title: 'Another Note',
      content: 'Content 2',
      created_at: '2024-01-03T00:00:00Z',
      updated_at: '2024-01-04T00:00:00Z',
    },
  ]

  it('기본 정렬(updated_desc)로 노트를 조회한다', async () => {
    setupMockChain(mockNotes, 2)

    const result = await getNotes(userId, 1, 10)

    expect(mockSupabaseClient.from).toHaveBeenCalledWith('notes')
    expect(mockSupabaseClient.order).toHaveBeenCalledWith('updated_at', { ascending: false })
    expect(result.data?.notes).toEqual(mockNotes)
  })

  it('제목순(title_asc) 정렬로 노트를 조회한다', async () => {
    setupMockChain(mockNotes, 2)

    const result = await getNotes(userId, 1, 10, 'title_asc')

    expect(mockSupabaseClient.order).toHaveBeenCalledWith('title', { ascending: true })
    expect(result.data?.notes).toEqual(mockNotes)
  })

  it('생성일순(created_asc) 정렬로 노트를 조회한다', async () => {
    setupMockChain(mockNotes, 2)

    const result = await getNotes(userId, 1, 10, 'created_asc')

    expect(mockSupabaseClient.order).toHaveBeenCalledWith('created_at', { ascending: true })
    expect(result.data?.notes).toEqual(mockNotes)
  })

  it('최신 수정순(updated_desc) 정렬로 노트를 조회한다', async () => {
    setupMockChain(mockNotes, 2)

    const result = await getNotes(userId, 1, 10, 'updated_desc')

    expect(mockSupabaseClient.order).toHaveBeenCalledWith('updated_at', { ascending: false })
    expect(result.data?.notes).toEqual(mockNotes)
  })

  it('페이지네이션이 올바르게 작동한다', async () => {
    setupMockChain(mockNotes, 25)

    const result = await getNotes(userId, 2, 10, 'updated_desc')

    // 2페이지, 10개씩 -> from: 10, to: 19
    expect(mockSupabaseClient.range).toHaveBeenCalledWith(10, 19)
    expect(result.data?.currentPage).toBe(2)
    expect(result.data?.totalPages).toBe(3)
    expect(result.data?.hasNextPage).toBe(true)
    expect(result.data?.hasPrevPage).toBe(true)
  })

  it('올바른 사용자 ID로 필터링한다', async () => {
    setupMockChain(mockNotes, 2)

    await getNotes(userId, 1, 10, 'title_asc')

    expect(mockSupabaseClient.eq).toHaveBeenCalledWith('user_id', userId)
  })

  it('Supabase 에러를 적절히 처리한다', async () => {
    const error = { message: 'Database error' }
    setupMockChain(null, 0, error)

    const result = await getNotes(userId, 1, 10)

    expect(result.error).toBe('노트를 불러오는 중 오류가 발생했습니다.')
    expect(result.data).toBeNull()
  })

  it('예외가 발생할 때 적절히 처리한다', async () => {
    ;(createClient as jest.Mock).mockRejectedValue(new Error('Connection failed'))

    const result = await getNotes(userId, 1, 10)

    expect(result.error).toBe('노트를 불러오는 중 예상치 못한 오류가 발생했습니다.')
    expect(result.data).toBeNull()
  })

  it('빈 결과에 대해 올바른 응답을 반환한다', async () => {
    setupMockChain([], 0)

    const result = await getNotes(userId, 1, 10)

    expect(result.data?.notes).toEqual([])
    expect(result.data?.totalCount).toBe(0)
    expect(result.data?.totalPages).toBe(0)
    expect(result.data?.hasNextPage).toBe(false)
    expect(result.data?.hasPrevPage).toBe(false)
  })
})
