// lib/notes/actions.ts
// 노트 관련 Server Actions 구현
// Supabase 클라이언트를 사용한 노트 CRUD 작업 및 사용자 권한 검증
// Next.js Server Actions 패턴으로 서버사이드 데이터 처리

'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { generateAndSaveNoteSummary } from '@/lib/ai/actions'
import { saveNoteTags } from '@/lib/notes/tag-queries'

export async function createNote(formData: FormData) {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
        return {
            error: '로그인이 필요합니다.'
        }
    }

    // 폼 데이터 추출
    const title = formData.get('title') as string
    const content = formData.get('content') as string

    // 제목 기본값 처리
    const noteTitle = title?.trim() || '제목 없음'

    // 기본 데이터 검증
    if (noteTitle.length > 200) {
        return {
            error: '제목은 200자를 초과할 수 없습니다.'
        }
    }

    // Supabase 클라이언트로 노트 생성
    const { error: insertError } = await supabase
        .from('notes')
        .insert({
            user_id: user.id,
            title: noteTitle,
            content: content?.trim() || null
        })
        .select()
        .single()

    if (insertError) {
        console.error('Supabase insert error:', insertError)
        return {
            error: '노트 저장 중 오류가 발생했습니다. 다시 시도해주세요.'
        }
    }

    // 캐시 재검증
    revalidatePath('/notes')
    
    // 성공 시 노트 목록으로 리다이렉트
    redirect('/notes')
}

export async function updateNote(noteId: string, formData: FormData) {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
        return {
            error: '로그인이 필요합니다.'
        }
    }

    // 노트 소유권 검증 및 기존 내용 조회
    const { data: existingNote, error: fetchError } = await supabase
        .from('notes')
        .select('user_id, content')
        .eq('id', noteId)
        .single()

    if (fetchError) {
        console.error('Note fetch error:', fetchError)
        return {
            error: '노트를 찾을 수 없습니다.'
        }
    }

    if (!existingNote || existingNote.user_id !== user.id) {
        return {
            error: '이 노트를 편집할 권한이 없습니다.'
        }
    }

    // 폼 데이터 추출
    const title = formData.get('title') as string
    const content = formData.get('content') as string

    // 제목 기본값 처리
    const noteTitle = title?.trim() || '제목 없음'
    const noteContent = content?.trim() || null

    // 기본 데이터 검증
    if (noteTitle.length > 200) {
        return {
            error: '제목은 200자를 초과할 수 없습니다.'
        }
    }

    // 내용이 변경되었는지 확인
    const contentChanged = existingNote.content !== noteContent
    const shouldUpdateAI = contentChanged && noteContent && noteContent.length >= 50

    // Supabase 클라이언트로 노트 업데이트
    const { error: updateError } = await supabase
        .from('notes')
        .update({
            title: noteTitle,
            content: noteContent,
            updated_at: new Date().toISOString()
        })
        .eq('id', noteId)

    if (updateError) {
        console.error('Supabase update error:', updateError)
        return {
            error: '노트 업데이트 중 오류가 발생했습니다. 다시 시도해주세요.'
        }
    }

    // 내용이 변경되었고 충분한 길이인 경우 AI 요약과 태그 업데이트
    if (shouldUpdateAI) {
        try {
            console.log('🔄 노트 내용이 변경되어 AI 요약과 태그를 업데이트합니다...')
            
            // AI 요약 업데이트 (비동기로 실행, 실패해도 노트 업데이트는 성공으로 처리)
            generateAndSaveNoteSummary(noteId, noteContent)
                .then(result => {
                    if (result.success) {
                        console.log('✅ AI 요약 업데이트 성공')
                    } else {
                        console.error('❌ AI 요약 업데이트 실패:', result.error)
                    }
                })
                .catch(error => {
                    console.error('❌ AI 요약 업데이트 중 오류:', error)
                })

            // AI 태그 업데이트 (비동기로 실행, 실패해도 노트 업데이트는 성공으로 처리)
            saveNoteTags(noteId, user.id, [], 'manual-edit')
                .then(result => {
                    if (result.success) {
                        console.log('✅ AI 태그 업데이트 성공')
                    } else {
                        console.error('❌ AI 태그 업데이트 실패:', result.error)
                    }
                })
                .catch(error => {
                    console.error('❌ AI 태그 업데이트 중 오류:', error)
                })

        } catch (error) {
            console.error('❌ AI 업데이트 중 오류:', error)
            // AI 업데이트 실패해도 노트 업데이트는 성공으로 처리
        }
    }

    // 캐시 재검증
    revalidatePath('/notes')
    revalidatePath(`/notes/${noteId}`)
    
    // 성공 시 노트 상세 페이지로 리다이렉트
    redirect(`/notes/${noteId}`)
}

