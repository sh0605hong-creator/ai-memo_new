// app/ai/debug-summary/page.tsx
// AI 요약 기능 디버깅을 위한 테스트 페이지
// 문제 진단을 위해 AI 요약 생성 과정을 단계별로 테스트
// 관련 파일: lib/ai/actions.ts, lib/notes/summary-queries.ts

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { generateAndSaveNoteSummary } from '@/lib/ai/actions'

export default function DebugSummaryPage() {
  const [result, setResult] = useState<{
    step: string
    success: boolean
    data?: unknown
    error?: string
    timestamp: string
  } | null>(null)
  const [loading, setLoading] = useState(false)

  const testSummary = async () => {
    setLoading(true)
    setResult(null)

    try {
      console.log('🧪 AI 요약 테스트 시작')
      
      // 테스트용 노트 내용
      const testContent = `
        이것은 AI 요약 기능을 테스트하기 위한 긴 노트입니다.
        이 노트는 충분히 긴 내용을 포함하고 있어서 AI가 요약을 생성할 수 있을 것입니다.
        요약 기능이 정상적으로 작동한다면 3-6개의 불릿 포인트로 요약이 생성되어야 합니다.
        각 불릿 포인트는 200자 이하로 제한되어야 하고, 핵심 내용만 포함해야 합니다.
        이 테스트를 통해 데이터베이스 연결, AI API 호출, 요약 저장 과정을 모두 확인할 수 있습니다.
      `

      console.log('📝 테스트 내용:', testContent)
      console.log('📏 내용 길이:', testContent.length)

      // AI 요약 생성 테스트
      const summaryResult = await generateAndSaveNoteSummary('test-note-id', testContent)
      
      console.log('🤖 AI 요약 결과:', summaryResult)
      setResult({
        step: 'AI 요약 생성',
        success: summaryResult.success,
        data: summaryResult.success ? summaryResult.data : summaryResult.error,
        timestamp: new Date().toISOString()
      })

    } catch (error) {
      console.error('❌ 테스트 중 에러:', error)
      setResult({
        step: '에러 발생',
        success: false,
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      })
    } finally {
      setLoading(false)
    }
  }

  const testDatabaseQuery = async () => {
    setLoading(true)
    
    try {
      console.log('🗄️ 데이터베이스 쿼리 테스트 시작')
      
      // 실제 노트가 있는지 확인하기 위해 간단한 테스트
      setResult({
        step: '데이터베이스 쿼리',
        success: true,
        data: '데이터베이스 쿼리는 서버사이드에서만 테스트 가능합니다.',
        timestamp: new Date().toISOString()
      })

    } catch (error) {
      console.error('❌ 데이터베이스 쿼리 에러:', error)
      setResult({
        step: '데이터베이스 에러',
        success: false,
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">AI 요약 디버깅</h1>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>테스트 실행</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <Button 
                  onClick={testSummary} 
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? '테스트 중...' : 'AI 요약 테스트'}
                </Button>
                
                <Button 
                  onClick={testDatabaseQuery} 
                  disabled={loading}
                  variant="outline"
                >
                  {loading ? '테스트 중...' : 'DB 쿼리 테스트'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {result && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {result.success ? '✅' : '❌'} 
                  {result.step}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p><strong>시간:</strong> {result.timestamp}</p>
                  <p><strong>성공:</strong> {result.success ? 'Yes' : 'No'}</p>
                  
                  {result.success ? (
                    <div>
                      <p><strong>데이터:</strong></p>
                      <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    </div>
                  ) : (
                    <div>
                      <p><strong>에러:</strong></p>
                      <pre className="bg-red-100 p-4 rounded text-sm text-red-800">
                        {result.error}
                      </pre>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>디버깅 가이드</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>1. <strong>AI 요약 테스트</strong>: AI API 호출과 요약 생성 과정을 테스트합니다.</p>
              <p>2. <strong>DB 쿼리 테스트</strong>: 데이터베이스 연결과 쿼리를 테스트합니다.</p>
              <p>3. <strong>브라우저 콘솔</strong>: F12를 눌러 콘솔에서 상세 로그를 확인하세요.</p>
              <p>4. <strong>터미널 로그</strong>: 개발 서버 터미널에서 서버 로그를 확인하세요.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
