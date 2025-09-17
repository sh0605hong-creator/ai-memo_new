// components/notes/note-error-pages.tsx
// 노트 관련 에러 상황에 대한 전용 페이지 컴포넌트들
// 404, 권한 오류, 네트워크 오류 등 다양한 에러 상황 처리
// 사용자 친화적인 메시지와 적절한 액션 버튼 제공

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, Lock, Wifi, ArrowLeft, Home, RefreshCw } from 'lucide-react'
import Link from 'next/link'

export function NoteNotFoundPage() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-8 px-4">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertTriangle className="w-8 h-8 text-gray-400" />
                    </div>
                    <CardTitle className="text-xl font-semibold text-gray-900">
                        노트를 찾을 수 없습니다
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-gray-600">
                        요청한 노트가 존재하지 않거나 삭제되었습니다.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2 justify-center">
                        <Link href="/notes">
                            <Button variant="default" size="sm" className="w-full sm:w-auto">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                노트 목록
                            </Button>
                        </Link>
                        <Link href="/">
                            <Button variant="outline" size="sm" className="w-full sm:w-auto">
                                <Home className="w-4 h-4 mr-2" />
                                홈으로
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export function NoteUnauthorizedPage() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-8 px-4">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Lock className="w-8 h-8 text-red-500" />
                    </div>
                    <CardTitle className="text-xl font-semibold text-gray-900">
                        접근 권한이 없습니다
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-gray-600">
                        이 노트에 접근할 권한이 없습니다. 본인이 작성한 노트만 볼 수 있습니다.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2 justify-center">
                        <Link href="/notes">
                            <Button variant="default" size="sm" className="w-full sm:w-auto">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                내 노트 목록
                            </Button>
                        </Link>
                        <Link href="/">
                            <Button variant="outline" size="sm" className="w-full sm:w-auto">
                                <Home className="w-4 h-4 mr-2" />
                                홈으로
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export function NoteNetworkErrorPage({ onRetry }: { onRetry?: () => void }) {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-8 px-4">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Wifi className="w-8 h-8 text-orange-500" />
                    </div>
                    <CardTitle className="text-xl font-semibold text-gray-900">
                        연결 오류
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-gray-600">
                        네트워크 연결에 문제가 발생했습니다. 잠시 후 다시 시도해주세요.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2 justify-center">
                        {onRetry && (
                            <Button 
                                variant="default" 
                                size="sm" 
                                onClick={onRetry}
                                className="w-full sm:w-auto"
                            >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                다시 시도
                            </Button>
                        )}
                        <Link href="/notes">
                            <Button variant="outline" size="sm" className="w-full sm:w-auto">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                노트 목록
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
