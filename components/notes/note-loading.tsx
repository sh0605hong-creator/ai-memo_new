// components/notes/note-loading.tsx
// 노트 상세 페이지 로딩 상태를 표시하는 컴포넌트
// 스켈레톤 UI로 실제 콘텐츠 구조와 유사한 로딩 화면 제공
// 사용자 경험을 향상시키는 부드러운 애니메이션 효과

export function NoteDetailLoading() {
    return (
        <div className="animate-pulse">
            {/* 헤더 스켈레톤 */}
            <div className="border-b border-gray-200 pb-6 mb-8">
                {/* 제목 스켈레톤 */}
                <div className="h-10 bg-gray-200 rounded-md mb-4 w-3/4"></div>
                
                {/* 메타데이터 스켈레톤 */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="h-4 bg-gray-200 rounded w-32"></div>
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                </div>
            </div>

            {/* 본문 스켈레톤 */}
            <div className="space-y-4 mb-8">
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-11/12"></div>
                <div className="h-4 bg-gray-200 rounded w-4/5"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>

            {/* 액션 버튼 스켈레톤 */}
            <div className="border-t border-gray-200 pt-6">
                <div className="flex flex-col sm:flex-row gap-3 sm:justify-between">
                    <div className="flex gap-2">
                        <div className="h-8 bg-gray-200 rounded w-16"></div>
                        <div className="h-8 bg-gray-200 rounded w-16"></div>
                    </div>
                    <div className="flex gap-2">
                        <div className="h-8 bg-gray-200 rounded w-20"></div>
                        <div className="h-8 bg-gray-200 rounded w-16"></div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export function NoteCardLoading() {
    return (
        <div className="animate-pulse">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                {/* 제목 */}
                <div className="h-6 bg-gray-200 rounded mb-3 w-3/4"></div>
                
                {/* 날짜 */}
                <div className="h-4 bg-gray-200 rounded mb-4 w-1/3"></div>
                
                {/* 내용 미리보기 */}
                <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-4/5"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
            </div>
        </div>
    )
}

export function NotesLoading() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
                <NoteCardLoading key={i} />
            ))}
        </div>
    )
}