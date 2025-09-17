// lib/notes/queries.ts
// 노트 데이터 조회를 위한 Supabase 쿼리 함수들
// 페이지네이션, 정렬, 필터링 기능을 포함한 노트 목록 조회
// RLS 정책으로 사용자별 데이터 보안 보장

import { createClient } from '@/lib/supabase/server'
import { db } from '@/lib/db/connection'
import { notes, noteTags, Note } from '@/lib/db/schema/notes'
import { eq, and, desc, asc, sql } from 'drizzle-orm'

// 정렬 옵션 타입 (SortSelect 컴포넌트와 동일)
export type SortOption = 'updated_desc' | 'title_asc' | 'created_asc'

export interface NotesResponse {
    notes: Note[]
    totalCount: number
    totalPages: number
    currentPage: number
    hasNextPage: boolean
    hasPrevPage: boolean
}

export async function getNotes(
    userId: string,
    page = 1,
    limit = 10,
    sortBy: SortOption = 'updated_desc'
): Promise<{ data: NotesResponse | null; error: string | null }> {
    try {
        const supabase = await createClient()
        
        // 페이지네이션 계산
        const from = (page - 1) * limit
        const to = from + limit - 1
        
        // 정렬 조건 설정
        let orderColumn: string
        let ascending: boolean
        
        switch (sortBy) {
            case 'title_asc':
                orderColumn = 'title'
                ascending = true
                break
            case 'created_asc':
                orderColumn = 'created_at'
                ascending = true
                break
            case 'updated_desc':
            default:
                orderColumn = 'updated_at'
                ascending = false
                break
        }

        // 노트 목록 조회 (총 개수 포함)
        const { data: notes, error: notesError, count } = await supabase
            .from('notes')
            .select('*', { count: 'exact' })
            .eq('user_id', userId)
            .order(orderColumn, { ascending })
            .range(from, to)
        
        if (notesError) {
            console.error('Notes query error:', notesError)
            return {
                data: null,
                error: '노트를 불러오는 중 오류가 발생했습니다.'
            }
        }
        
        // 페이지네이션 정보 계산
        const totalCount = count || 0
        const totalPages = Math.ceil(totalCount / limit)
        const hasNextPage = page < totalPages
        const hasPrevPage = page > 1
        
        // Supabase 데이터를 Drizzle 스키마 형식으로 변환
        const transformedNotes: Note[] = (notes || []).map(note => ({
            id: note.id,
            userId: note.user_id,
            title: note.title,
            content: note.content,
            createdAt: note.created_at ? new Date(note.created_at) : null,
            updatedAt: note.updated_at ? new Date(note.updated_at) : null
        }))
        
        return {
            data: {
                notes: transformedNotes,
                totalCount,
                totalPages,
                currentPage: page,
                hasNextPage,
                hasPrevPage
            },
            error: null
        }
    } catch (error) {
        console.error('Get notes error:', error)
        return {
            data: null,
            error: '노트를 불러오는 중 예상치 못한 오류가 발생했습니다.'
        }
    }
}

export async function getNote(
    noteId: string,
    userId: string
): Promise<{ data: Note | null; error: string | null }> {
    try {
        const supabase = await createClient()
        
        const { data: note, error: noteError } = await supabase
            .from('notes')
            .select('*')
            .eq('id', noteId)
            .eq('user_id', userId)
            .single()
        
        if (noteError) {
            console.error('Note query error:', noteError)
            return {
                data: null,
                error: '노트를 찾을 수 없습니다.'
            }
        }
        
        // Supabase 데이터를 Drizzle 스키마 형식으로 변환
        const transformedNote: Note = {
            id: note.id,
            userId: note.user_id,
            title: note.title,
            content: note.content,
            createdAt: note.created_at ? new Date(note.created_at) : null,
            updatedAt: note.updated_at ? new Date(note.updated_at) : null
        }
        
        return {
            data: transformedNote,
            error: null
        }
    } catch (error) {
        console.error('Get note error:', error)
        return {
            data: null,
            error: '노트를 불러오는 중 오류가 발생했습니다.'
        }
    }
}

/**
 * 태그로 필터링된 노트 목록 조회 (Drizzle ORM 사용)
 */
