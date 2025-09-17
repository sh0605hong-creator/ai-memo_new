// __tests__/lib/notes/tag-queries.test.ts
// 태그 관련 데이터베이스 쿼리 함수들의 단위 테스트
// Mock을 사용하여 데이터베이스 의존성을 제거하고 순수한 로직 테스트
// 관련 파일: lib/notes/tag-queries.ts, lib/db/schema/notes.ts

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { 
  saveNoteTags, 
  getNoteTags, 
  hasNoteTags, 
  deleteNoteTags,
  getNoteWithTags,
  getAllUserTags
} from '@/lib/notes/tag-queries'

// Mock drizzle-orm
vi.mock('drizzle-orm', () => ({
  eq: vi.fn((field, value) => ({ field, value, operator: 'eq' })),
  and: vi.fn((...conditions) => ({ conditions })),
  sql: vi.fn((template) => ({ template, type: 'sql' }))
}))

// Mock database connection
vi.mock('@/lib/db/connection', () => ({
  db: {
    insert: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    selectDistinct: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    offset: vi.fn().mockReturnThis(),
    values: vi.fn().mockReturnThis(),
    returning: vi.fn()
  }
}))

// Mock schema
vi.mock('@/lib/db/schema/notes', () => ({
  noteTags: {
    id: 'id',
    noteId: 'noteId',
    userId: 'userId',
    tag: 'tag',
    model: 'model',
    createdAt: 'createdAt'
  }
}))

describe('tag-queries', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('saveNoteTags', () => {
    it('should save tags successfully', async () => {
      const mockDb = await import('@/lib/db/connection')
      const mockTags = [
        { id: '1', noteId: 'note1', userId: 'user1', tag: 'tag1', model: 'gemini', createdAt: new Date() },
        { id: '2', noteId: 'note1', userId: 'user1', tag: 'tag2', model: 'gemini', createdAt: new Date() }
      ]
      
      mockDb.db.returning.mockResolvedValue(mockTags)

      const result = await saveNoteTags('note1', 'user1', ['tag1', 'tag2'], 'gemini')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual(mockTags)
      }
    })

    it('should handle database errors', async () => {
      const mockDb = await import('@/lib/db/connection')
      mockDb.db.returning.mockRejectedValue(new Error('Database connection failed'))

      const result = await saveNoteTags('note1', 'user1', ['tag1'], 'gemini')

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toContain('태그를 저장하는 중 오류가 발생했습니다')
      }
    })
  })

  describe('getNoteTags', () => {
    it('should retrieve tags successfully', async () => {
      const mockDb = await import('@/lib/db/connection')
      const mockTags = [
        { id: '1', noteId: 'note1', userId: 'user1', tag: 'tag1', model: 'gemini', createdAt: new Date() }
      ]
      
      mockDb.db.orderBy.mockResolvedValue(mockTags)

      const result = await getNoteTags('note1', 'user1')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual(mockTags)
      }
    })

    it('should handle empty results', async () => {
      const mockDb = await import('@/lib/db/connection')
      mockDb.db.orderBy.mockResolvedValue([])

      const result = await getNoteTags('note1', 'user1')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual([])
      }
    })
  })

  describe('hasNoteTags', () => {
    it('should return true when tags exist', async () => {
      const mockDb = await import('@/lib/db/connection')
      mockDb.db.limit.mockResolvedValue([{ id: '1' }])

      const result = await hasNoteTags('note1', 'user1')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe(true)
      }
    })

    it('should return false when no tags exist', async () => {
      const mockDb = await import('@/lib/db/connection')
      mockDb.db.limit.mockResolvedValue([])

      const result = await hasNoteTags('note1', 'user1')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe(false)
      }
    })
  })

  describe('deleteNoteTags', () => {
    it('should delete tags successfully', async () => {
      const mockDb = await import('@/lib/db/connection')
      mockDb.db.where.mockResolvedValue(undefined)

      const result = await deleteNoteTags('note1', 'user1')

      expect(result.success).toBe(true)
    })

    it('should handle deletion errors', async () => {
      const mockDb = await import('@/lib/db/connection')
      mockDb.db.where.mockRejectedValue(new Error('Permission denied'))

      const result = await deleteNoteTags('note1', 'user1')

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toContain('태그를 삭제하는 중 오류가 발생했습니다')
      }
    })
  })

  describe('getNoteWithTags', () => {
    it('should return note with tags when tags exist', async () => {
      const mockTags = [
        { id: '1', noteId: 'note1', userId: 'user1', tag: 'tag1', model: 'gemini', createdAt: new Date() }
      ]
      
      vi.mocked(getNoteTags).mockResolvedValue({ success: true, data: mockTags })

      const result = await getNoteWithTags('note1', 'user1')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.hasTags).toBe(true)
        expect(result.data.tags).toEqual(mockTags)
      }
    })

    it('should return note without tags when no tags exist', async () => {
      vi.mocked(getNoteTags).mockResolvedValue({ success: true, data: [] })

      const result = await getNoteWithTags('note1', 'user1')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.hasTags).toBe(false)
        expect(result.data.tags).toBeUndefined()
      }
    })
  })

  describe('getAllUserTags', () => {
    it('should return all user tags', async () => {
      const mockDb = await import('@/lib/db/connection')
      const mockTags = [
        { tag: 'tag1' },
        { tag: 'tag2' },
        { tag: 'tag3' }
      ]
      
      mockDb.db.orderBy.mockResolvedValue(mockTags)

      const result = await getAllUserTags('user1')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual(['tag1', 'tag2', 'tag3'])
      }
    })

    it('should handle empty user tags', async () => {
      const mockDb = await import('@/lib/db/connection')
      mockDb.db.orderBy.mockResolvedValue([])

      const result = await getAllUserTags('user1')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toEqual([])
      }
    })
  })
})
