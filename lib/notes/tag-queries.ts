// lib/notes/tag-queries.ts
// 태그 관련 데이터베이스 쿼리 및 CRUD 작업
// 사용자 스코프 권한을 적용한 태그 관리 기능 제공
// 관련 파일: lib/db/schema/notes.ts, lib/ai/actions.ts

import { db } from '@/lib/db/connection'
import { noteTags, NoteTag } from '@/lib/db/schema/notes'
import { eq, and } from 'drizzle-orm'

export async function saveNoteTags(
  noteId: string,
  userId: string,
  tags: string[],
  model: string
): Promise<{ success: true; data: NoteTag[] } | { success: false; error: string }> {
  try {
    console.log('🔍 saveNoteTags 시작:', { noteId, userId, tags, model })
    
    // 기존 태그 삭제
    await db
      .delete(noteTags)
      .where(and(eq(noteTags.noteId, noteId), eq(noteTags.userId, userId)))
    
    // 새 태그들 저장
    const tagData = tags.map(tag => ({
      noteId,
      userId,
      tag: tag.trim(),
      model
    }))
    
    const savedTags = await db
      .insert(noteTags)
      .values(tagData)
      .returning()
    
    console.log('✅ 태그 저장 성공:', savedTags)
    return { success: true, data: savedTags }
  } catch (error) {
    console.error('❌ Failed to save note tags:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined
    })
    
    let errorMessage = '태그를 저장하는 중 오류가 발생했습니다.'
    if (error instanceof Error) {
      if (error.message.includes('relation "note_tags" does not exist')) {
        errorMessage = 'note_tags 테이블이 존재하지 않습니다. 데이터베이스 마이그레이션이 필요합니다.'
      } else if (error.message.includes('permission denied')) {
        errorMessage = '데이터베이스 권한이 없습니다.'
      } else if (error.message.includes('connection')) {
        errorMessage = '데이터베이스 연결에 실패했습니다.'
      }
    }
    
    return { success: false, error: errorMessage }
  }
}

export async function getNoteTags(
  noteId: string,
  userId: string
): Promise<{ success: true; data: NoteTag[] } | { success: false; error: string }> {
  try {
    console.log('🔍 getNoteTags 시작:', { noteId, userId })
    
    const tags = await db
      .select()
      .from(noteTags)
      .where(and(eq(noteTags.noteId, noteId), eq(noteTags.userId, userId)))
      .orderBy(noteTags.createdAt)
    
    console.log('✅ 태그 조회 성공:', tags)
    return { success: true, data: tags }
  } catch (error) {
    console.error('❌ Failed to get note tags:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined
    })
    
    let errorMessage = '태그를 조회하는 중 오류가 발생했습니다.'
    if (error instanceof Error) {
      if (error.message.includes('relation "note_tags" does not exist')) {
        errorMessage = 'note_tags 테이블이 존재하지 않습니다. 데이터베이스 마이그레이션이 필요합니다.'
      } else if (error.message.includes('permission denied')) {
        errorMessage = '데이터베이스 권한이 없습니다.'
      } else if (error.message.includes('connection')) {
        errorMessage = '데이터베이스 연결에 실패했습니다.'
      }
    }
    
    return { success: false, error: errorMessage }
  }
}

export async function hasNoteTags(
  noteId: string,
  userId: string
): Promise<{ success: true; data: boolean } | { success: false; error: string }> {
  try {
    console.log('🔍 hasNoteTags 시작:', { noteId, userId })
    
    const tags = await db
      .select({ count: noteTags.id })
      .from(noteTags)
      .where(and(eq(noteTags.noteId, noteId), eq(noteTags.userId, userId)))
      .limit(1)
    
    const hasTags = tags.length > 0
    console.log('✅ 태그 존재 여부 확인:', hasTags)
    return { success: true, data: hasTags }
  } catch (error) {
    console.error('❌ Failed to check note tags:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined
    })
    
    let errorMessage = '태그 존재 여부를 확인하는 중 오류가 발생했습니다.'
    if (error instanceof Error) {
      if (error.message.includes('relation "note_tags" does not exist')) {
        errorMessage = 'note_tags 테이블이 존재하지 않습니다. 데이터베이스 마이그레이션이 필요합니다.'
      } else if (error.message.includes('permission denied')) {
        errorMessage = '데이터베이스 권한이 없습니다.'
      } else if (error.message.includes('connection')) {
        errorMessage = '데이터베이스 연결에 실패했습니다.'
      }
    }
    
    return { success: false, error: errorMessage }
  }
}

