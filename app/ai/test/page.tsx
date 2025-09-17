// app/ai/test/page.tsx
// AI 기능 테스트를 위한 개발자 전용 페이지
// Gemini API 연동 상태 확인 및 기본 텍스트 생성 테스트
// 프로덕션 환경에서는 접근 불가

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'
import {
  generateAITextForTest,
  checkAIHealth,
  testAIGeneration,
  getAIServiceStatus
} from '@/lib/ai/actions'

export default function AITestPage() {
  interface ApiResult {
    success: boolean
    data?: unknown
    error?: string
  }

  const [healthResult, setHealthResult] = useState<ApiResult | null>(null)
  const [statusResult, setStatusResult] = useState<ApiResult | null>(null)
  const [generationResult, setGenerationResult] = useState<ApiResult | null>(null)
  const [customPrompt, setCustomPrompt] = useState('')
  const [customResult, setCustomResult] = useState<ApiResult | null>(null)
  const [loading, setLoading] = useState<{
    health: boolean
    status: boolean
    generation: boolean
    custom: boolean
  }>({
    health: false,
    status: false,
    generation: false,
    custom: false
  })

  const handleHealthCheck = async () => {
    setLoading(prev => ({ ...prev, health: true }))
    try {
      const result = await checkAIHealth()
      setHealthResult(result)
    } catch (error) {
      setHealthResult({ success: false, error: String(error) })
    } finally {
      setLoading(prev => ({ ...prev, health: false }))
    }
  }

  const handleStatusCheck = async () => {
    setLoading(prev => ({ ...prev, status: true }))
    try {
      const result = await getAIServiceStatus()
      setStatusResult(result)
    } catch (error) {
      setStatusResult({ success: false, error: String(error) })
    } finally {
      setLoading(prev => ({ ...prev, status: false }))
    }
  }

  const handleTestGeneration = async () => {
    setLoading(prev => ({ ...prev, generation: true }))
    try {
      const result = await testAIGeneration()
      setGenerationResult(result)
    } catch (error) {
      setGenerationResult({ success: false, error: String(error) })
    } finally {
      setLoading(prev => ({ ...prev, generation: false }))
    }
  }

  const handleCustomGeneration = async () => {
    if (!customPrompt.trim()) return

    setLoading(prev => ({ ...prev, custom: true }))
    try {
      const result = await generateAITextForTest({ prompt: customPrompt })
      setCustomResult(result)
    } catch (error) {
      setCustomResult({ success: false, error: String(error) })
    } finally {
      setLoading(prev => ({ ...prev, custom: false }))
    }
  }

  const handleRunAllTests = async () => {
    // 모든 테스트를 순차적으로 실행
    await handleHealthCheck()
    await new Promise(resolve => setTimeout(resolve, 1000)) // 1초 대기
    await handleStatusCheck()
    await new Promise(resolve => setTimeout(resolve, 1000)) // 1초 대기
    await handleTestGeneration()
  }

  const StatusIcon = ({ success }: { success?: boolean }) => {
    if (success === true) return <CheckCircle className="w-5 h-5 text-green-600" />
    if (success === false) return <XCircle className="w-5 h-5 text-red-600" />
    return <AlertTriangle className="w-5 h-5 text-yellow-600" />
  }

  const ResultCard = ({ 
    title, 
    result, 
    loading: isLoading, 
    onTest 
  }: {
    title: string
    result: ApiResult | null
    loading: boolean
    onTest: () => void
  }) => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {result && <StatusIcon success={result.success} />}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={onTest} 
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              테스트 중...
            </>
          ) : (
            '테스트 실행'
          )}
        </Button>
        
        {result && (
          <div className="mt-4">
            {result.success ? (
              <div className="space-y-3">
                <div className="bg-green-50 border border-green-200 rounded p-3">
                  <h6 className="font-medium text-green-800 mb-2">성공!</h6>
                  {typeof result.data === 'string' ? (
                    <p className="text-green-700">{result.data}</p>
                  ) : (
                    <div className="text-green-700">
                      <p>응답 데이터를 받았습니다.</p>
                    </div>
                  )}
                </div>
                <details className="bg-gray-50 rounded">
                  <summary className="p-2 cursor-pointer text-sm font-medium">전체 응답 데이터 보기</summary>
                  <pre className="bg-gray-100 p-3 text-xs overflow-auto max-h-60">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </details>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-red-50 border border-red-200 rounded p-3">
                  <h6 className="font-medium text-red-800 mb-2">실패!</h6>
                  <p className="text-red-700">{result.error || '알 수 없는 오류'}</p>
                </div>
                <details className="bg-gray-50 rounded">
                  <summary className="p-2 cursor-pointer text-sm font-medium">전체 오류 데이터 보기</summary>
                  <pre className="bg-gray-100 p-3 text-xs overflow-auto max-h-60">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </details>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">AI 기능 테스트</h1>
        <p className="text-gray-600">
          Gemini API 연동 상태를 확인하고 기본 기능을 테스트합니다.
        </p>
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-sm text-yellow-800">
            ⚠️ 이 페이지는 개발/테스트 목적으로만 사용됩니다. 프로덕션 환경에서는 접근할 수 없습니다.
          </p>
        </div>
        
        {/* 테스트 안내 */}
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <h3 className="text-sm font-medium text-blue-800 mb-2">테스트 안내:</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• <strong>헬스체크:</strong> API 연결 상태와 기본 설정을 확인합니다</li>
            <li>• <strong>서비스 상태:</strong> 현재 AI 서비스의 상세 상태를 조회합니다</li>
            <li>• <strong>기본 텍스트 생성:</strong> 간단한 텍스트 생성 테스트를 실행합니다</li>
            <li>• <strong>커스텀 프롬프트:</strong> 직접 입력한 프롬프트로 AI 응답을 테스트합니다</li>
          </ul>
        </div>
      </div>

      {/* 전체 테스트 실행 버튼 */}
      <div className="mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <div className="flex-1">
                <h3 className="font-semibold mb-1">전체 테스트 실행</h3>
                <p className="text-sm text-gray-600">
                  헬스체크, 서비스 상태, 기본 텍스트 생성을 한번에 테스트합니다.
                </p>
              </div>
              <Button 
                onClick={handleRunAllTests}
                disabled={loading.health || loading.status || loading.generation}
                className="w-full sm:w-auto"
                size="lg"
              >
                {loading.health || loading.status || loading.generation ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    테스트 실행 중...
                  </>
                ) : (
                  '전체 테스트 실행'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <ResultCard
          title="헬스체크"
          result={healthResult}
          loading={loading.health}
          onTest={handleHealthCheck}
        />

        <ResultCard
          title="서비스 상태"
          result={statusResult}
          loading={loading.status}
          onTest={handleStatusCheck}
        />

        <ResultCard
          title="기본 텍스트 생성"
          result={generationResult}
          loading={loading.generation}
          onTest={handleTestGeneration}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {customResult && <StatusIcon success={customResult.success} />}
            커스텀 프롬프트 테스트
          </CardTitle>
          <CardDescription>
            원하는 프롬프트로 AI 텍스트 생성을 테스트할 수 있습니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 예제 프롬프트 버튼들 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">빠른 테스트 예제:</label>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCustomPrompt('안녕하세요! 오늘 날씨는 어때요?')}
              >
                인사 테스트
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCustomPrompt('다음 문장을 한국어로 번역해주세요: "Hello, how are you today?"')}
              >
                번역 테스트
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCustomPrompt('프로그래밍에서 변수란 무엇인지 간단히 설명해주세요.')}
              >
                설명 테스트
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCustomPrompt('창의적인 이야기를 짧게 써주세요. 주제: 우주 여행')}
              >
                창작 테스트
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="custom-prompt" className="text-sm font-medium">
              프롬프트
            </label>
            <Textarea
              id="custom-prompt"
              placeholder="AI에게 보낼 프롬프트를 입력하세요..."
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              rows={4}
            />
          </div>
          
          <Button 
            onClick={handleCustomGeneration}
            disabled={loading.custom || !customPrompt.trim()}
            className="w-full"
          >
            {loading.custom ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                생성 중...
              </>
            ) : (
              'AI 텍스트 생성'
            )}
          </Button>

          {customResult && (
            <div className="mt-4">
              <h4 className="font-medium mb-2">결과:</h4>
              {customResult.success ? (
                <div className="bg-green-50 border border-green-200 rounded p-4">
                  <div className="text-green-800">
                    <h5 className="font-medium mb-2">생성된 텍스트:</h5>
                    <p className="whitespace-pre-wrap">{typeof customResult.data === 'string' ? customResult.data : JSON.stringify(customResult.data) || '결과 없음'}</p>
                  </div>
                  <div className="mt-4 text-xs text-green-600">
                    <pre className="bg-green-100 p-2 rounded overflow-auto">
                      {JSON.stringify(customResult, null, 2)}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded p-4">
                  <p className="text-red-800">{customResult.error || '알 수 없는 오류'}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
