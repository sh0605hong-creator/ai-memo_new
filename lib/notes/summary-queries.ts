// lib/notes/summary-queries.ts
// 노트 요약 관련 데이터베이스 쿼리 함수들
// Drizzle ORM을 사용하여 summaries 테이블과 상호작용
// 관련 파일: lib/db/schema/notes.ts, lib/ai/actions.ts

import { eq, and } from 'drizzle-orm'
import { db } from '@/lib/db/connection'
import { summaries, type Summary, type NewSummary } from '@/lib/db/schema/notes'

/**
 * 노트 요약 저장
 * @param summaryData 저장할 요약 데이터
 * @returns 저장 결과
 */
export async function saveNoteSummary(
  summaryData: Pick<NewSummary, 'noteId' | 'userId' | 'model' | 'content'>
): Promise<{ success: true; data: Summary } | { success: false; error: string }> {
  try {
    console.log('🔍 saveNoteSummary 시작:', summaryData)
    
    const [savedSummary] = await db
      .insert(summaries)
      .values({
        noteId: summaryData.noteId,
        userId: summaryData.userId,
        model: summaryData.model,
        content: summaryData.content,
      })
      .returning()

    console.log('✅ 요약 저장 성공:', savedSummary)
    
    return {
      success: true,
      data: savedSummary
    }
  } catch (error) {
    console.error('❌ Failed to save note summary:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined
    })
    
    // 더 구체적인 에러 메시지 제공
    let errorMessage = '요약을 저장하는 중 오류가 발생했습니다.'
    if (error instanceof Error) {
      if (error.message.includes('relation "summaries" does not exist')) {
        errorMessage = 'summaries 테이블이 존재하지 않습니다. 데이터베이스 마이그레이션이 필요합니다.'
      } else if (error.message.includes('permission denied')) {
        errorMessage = '데이터베이스 권한이 없습니다.'
      } else if (error.message.includes('connection')) {
        errorMessage = '데이터베이스 연결에 실패했습니다.'
      }
    }
    
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * 노트 요약 조회 (사용자 스코프 적용)
 * @param noteId 노트 ID
 * @param userId 사용자 ID
 * @returns 요약 데이터
 */
export async function getNoteSummary(
  noteId: string,
  userId: string
): Promise<{ success: true; data: Summary | null } | { success: false; error: string }> {
  try {
    const [summary] = await db
      .select()
      .from(summaries)
      .where(
        and(
          eq(summaries.noteId, noteId),
          eq(summaries.userId, userId)
        )
      )
      .limit(1)

    if (!summary) {
      return {
        success: true,
        data: null
      }
    }

    return {
      success: true,
      data: summary
    }
  } catch (error) {
    console.error('Failed to get note summary:', error)
    return {
      success: false,
      error: '요약을 조회하는 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 요약 존재 여부 확인
 * @param noteId 노트 ID
 * @param userId 사용자 ID
 * @returns 존재 여부
 */
export async function checkSummaryExists(
  noteId: string,
  userId: string
): Promise<{ success: true; data: boolean } | { success: false; error: string }> {
  try {
    const [summary] = await db
      .select({ id: summaries.id })
      .from(summaries)
      .where(
        and(
          eq(summaries.noteId, noteId),
          eq(summaries.userId, userId)
        )
      )
      .limit(1)

    return {
      success: true,
      data: !!summary
    }
  } catch (error) {
    console.error('Failed to check summary existence:', error)
    return {
      success: false,
      error: '요약 존재 여부를 확인하는 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 사용자별 요약 목록 조회 (메타데이터만)
 * @param userId 사용자 ID
 * @param limit 조회 제한 수
 * @returns 요약 메타데이터 목록
 */
export async function getUserSummaries(
  userId: string,
  limit: number = 50
): Promise<{ success: true; data: Array<{ id: string; noteId: string; model: string; createdAt: Date }> } | { success: false; error: string }> {
  try {
    const userSummaries = await db
      .select({
        id: summaries.id,
        noteId: summaries.noteId,
        model: summaries.model,
        createdAt: summaries.createdAt
      })
      .from(summaries)
      .where(eq(summaries.userId, userId))
      .orderBy(summaries.createdAt)
      .limit(limit)

    return {
      success: true,
      data: userSummaries.map(s => ({
        id: s.id,
        noteId: s.noteId,
        model: s.model,
        createdAt: s.createdAt!
      }))
    }
  } catch (error) {
    console.error('Failed to get user summaries:', error)
    return {
      success: false,
      error: '요약 목록을 조회하는 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 요약 삭제 (사용자 스코프 적용)
 * @param summaryId 요약 ID
 * @param userId 사용자 ID
 * @returns 삭제 결과
 */
export async function deleteSummary(
  summaryId: string,
  userId: string
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const [deletedSummary] = await db
      .delete(summaries)
      .where(
        and(
          eq(summaries.id, summaryId),
          eq(summaries.userId, userId)
        )
      )
      .returning({ id: summaries.id })

    if (!deletedSummary) {
      return {
        success: false,
        error: '삭제할 요약을 찾을 수 없습니다.'
      }
    }

    return {
      success: true
    }
  } catch (error) {
    console.error('Failed to delete summary:', error)
    return {
      success: false,
      error: '요약을 삭제하는 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 노트와 요약 정보를 함께 조회 (통합 함수)
 * @param noteId 노트 ID
 * @param userId 사용자 ID
 * @returns 노트와 요약 정보
 */
export async function getNoteWithSummary(
  noteId: string,
  userId: string
): Promise<{ 
  success: true
  data: {
    hasSummary: boolean
    summary?: Summary
  }
} | { success: false; error: string }> {
  try {
    const summaryResult = await getNoteSummary(noteId, userId)
    
    if (!summaryResult.success) {
      return summaryResult
    }

    return {
      success: true,
      data: {
        hasSummary: !!summaryResult.data,
        summary: summaryResult.data || undefined
      }
    }
  } catch (error) {
    console.error('Failed to get note with summary:', error)
    return {
      success: false,
      error: '노트 정보를 조회하는 중 오류가 발생했습니다.'
    }
  }
}