export async function autoSaveNote(noteId: string, formData: FormData) {
    // 자동 저장용 함수 (리다이렉트 없음)
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
        return {
            error: '로그인이 필요합니다.'
        }
    }

    // 노트 소유권 검증 및 기존 내용 조회
    const { data: existingNote, error: fetchError } = await supabase
        .from('notes')
        .select('user_id, content')
        .eq('id', noteId)
        .single()

    if (fetchError || !existingNote || existingNote.user_id !== user.id) {
        return {
            error: '권한이 없습니다.'
        }
    }

    // 폼 데이터 추출
    const title = formData.get('title') as string
    const content = formData.get('content') as string

    // 제목 기본값 처리
    const noteTitle = title?.trim() || '제목 없음'
    const noteContent = content?.trim() || null

    // 기본 데이터 검증
    if (noteTitle.length > 200) {
        return {
            error: '제목은 200자를 초과할 수 없습니다.'
        }
    }

    // 내용이 변경되었는지 확인
    const contentChanged = existingNote.content !== noteContent
    const shouldUpdateAI = contentChanged && noteContent && noteContent.length >= 50

    // Supabase 클라이언트로 노트 업데이트
    const { error: updateError } = await supabase
        .from('notes')
        .update({
            title: noteTitle,
            content: noteContent,
            updated_at: new Date().toISOString()
        })
        .eq('id', noteId)

    if (updateError) {
        console.error('Auto-save error:', updateError)
        return {
            error: '자동 저장 중 오류가 발생했습니다.'
        }
    }

    // 내용이 변경되었고 충분한 길이인 경우 AI 요약과 태그 업데이트
    if (shouldUpdateAI) {
        try {
            console.log('🔄 자동 저장: 노트 내용이 변경되어 AI 요약과 태그를 업데이트합니다...')
            
            // AI 요약 업데이트 (비동기로 실행, 실패해도 노트 업데이트는 성공으로 처리)
            generateAndSaveNoteSummary(noteId, noteContent)
                .then(result => {
                    if (result.success) {
                        console.log('✅ 자동 저장: AI 요약 업데이트 성공')
                    } else {
                        console.error('❌ 자동 저장: AI 요약 업데이트 실패:', result.error)
                    }
                })
                .catch(error => {
                    console.error('❌ 자동 저장: AI 요약 업데이트 중 오류:', error)
                })

            // AI 태그 업데이트 (비동기로 실행, 실패해도 노트 업데이트는 성공으로 처리)
            saveNoteTags(noteId, user.id, [], 'manual-edit')
                .then(result => {
                    if (result.success) {
                        console.log('✅ 자동 저장: AI 태그 업데이트 성공')
                    } else {
                        console.error('❌ 자동 저장: AI 태그 업데이트 실패:', result.error)
                    }
                })
                .catch(error => {
                    console.error('❌ 자동 저장: AI 태그 업데이트 중 오류:', error)
                })

        } catch (error) {
            console.error('❌ 자동 저장: AI 업데이트 중 오류:', error)
            // AI 업데이트 실패해도 노트 업데이트는 성공으로 처리
        }
    }

    // 캐시 재검증 (자동 저장이므로 가볍게)
    revalidatePath(`/notes/${noteId}`)
    
    return { success: true }
}

export async function deleteNote(noteId: string) {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
        return {
            error: '로그인이 필요합니다.'
        }
    }

    // 노트 소유권 검증
    const { data: existingNote, error: fetchError } = await supabase
        .from('notes')
        .select('user_id')
        .eq('id', noteId)
        .single()

    if (fetchError) {
        console.error('Note fetch error:', fetchError)
        return {
            error: '노트를 찾을 수 없습니다.'
        }
    }

    if (!existingNote || existingNote.user_id !== user.id) {
        return {
            error: '이 노트를 삭제할 권한이 없습니다.'
        }
    }

    // Supabase DELETE 쿼리 실행
    const { error: deleteError } = await supabase
        .from('notes')
        .delete()
        .eq('id', noteId)

    if (deleteError) {
        console.error('Supabase delete error:', deleteError)
        return {
            error: '노트 삭제 중 오류가 발생했습니다. 다시 시도해주세요.'
        }
    }

    // 캐시 재검증
    revalidatePath('/notes')
    
    // 성공 시 노트 목록 페이지로 리다이렉트
    redirect('/notes?deleted=true')
}