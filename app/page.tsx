import { createClient } from '@/lib/supabase/server'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LogoutDialog } from '@/components/auth/logout-dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { PenTool, Search, Tag, Download, Clock, Sparkles, Brain, Zap, Shield, ArrowRight, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { getNotes } from '@/lib/notes/queries'

export default async function HomePage() {
    // 로그인 확인 - getUser()를 사용하여 서버에서 인증 확인
    const supabase = await createClient()
    const {
        data: { user },
        error
    } = await supabase.auth.getUser()

    // 로그인한 사용자는 기존 대시보드로
    if (!error && user) {
        return <AuthenticatedDashboard user={user} />
    }

    // 로그인하지 않은 사용자는 랜딩 페이지 표시
    return <LandingPage />
}

// 로그인한 사용자를 위한 대시보드
async function AuthenticatedDashboard({ user }: { user: { id: string; email?: string } }) {
    // 최근 메모 3개 조회
    const { data: recentNotesData } = await getNotes(user.id, 1, 3)

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* 헤더 */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                AI 메모장
                            </h1>
                            <p className="text-gray-600 mt-1">
                                안녕하세요, {user.email}님! 👋
                            </p>
                        </div>
                        <LogoutDialog />
                    </div>
                </div>

                {/* 환영 메시지 */}
                <Card className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                    <CardHeader>
                        <CardTitle className="text-blue-900">
                            대시보드에 오신 것을 환영합니다!
                        </CardTitle>
                        <CardDescription className="text-blue-700">
                            AI의 도움을 받아 똑똑하게 메모를 관리해보세요.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link href="/notes/new">
                            <Button className="bg-blue-600 hover:bg-blue-700">
                                첫 번째 메모 작성하기
                            </Button>
                        </Link>
                    </CardContent>
                </Card>

                {/* 기능 카드들 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <Card className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                                <PenTool className="w-6 h-6 text-green-600" />
                            </div>
                            <CardTitle className="text-lg">메모 작성</CardTitle>
                            <CardDescription>
                                텍스트 및 음성으로 메모를 작성하세요
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                                <Tag className="w-6 h-6 text-purple-600" />
                            </div>
                            <CardTitle className="text-lg">AI 태깅</CardTitle>
                            <CardDescription>
                                AI가 자동으로 태그를 생성합니다
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
                                <Search className="w-6 h-6 text-orange-600" />
                            </div>
                            <CardTitle className="text-lg">
                                스마트 검색
                            </CardTitle>
                            <CardDescription>
                                강력한 검색과 필터링 기능
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                                <Download className="w-6 h-6 text-blue-600" />
                            </div>
                            <CardTitle className="text-lg">
                                데이터 내보내기
                            </CardTitle>
                            <CardDescription>
                                메모를 다양한 형식으로 내보내기
                            </CardDescription>
                        </CardHeader>
                    </Card>
                </div>

                {/* 최근 메모 */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="flex items-center">
                                    <Clock className="w-5 h-5 mr-2" />
                                    최근 메모
                                </CardTitle>
                                <CardDescription>
                                    {recentNotesData?.notes.length ? 
                                        `최근 작성된 ${recentNotesData.notes.length}개의 메모` :
                                        '아직 작성된 메모가 없습니다'
                                    }
                                </CardDescription>
                            </div>
                            <Link href="/notes">
                                <Button variant="outline" size="sm">
                                    전체 보기
                                </Button>
                            </Link>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {recentNotesData?.notes.length ? (
                            <div className="space-y-3">
                                {recentNotesData.notes.map((note) => (
                                    <Link 
                                        key={note.id} 
                                        href={`/notes/${note.id}`}
                                        className="block p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                                    >
                                        <h4 className="font-medium text-gray-900 mb-1">
                                            {note.title}
                                        </h4>
                                        <p className="text-sm text-gray-600 line-clamp-2 overflow-hidden" style={{
                                            display: '-webkit-box',
                                            WebkitLineClamp: 2,
                                            WebkitBoxOrient: 'vertical'
                                        }}>
                                            {note.content || '내용 없음'}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-2">
                                            {note.updatedAt?.toLocaleDateString('ko-KR', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </p>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                icon={PenTool}
                                title="첫 번째 메모를 작성해보세요"
                                description="AI가 자동으로 요약하고 태그를 생성해드립니다. 지금 시작해보세요!"
                                action={{
                                    label: "메모 작성하기",
                                    href: "/notes/new"
                                }}
                                size="md"
                            />
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

// 로그인하지 않은 사용자를 위한 랜딩 페이지
function LandingPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
            {/* 헤더 */}
            <header className="border-b bg-white/80 backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-6">
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                                <Brain className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-xl font-bold text-gray-900">AI 메모장</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <Link href="/signin">
                                <Button variant="ghost">로그인</Button>
                            </Link>
                            <Link href="/signup">
                                <Button className="bg-blue-600 hover:bg-blue-700">
                                    시작하기
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            {/* 히어로 섹션 */}
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto text-center">
                    <div className="max-w-4xl mx-auto">
                        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
                            AI와 함께하는
                            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                똑똑한 메모
                            </span>
                        </h1>
                        <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                            인공지능이 자동으로 요약하고 태그를 생성해주는 
                            <br className="hidden sm:block" />
                            혁신적인 메모 관리 플랫폼
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link href="/signup">
                                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 px-8 py-3 text-lg">
                                    무료로 시작하기
                                    <ArrowRight className="ml-2 w-5 h-5" />
                                </Button>
                            </Link>
                            <Link href="/signin">
                                <Button size="lg" variant="outline" className="px-8 py-3 text-lg">
                                    로그인
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* 주요 기능 섹션 */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            강력한 AI 기능들
                        </h2>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                            최신 AI 기술로 메모 관리를 완전히 새롭게 경험해보세요
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {/* AI 요약 */}
                        <Card className="p-8 hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-6">
                                <Sparkles className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-4">AI 자동 요약</h3>
                            <p className="text-gray-600 mb-6">
                                긴 메모를 AI가 핵심 내용만 추출하여 3-6개의 불릿 포인트로 자동 요약해드립니다.
                            </p>
                            <div className="flex items-center text-blue-600 font-medium">
                                <CheckCircle className="w-5 h-5 mr-2" />
                                즉시 요약 생성
                            </div>
                        </Card>

                        {/* AI 태깅 */}
                        <Card className="p-8 hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-teal-500 rounded-2xl flex items-center justify-center mb-6">
                                <Tag className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-4">스마트 태깅</h3>
                            <p className="text-gray-600 mb-6">
                                메모 내용을 분석하여 관련성 높은 태그를 자동으로 생성하고 분류해드립니다.
                            </p>
                            <div className="flex items-center text-blue-600 font-medium">
                                <CheckCircle className="w-5 h-5 mr-2" />
                                최대 6개 태그 자동 생성
                            </div>
                        </Card>

                        {/* 스마트 검색 */}
                        <Card className="p-8 hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                            <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mb-6">
                                <Search className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-4">지능형 검색</h3>
                            <p className="text-gray-600 mb-6">
                                태그, 내용, 제목을 통한 강력한 검색 기능으로 원하는 메모를 빠르게 찾아보세요.
                            </p>
                            <div className="flex items-center text-blue-600 font-medium">
                                <CheckCircle className="w-5 h-5 mr-2" />
                                실시간 검색 결과
                            </div>
                        </Card>

                        {/* 보안 */}
                        <Card className="p-8 hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                            <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-2xl flex items-center justify-center mb-6">
                                <Shield className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-4">완벽한 보안</h3>
                            <p className="text-gray-600 mb-6">
                                Supabase 기반의 강력한 보안 시스템으로 개인정보와 메모를 안전하게 보호합니다.
                            </p>
                            <div className="flex items-center text-blue-600 font-medium">
                                <CheckCircle className="w-5 h-5 mr-2" />
                                엔드투엔드 암호화
                            </div>
                        </Card>

                        {/* 빠른 작성 */}
                        <Card className="p-8 hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                            <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mb-6">
                                <Zap className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-4">빠른 작성</h3>
                            <p className="text-gray-600 mb-6">
                                직관적인 인터페이스로 메모를 빠르게 작성하고 자동 저장 기능을 제공합니다.
                            </p>
                            <div className="flex items-center text-blue-600 font-medium">
                                <CheckCircle className="w-5 h-5 mr-2" />
                                자동 저장
                            </div>
                        </Card>

                        {/* 데이터 내보내기 */}
                        <Card className="p-8 hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                            <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-500 rounded-2xl flex items-center justify-center mb-6">
                                <Download className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-4">데이터 내보내기</h3>
                            <p className="text-gray-600 mb-6">
                                메모를 다양한 형식으로 내보내어 언제든지 백업하고 다른 도구에서 활용할 수 있습니다.
                            </p>
                            <div className="flex items-center text-blue-600 font-medium">
                                <CheckCircle className="w-5 h-5 mr-2" />
                                다중 형식 지원
                            </div>
                        </Card>
                    </div>
                </div>
            </section>

            {/* CTA 섹션 */}
            <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600">
                <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
                    <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                        지금 시작해보세요
                    </h2>
                    <p className="text-xl text-blue-100 mb-8">
                        무료로 가입하고 AI의 도움을 받아 더 똑똑하게 메모를 관리해보세요
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/signup">
                            <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 text-lg font-semibold">
                                무료로 시작하기
                                <ArrowRight className="ml-2 w-5 h-5" />
                            </Button>
                        </Link>
                        <Link href="/signin">
                            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600 px-8 py-3 text-lg">
                                로그인
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* 푸터 */}
            <footer className="bg-gray-900 text-white py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <div className="flex items-center justify-center space-x-2 mb-4">
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                                <Brain className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-xl font-bold">AI 메모장</span>
                        </div>
                        <p className="text-gray-400 mb-4">
                            AI의 도움을 받아 효율적으로 메모를 관리하세요
                        </p>
                        <p className="text-sm text-gray-500">
                            © 2024 AI 메모장. All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    )
}

export const metadata = {
    title: 'AI 메모장 - 똑똑한 메모 관리',
    description: 'AI의 도움을 받아 효율적으로 메모를 관리하세요'
}