export async function getNotesByTag(
    userId: string,
    tag: string,
    page = 1,
    limit = 10,
    sortBy: SortOption = 'updated_desc'
): Promise<{ data: NotesResponse | null; error: string | null }> {
    try {
        // console.log('🔍 getNotesByTag 시작:', { userId, tag, page, limit, sortBy })
        // console.log('🔍 태그 값 (원본):', JSON.stringify(tag))
        // console.log('🔍 태그 길이:', tag.length)
        // console.log('🔍 sortBy 타입:', typeof sortBy, sortBy)
        
        // 페이지네이션 계산
        const from = (page - 1) * limit
        
        // 정렬 조건 설정
        let orderColumn: 'updated_at' | 'title' | 'created_at'
        let ascending: boolean
        
        // sortBy가 함수인 경우 기본값 사용
        const actualSortBy = typeof sortBy === 'function' ? 'updated_desc' : sortBy
        
        // console.log('🔍 actualSortBy:', actualSortBy)
        
        switch (actualSortBy) {
            case 'title_asc':
                orderColumn = 'title'
                ascending = true
                break
            case 'created_asc':
                orderColumn = 'created_at'
                ascending = true
                break
            case 'updated_desc':
            default:
                orderColumn = 'updated_at'
                ascending = false
                break
        }
        
        // console.log('🔍 정렬 설정:', { orderColumn, ascending })
        
        // 태그로 필터링된 노트 조회
        const taggedNotes = await db
            .select({
                id: notes.id,
                user_id: notes.userId,
                title: notes.title,
                content: notes.content,
                created_at: notes.createdAt,
                updated_at: notes.updatedAt
            })
            .from(notes)
            .innerJoin(noteTags, eq(notes.id, noteTags.noteId))
            .where(
                and(
                    eq(notes.userId, userId),
                    eq(noteTags.userId, userId),
                    eq(noteTags.tag, tag)
                )
            )
            .orderBy(ascending ? 
                (orderColumn === 'title' ? asc(notes.title) : 
                 orderColumn === 'created_at' ? asc(notes.createdAt) : 
                 asc(notes.updatedAt)) :
                (orderColumn === 'title' ? desc(notes.title) : 
                 orderColumn === 'created_at' ? desc(notes.createdAt) : 
                 desc(notes.updatedAt))
            )
            .limit(limit)
            .offset(from)
        
        // 전체 개수 조회
        const totalCountResult = await db
            .select({ count: sql<number>`count(*)` })
            .from(notes)
            .innerJoin(noteTags, eq(notes.id, noteTags.noteId))
            .where(
                and(
                    eq(notes.userId, userId),
                    eq(noteTags.userId, userId),
                    eq(noteTags.tag, tag)
                )
            )
        
        const totalCount = totalCountResult[0]?.count || 0
        const totalPages = Math.ceil(totalCount / limit)
        
        console.log('✅ 태그별 노트 조회 성공:', { 
            count: taggedNotes.length, 
            totalCount, 
            totalPages 
        })
        
        // Supabase 데이터를 Drizzle 스키마 형식으로 변환
        const transformedNotes: Note[] = taggedNotes.map(note => ({
            id: note.id,
            userId: note.user_id,
            title: note.title,
            content: note.content,
            createdAt: note.created_at ? new Date(note.created_at) : null,
            updatedAt: note.updated_at ? new Date(note.updated_at) : null
        }))
        
        return {
            data: {
                notes: transformedNotes,
                totalCount,
                totalPages,
                currentPage: page,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            },
            error: null
        }
    } catch (error) {
        console.error('❌ getNotesByTag 오류:', error)
        console.error('❌ 에러 상세 정보:', {
            message: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
            name: error instanceof Error ? error.name : undefined
        })
        return {
            data: null,
            error: '태그별 노트를 불러오는 중 오류가 발생했습니다.'
        }
    }
}

/**
 * 사용자의 모든 태그 목록 조회
 */
export async function getAllUserTags(
    userId: string
): Promise<{ data: string[] | null; error: string | null }> {
    try {
        console.log('🔍 getAllUserTags 시작:', { userId })
        
        const userTags = await db
            .selectDistinct({ tag: noteTags.tag })
            .from(noteTags)
            .where(eq(noteTags.userId, userId))
            .orderBy(noteTags.tag)
        
        const tags = userTags.map(t => t.tag)
        
        console.log('✅ 사용자 태그 목록 조회 성공:', tags)
        
        return {
            data: tags,
            error: null
        }
    } catch (error) {
        console.error('❌ getAllUserTags 오류:', error)
        return {
            data: null,
            error: '태그 목록을 불러오는 중 오류가 발생했습니다.'
        }
    }
}
