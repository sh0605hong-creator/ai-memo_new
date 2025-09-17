// app/notes/[id]/page.tsx
// 노트 상세 페이지 - 개별 노트의 전체 내용을 상세히 표시
// 향상된 UI/UX와 완전한 에러 처리를 제공하는 노트 조회 페이지
// SEO 최적화된 메타데이터와 접근성을 고려한 디자인

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getNote } from '@/lib/notes/queries'
import { getNoteWithSummary } from '@/lib/notes/summary-queries'
import { getNoteWithTags } from '@/lib/notes/tag-queries'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { NoteDetailWithTags } from '@/components/notes/note-detail-with-tags'
import { NoteNotFoundPage, NoteUnauthorizedPage, NoteNetworkErrorPage } from '@/components/notes/note-error-pages'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Suspense } from 'react'
import { NoteDetailLoading } from '@/components/notes/note-loading'

interface NoteDetailPageProps {
    params: { id: string }
}

// 노트 상세 컨텐츠 컴포넌트
async function NoteDetailContent({ noteId, userId }: { noteId: string; userId: string }) {
    try {
        const [noteResult, summaryResult, tagsResult] = await Promise.all([
            getNote(noteId, userId),
            getNoteWithSummary(noteId, userId),
            getNoteWithTags(noteId, userId)
        ])

        const { data: note, error: noteError } = noteResult

        // 노트를 찾을 수 없는 경우
        if (noteError && noteError.includes('찾을 수 없습니다')) {
            return <NoteNotFoundPage />
        }

        // 기타 에러 (권한 등)
        if (noteError || !note) {
            return <NoteUnauthorizedPage />
        }

        // 요약 정보 처리
        const summaryData = summaryResult.success ? summaryResult.data : { hasSummary: false }
        
        // 태그 정보 처리
        const tagsData = tagsResult.success ? tagsResult.data : { hasTags: false, tags: [] }

        return (
            <NoteDetailWithTags
                note={note}
                initialSummary={summaryData.summary || null}
                hasSummary={summaryData.hasSummary}
                initialTags={tagsData.tags || []}
                hasTags={tagsData.hasTags}
            />
        )
    } catch (error) {
        console.error('Note detail error:', error)
        return <NoteNetworkErrorPage />
    }
}

export default async function NoteDetailPage({ params }: NoteDetailPageProps) {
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
                    <Link href="/notes">
                        <Button 
                            variant="outline" 
                            size="sm"
                            className="hover:bg-gray-100 transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            목록으로 돌아가기
                        </Button>
                    </Link>
                </div>

                {/* 노트 내용 */}
                <Suspense fallback={
                    <div className="space-y-6">
                        <Card className="shadow-sm">
                            <CardContent className="p-8">
                                <NoteDetailLoading />
                            </CardContent>
                        </Card>
                        <div className="space-y-4">
                            <h2 className="text-lg font-semibold text-gray-900">AI 요약</h2>
                            <Card className="w-full">
                                <CardContent className="p-6">
                                    <div className="space-y-3">
                                        <div className="h-4 bg-gray-200 rounded animate-pulse" />
                                        <div className="h-4 bg-gray-200 rounded animate-pulse w-4/5" />
                                        <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                }>
                    <NoteDetailContent noteId={resolvedParams.id} userId={user.id} />
                </Suspense>
            </div>
        </div>
    )
}

export async function generateMetadata({ params }: NoteDetailPageProps) {
    try {
        // 메타데이터를 위한 노트 조회
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
            return {
                title: '노트 - AI 메모장',
                description: '노트를 확인하세요',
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

        // 메타 설명을 위한 내용 정리
        const description = note.content 
            ? note.content.replace(/\n/g, ' ').slice(0, 160) + '...'
            : '노트 내용을 확인하세요'

        return {
            title: `${note.title} - AI 메모장`,
            description,
            openGraph: {
                title: note.title,
                description,
                type: 'article',
                publishedTime: note.createdAt?.toISOString(),
                modifiedTime: note.updatedAt?.toISOString(),
            },
            twitter: {
                card: 'summary',
                title: note.title,
                description,
            }
        }
    } catch (error) {
        console.error('Metadata generation error:', error)
        return {
            title: '노트 - AI 메모장',
            description: '노트를 확인하세요'
        }
    }
}
