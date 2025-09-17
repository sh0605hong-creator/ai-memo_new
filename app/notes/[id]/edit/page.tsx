// app/notes/[id]/edit/page.tsx
// 노트 편집 페이지 - 기존 노트의 제목과 내용을 수정할 수 있는 페이지
// 실시간 자동 저장 기능과 포괄적인 에러 처리를 제공
// 사용자 인증 및 노트 소유권 검증을 통한 보안 보장

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getNote } from '@/lib/notes/queries'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { NoteEditForm } from '@/components/notes/note-edit-form'
import { NoteNotFoundPage, NoteUnauthorizedPage, NoteNetworkErrorPage } from '@/components/notes/note-error-pages'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Suspense } from 'react'
import { NoteDetailLoading } from '@/components/notes/note-loading'

interface NoteEditPageProps {
    params: { id: string }
}

// 노트 편집 컨텐츠 컴포넌트
async function NoteEditContent({ noteId, userId }: { noteId: string; userId: string }) {
    try {
        const { data: note, error: noteError } = await getNote(noteId, userId)

        // 노트를 찾을 수 없는 경우
        if (noteError && noteError.includes('찾을 수 없습니다')) {
            return <NoteNotFoundPage />
        }

        // 기타 에러 (권한 등)
        if (noteError || !note) {
            return <NoteUnauthorizedPage />
        }

        return <NoteEditForm note={note} />
        
    } catch (error) {
        console.error('Note edit error:', error)
        return <NoteNetworkErrorPage />
    }
}

export default async function NoteEditPage({ params }: NoteEditPageProps) {
    // 사용자 인증 확인
    const supabase = await createClient()
    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser()

    // 미인증 사용자는 로그인 페이지로 리다이렉트
    if (!user || authError) {
        redirect('/signin')
    }

    // Next.js 15 호환: params await 처리
    const resolvedParams = await params

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                {/* 네비게이션 헤더 */}
                <div className="mb-8">
                    <Link href={`/notes/${resolvedParams.id}`}>
                        <Button 
                            variant="outline" 
                            size="sm"
                            className="hover:bg-gray-100 transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            노트로 돌아가기
                        </Button>
                    </Link>
                </div>

                {/* 편집 폼 */}
                <Suspense fallback={
                    <Card className="shadow-sm">
                        <CardContent className="p-8">
                            <NoteDetailLoading />
                        </CardContent>
                    </Card>
                }>
                    <NoteEditContent noteId={resolvedParams.id} userId={user.id} />
                </Suspense>
            </div>
        </div>
    )
}

export async function generateMetadata({ params }: NoteEditPageProps) {
    try {
        // 메타데이터를 위한 노트 조회
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
            return {
                title: '노트 편집 - AI 메모장',
                description: '노트를 편집하세요',
                robots: 'noindex, nofollow'
            }
        }

        // Next.js 15 호환: params await 처리
        const resolvedParams = await params
        const { data: note } = await getNote(resolvedParams.id, user.id)
        
        if (!note) {
            return {
                title: '노트를 찾을 수 없습니다 - AI 메모장',
                description: '요청한 노트가 존재하지 않습니다',
                robots: 'noindex, nofollow'
            }
        }

        return {
            title: `${note.title} 편집 - AI 메모장`,
            description: `"${note.title}" 노트를 편집하고 있습니다`,
            robots: 'noindex, nofollow' // 편집 페이지는 검색 엔진에 노출되지 않도록
        }
    } catch (error) {
        console.error('Metadata generation error:', error)
        return {
            title: '노트 편집 - AI 메모장',
            description: '노트를 편집하세요'
        }
    }
}
