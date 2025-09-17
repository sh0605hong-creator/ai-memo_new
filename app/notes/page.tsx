// app/notes/page.tsx
// 노트 목록 페이지 - 사용자의 모든 노트를 페이지네이션과 함께 표시
// 실시간 데이터 조회와 반응형 그리드 레이아웃 제공
// 검색 파라미터를 통한 페이지네이션 지원

import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus, Loader2, Home, X } from 'lucide-react'
import { getNotes, getNotesByTag } from '@/lib/notes/queries'
import type { SortOption } from '@/lib/notes/queries'
import { NoteList } from '@/components/notes/note-list'
import { Pagination } from '@/components/notes/pagination'
import { SuccessMessage } from '@/components/notes/success-message'
import { SortSelect } from '@/components/notes/sort-select'
import { Suspense } from 'react'

interface NotesPageProps {
    searchParams: { page?: string; sort?: string; tag?: string }
}

// 로딩 컴포넌트
function NotesLoading() {
    return (
        <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            <span className="ml-2 text-gray-500">노트를 불러오는 중...</span>
        </div>
    )
}

// 에러 컴포넌트
function NotesError({ message }: { message: string }) {
    return (
        <div className="text-center py-16">
            <div className="text-red-500 mb-4">⚠️</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
                오류가 발생했습니다
            </h3>
            <p className="text-gray-500 mb-6">{message}</p>
            <Button onClick={() => window.location.reload()}>
                다시 시도
            </Button>
        </div>
    )
}

export default async function NotesPage({ searchParams }: NotesPageProps) {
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

    // Next.js 15 호환: searchParams await 처리
    const resolvedSearchParams = await searchParams
    
    // 페이지 번호 파싱 (기본값: 1)
    const currentPage = Math.max(1, parseInt(resolvedSearchParams.page || '1', 10))
    
    // 정렬 옵션 파싱 (기본값: 최신 수정순)
    const sortBy = (resolvedSearchParams.sort as SortOption) || 'updated_desc'
    // console.log('🔍 sortBy 파싱 결과:', { sortBy, type: typeof sortBy })
    
    // 태그 파라미터 확인 및 URL 디코딩
    const tagFilter = resolvedSearchParams.tag ? decodeURIComponent(resolvedSearchParams.tag) : undefined

    // 노트 목록 조회 (태그 필터링 적용)
    const { data: notesData, error: notesError } = tagFilter 
        ? await getNotesByTag(user.id, tagFilter, currentPage, 10, String(sortBy) as SortOption)
        : await getNotes(user.id, currentPage, 10, String(sortBy) as SortOption)

    if (notesError) {
        return (
            <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
                <div className="max-w-6xl mx-auto">
                    {/* 네비게이션 */}
                    <div className="mb-6">
                        <Link href="/">
                            <Button variant="outline" size="sm">
                                <Home className="w-4 h-4 mr-2" />
                                홈으로 돌아가기
                            </Button>
                        </Link>
                    </div>

                    <div className="flex justify-between items-center mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">내 노트</h1>
                        <Link href="/notes/new">
                            <Button>
                                <Plus className="w-4 h-4 mr-2" />
                                새 노트 작성
                            </Button>
                        </Link>
                    </div>
                    <NotesError message={notesError} />
                </div>
            </div>
        )
    }

    const { notes, totalCount, totalPages, hasNextPage, hasPrevPage } = notesData!

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            {/* 성공 메시지 */}
            <SuccessMessage />
            
            <div className="max-w-6xl mx-auto">
                {/* 네비게이션 */}
                <div className="mb-6">
                    <Link href="/">
                        <Button variant="outline" size="sm">
                            <Home className="w-4 h-4 mr-2" />
                            홈으로 돌아가기
                        </Button>
                    </Link>
                </div>

                <div className="flex flex-col gap-6 mb-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                {tagFilter ? `"${tagFilter}" 태그 노트` : '내 노트'}
                            </h1>
                            {totalCount > 0 && (
                                <p className="text-gray-600 mt-1">
                                    {tagFilter ? `"${tagFilter}" 태그로 필터링된 ` : '총 '}{totalCount}개의 노트
                                </p>
                            )}
                            {tagFilter && (
                                <div className="mt-2">
                                    <Link href="/notes">
                                        <Button variant="outline" size="sm" className="text-xs">
                                            <X className="w-3 h-3 mr-1" />
                                            태그 필터 해제
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </div>
                        <Link href="/notes/new">
                            <Button>
                                <Plus className="w-4 h-4 mr-2" />
                                새 노트 작성
                            </Button>
                        </Link>
                    </div>
                    
                    {/* 정렬 옵션 */}
                    {totalCount > 0 && (
                        <div className="flex justify-between items-center">
                            <div className="flex-1">
                                <SortSelect />
                            </div>
                        </div>
                    )}
                </div>
                
                <Suspense fallback={<NotesLoading />}>
                    <NoteList 
                        notes={notes} 
                        isEmpty={notes.length === 0}
                        emptyMessage={tagFilter ? `"${tagFilter}" 태그가 있는 노트가 없습니다.` : undefined}
                    />
                </Suspense>

                {/* 페이지네이션 */}
                {totalPages > 1 && (
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        hasNextPage={hasNextPage}
                        hasPrevPage={hasPrevPage}
                    />
                )}
            </div>
        </div>
    )
}

export const metadata = {
    title: '내 노트 - AI 메모장',
    description: '작성한 노트들을 확인하고 관리하세요'
}
