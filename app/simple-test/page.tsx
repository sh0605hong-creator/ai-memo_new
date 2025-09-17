// app/simple-test/page.tsx
// 간단한 테스트 페이지
// 404 에러 해결을 위한 기본 페이지

export default function SimpleTestPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          🎉 페이지가 정상 작동합니다!
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Next.js 앱이 정상적으로 실행되고 있습니다.
        </p>
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            현재 시간: {new Date().toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">
            환경: {process.env.NODE_ENV}
          </p>
        </div>
      </div>
    </div>
  )
}
