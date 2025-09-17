// app/ai/test-summary-only/page.tsx
// AI 요약 기능만 테스트하는 페이지 (데이터베이스 저장 없이)
// 문제 진단을 위해 AI API 호출만 테스트

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { generateAIText } from '@/lib/ai/actions'

export default function TestSummaryOnlyPage() {
  const [result, setResult] = useState<{
    step: string
    success: boolean
    data?: {
      originalText: string
      bulletPoints: string[]
      model: string
      tokens: unknown
    }
    error?: string
    timestamp: string
  } | null>(null)
  const [loading, setLoading] = useState(false)

  const testAISummary = async () => {
    setLoading(true)
    setResult(null)

    try {
      console.log('🧪 AI 요약 테스트 시작 (DB 저장 없이)')
      
      const testContent = `
        이것은 AI 요약 기능을 테스트하기 위한 긴 노트입니다.
        이 노트는 충분히 긴 내용을 포함하고 있어서 AI가 요약을 생성할 수 있을 것입니다.
        요약 기능이 정상적으로 작동한다면 3-6개의 불릿 포인트로 요약이 생성되어야 합니다.
        각 불릿 포인트는 200자 이하로 제한되어야 하고, 핵심 내용만 포함해야 합니다.
        이 테스트를 통해 AI API 호출 과정을 확인할 수 있습니다.
      `

      const prompt = `다음 노트 내용의 핵심을 3-6개의 불릿 포인트로 요약해주세요.
      
      요약 규칙:
      - 각 불릿 포인트는 200자 이하로 작성
      - 핵심 내용만 포함
      - 3-6개 포인트로 제한
      - 불필요한 내용은 제외
      
      노트 내용:
      ${testContent}
      
      요약:`

      console.log('📝 프롬프트:', prompt)
      console.log('📏 내용 길이:', testContent.length)

      // AI 요약 생성 (DB 저장 없이)
      const aiResult = await generateAIText({ prompt })
      
      console.log('🤖 AI 응답:', aiResult)
      
      if (aiResult.success) {
        const summaryText = aiResult.data.text
        const bulletPoints = summaryText
          .split('\n')
          .map(line => line.replace(/^[-*•]\s*/, '').trim())
          .filter(line => line.length > 0 && line.length <= 200)
          .slice(0, 6)

        setResult({
          step: 'AI 요약 생성',
          success: true,
          data: {
            originalText: aiResult.data.text,
            bulletPoints: bulletPoints,
            model: aiResult.data.model,
            tokens: aiResult.data.tokensUsed
          },
          timestamp: new Date().toISOString()
        })
      } else {
        setResult({
          step: 'AI 요약 생성',
          success: false,
          error: aiResult.error,
          timestamp: new Date().toISOString()
        })
      }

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

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">AI 요약 테스트 (DB 저장 없이)</h1>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI 요약 테스트</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={testAISummary} 
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? 'AI 요약 생성 중...' : 'AI 요약 테스트'}
              </Button>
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
                <div className="space-y-4">
                  <p><strong>시간:</strong> {result.timestamp}</p>
                  <p><strong>성공:</strong> {result.success ? 'Yes' : 'No'}</p>
                  
                  {result.success ? (
                    <div className="space-y-4">
                      <div>
                        <p><strong>원본 AI 응답:</strong></p>
                        <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
                          {result.data?.originalText}
                        </pre>
                      </div>
                      
                      <div>
                        <p><strong>처리된 불릿 포인트:</strong></p>
                        <ul className="list-disc list-inside space-y-1">
                          {result.data?.bulletPoints.map((point, index) => (
                            <li key={index} className="text-sm">{point}</li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <p><strong>모델:</strong> {result.data?.model}</p>
                        <p><strong>토큰 사용량:</strong> {JSON.stringify(result.data?.tokens)}</p>
                      </div>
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
              <CardTitle>테스트 결과 해석</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>✅ <strong>성공 시</strong>: AI 요약 기능이 정상 작동합니다. 문제는 데이터베이스 연결에 있습니다.</p>
              <p>❌ <strong>실패 시</strong>: AI API 자체에 문제가 있습니다.</p>
              <p>🔧 <strong>다음 단계</strong>: 성공하면 Supabase 설정을 확인하고, 실패하면 AI API 키를 확인하세요.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
