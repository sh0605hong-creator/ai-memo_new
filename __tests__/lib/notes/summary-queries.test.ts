// __tests__/lib/notes/summary-queries.test.ts
// 노트 요약 관련 데이터베이스 쿼리 테스트
// 요약 저장, 조회, 삭제 등의 CRUD 작업 테스트
// Mock 데이터베이스 연결을 사용하여 격리된 테스트 환경 구성

import { describe, it, expect, jest, beforeEach } from '@jest/globals'
import { 
  saveNoteSummary, 
  getNoteSummary, 
  checkSummaryExists,
  getNoteWithSummary 
} from '@/lib/notes/summary-queries'

// Mock database connection
jest.mock('@/lib/db/connection', () => ({
  db: {
    insert: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    values: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    from: jest.fn().mockReturnThis(),
    returning: jest.fn(),
    limit: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis()
  }
}))

// Mock Drizzle schemas
jest.mock('@/lib/db/schema/notes', () => ({
  summaries: {
    id: 'id',
    noteId: 'note_id',
    userId: 'user_id',
    model: 'model',
    content: 'content',
    createdAt: 'created_at'
  }
}))

describe('Summary Queries', () => {
  const mockSummaryData = {
    noteId: 'note-123',
    userId: 'user-456',
    model: 'gemini-2.0-flash-001',
    content: JSON.stringify(['요약 포인트 1', '요약 포인트 2', '요약 포인트 3'])
  }

  const mockSavedSummary = {
    id: 'summary-789',
    ...mockSummaryData,
    createdAt: new Date('2024-01-01T00:00:00Z')
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('saveNoteSummary', () => {
    it('should save summary successfully', async () => {
      const { db } = await import('@/lib/db/connection')
      ;(db.returning as jest.Mock).mockResolvedValue([mockSavedSummary])

      const result = await saveNoteSummary(mockSummaryData)

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.id).toBe('summary-789')
        expect(result.data.model).toBe('gemini-2.0-flash-001')
      }
    })

    it('should handle database errors', async () => {
      const { db } = await import('@/lib/db/connection')
      ;(db.returning as jest.Mock).mockRejectedValue(new Error('Database error'))

      const result = await saveNoteSummary(mockSummaryData)

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toBe('요약을 저장하는 중 오류가 발생했습니다.')
      }
    })
  })

  describe('getNoteSummary', () => {
    it('should retrieve summary successfully', async () => {
      const { db } = await import('@/lib/db/connection')
      ;(db.limit as jest.Mock).mockResolvedValue([mockSavedSummary])

      const result = await getNoteSummary('note-123', 'user-456')

      expect(result.success).toBe(true)
      if (result.success && result.data) {
        expect(result.data.id).toBe('summary-789')
        expect(result.data.content).toEqual(['요약 포인트 1', '요약 포인트 2', '요약 포인트 3'])
        expect(result.data.model).toBe('gemini-2.0-flash-001')
      }
    })

    it('should return null when no summary exists', async () => {
      const { db } = await import('@/lib/db/connection')
      ;(db.limit as jest.Mock).mockResolvedValue([])

      const result = await getNoteSummary('note-123', 'user-456')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe(null)
      }
    })

    it('should handle JSON parse errors', async () => {
      const invalidSummary = {
        ...mockSavedSummary,
        content: 'invalid json'
      }
      const { db } = await import('@/lib/db/connection')
      ;(db.limit as jest.Mock).mockResolvedValue([invalidSummary])

      const result = await getNoteSummary('note-123', 'user-456')

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toBe('요약 데이터를 읽는 중 오류가 발생했습니다.')
      }
    })
  })

  describe('checkSummaryExists', () => {
    it('should return true when summary exists', async () => {
      const { db } = await import('@/lib/db/connection')
      ;(db.limit as jest.Mock).mockResolvedValue([{ id: 'summary-789' }])

      const result = await checkSummaryExists('note-123', 'user-456')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe(true)
      }
    })

    it('should return false when summary does not exist', async () => {
      const { db } = await import('@/lib/db/connection')
      ;(db.limit as jest.Mock).mockResolvedValue([])

      const result = await checkSummaryExists('note-123', 'user-456')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe(false)
      }
    })
  })

  describe('getNoteWithSummary', () => {
    it('should return note with summary when summary exists', async () => {
      const { db } = await import('@/lib/db/connection')
      ;(db.limit as jest.Mock).mockResolvedValue([mockSavedSummary])

      const result = await getNoteWithSummary('note-123', 'user-456')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.hasSummary).toBe(true)
        expect(result.data.summary).toBeDefined()
        expect(result.data.summary?.content).toEqual(['요약 포인트 1', '요약 포인트 2', '요약 포인트 3'])
      }
    })

    it('should return note without summary when summary does not exist', async () => {
      const { db } = await import('@/lib/db/connection')
      ;(db.limit as jest.Mock).mockResolvedValue([])

      const result = await getNoteWithSummary('note-123', 'user-456')

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.hasSummary).toBe(false)
        expect(result.data.summary).toBeUndefined()
      }
    })
  })
})