export async function deleteNoteTags(
  noteId: string,
  userId: string
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    console.log('🔍 deleteNoteTags 시작:', { noteId, userId })
    
    await db
      .delete(noteTags)
      .where(and(eq(noteTags.noteId, noteId), eq(noteTags.userId, userId)))
    
    console.log('✅ 태그 삭제 성공')
    return { success: true }
  } catch (error) {
    console.error('❌ Failed to delete note tags:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined
    })
    
    let errorMessage = '태그를 삭제하는 중 오류가 발생했습니다.'
    if (error instanceof Error) {
      if (error.message.includes('relation "note_tags" does not exist')) {
        errorMessage = 'note_tags 테이블이 존재하지 않습니다. 데이터베이스 마이그레이션이 필요합니다.'
      } else if (error.message.includes('permission denied')) {
        errorMessage = '데이터베이스 권한이 없습니다.'
      } else if (error.message.includes('connection')) {
        errorMessage = '데이터베이스 연결에 실패했습니다.'
      }
    }
    
    return { success: false, error: errorMessage }
  }
}

export async function deleteSingleTag(
  tagId: string,
  userId: string
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    console.log('🔍 deleteSingleTag 시작:', { tagId, userId })
    
    await db
      .delete(noteTags)
      .where(and(eq(noteTags.id, tagId), eq(noteTags.userId, userId)))
    
    console.log('✅ 개별 태그 삭제 성공')
    return { success: true }
  } catch (error) {
    console.error('❌ Failed to delete single tag:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined
    })
    
    let errorMessage = '태그를 삭제하는 중 오류가 발생했습니다.'
    if (error instanceof Error) {
      if (error.message.includes('relation "note_tags" does not exist')) {
        errorMessage = 'note_tags 테이블이 존재하지 않습니다. 데이터베이스 마이그레이션이 필요합니다.'
      } else if (error.message.includes('permission denied')) {
        errorMessage = '데이터베이스 권한이 없습니다.'
      } else if (error.message.includes('connection')) {
        errorMessage = '데이터베이스 연결에 실패했습니다.'
      }
    }
    
    return { success: false, error: errorMessage }
  }
}

export async function getNoteWithTags(
  noteId: string,
  userId: string
): Promise<{
  success: true
  data: {
    hasTags: boolean
    tags?: NoteTag[]
  }
} | { success: false; error: string }> {
  try {
    const tagsResult = await getNoteTags(noteId, userId)
    if (!tagsResult.success) {
      return tagsResult
    }
    
    return {
      success: true,
      data: {
        hasTags: tagsResult.data.length > 0,
        tags: tagsResult.data.length > 0 ? tagsResult.data : undefined
      }
    }
  } catch (error) {
    console.error('Failed to get note with tags:', error)
    return {
      success: false,
      error: '노트 정보를 조회하는 중 오류가 발생했습니다.'
    }
  }
}

export async function getAllUserTags(
  userId: string
): Promise<{ success: true; data: string[] } | { success: false; error: string }> {
  try {
    console.log('🔍 getAllUserTags 시작:', { userId })
    
    const tags = await db
      .selectDistinct({ tag: noteTags.tag })
      .from(noteTags)
      .where(eq(noteTags.userId, userId))
      .orderBy(noteTags.tag)
    
    const tagList = tags.map(t => t.tag)
    console.log('✅ 사용자 태그 목록 조회 성공:', tagList)
    return { success: true, data: tagList }
  } catch (error) {
    console.error('❌ Failed to get user tags:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined
    })
    
    let errorMessage = '태그 목록을 조회하는 중 오류가 발생했습니다.'
    if (error instanceof Error) {
      if (error.message.includes('relation "note_tags" does not exist')) {
        errorMessage = 'note_tags 테이블이 존재하지 않습니다. 데이터베이스 마이그레이션이 필요합니다.'
      } else if (error.message.includes('permission denied')) {
        errorMessage = '데이터베이스 권한이 없습니다.'
      } else if (error.message.includes('connection')) {
        errorMessage = '데이터베이스 연결에 실패했습니다.'
      }
    }
    
    return { success: false, error: errorMessage }
  }
}