// app/test-connection/page.tsx
// 데이터베이스 연결 상태를 확인하는 테스트 페이지
// 문제 진단을 위해 실제 앱에서 연결 상태를 점검

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'

export default function TestConnectionPage() {
  const [result, setResult] = useState<{
    step: string
    success: boolean
    data?: {
      notesTable: string
      summariesTable: string
      userAuth: string
      timestamp: string
    }
    error?: string
    timestamp: string
  } | null>(null)
  const [loading, setLoading] = useState(false)

  const testConnection = async () => {
    setLoading(true)
    setResult(null)

    try {
      console.log('🔍 연결 테스트 시작...')
      
      const supabase = createClient()
      
      // 1. Supabase 클라이언트 연결 테스트
      console.log('📡 Supabase 클라이언트 연결 중...')
      
      // 2. notes 테이블 확인
      console.log('📝 notes 테이블 확인 중...')
      const { error: notesError } = await supabase
        .from('notes')
        .select('count')
        .limit(1)
      
      if (notesError) {
        console.error('❌ notes 테이블 에러:', notesError.message)
        setResult({
          step: 'notes 테이블 확인',
          success: false,
          error: notesError.message,
          timestamp: new Date().toISOString()
        })
        return
      }
      
      // 3. summaries 테이블 확인
      console.log('📊 summaries 테이블 확인 중...')
      const { error: summariesError } = await supabase
        .from('summaries')
        .select('count')
        .limit(1)
      
      if (summariesError) {
        console.error('❌ summaries 테이블 에러:', summariesError.message)
        setResult({
          step: 'summaries 테이블 확인',
          success: false,
          error: summariesError.message,
          timestamp: new Date().toISOString()
        })
        return
      }
      
      // 4. 사용자 인증 확인
      console.log('👤 사용자 인증 확인 중...')
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError) {
        console.error('❌ 인증 에러:', authError.message)
        setResult({
          step: '사용자 인증',
          success: false,
          error: authError.message,
          timestamp: new Date().toISOString()
        })
        return
      }
      
      // 5. 성공 결과
      console.log('✅ 모든 연결 테스트 성공!')
      setResult({
        step: '전체 연결 테스트',
        success: true,
        data: {
          notesTable: '정상',
          summariesTable: '정상',
          userAuth: user ? `인증됨 (${user.id})` : '인증되지 않음',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      })

    } catch (error) {
      console.error('❌ 연결 테스트 중 에러:', error)
      setResult({
        step: '연결 테스트',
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
        <h1 className="text-3xl font-bold text-gray-900 mb-8">데이터베이스 연결 테스트</h1>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>연결 테스트</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={testConnection} 
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? '연결 테스트 중...' : '연결 테스트 시작'}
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
                    <div>
                      <p><strong>결과:</strong></p>
                      <pre className="bg-green-100 p-4 rounded text-sm overflow-auto">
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
              <CardTitle>테스트 가이드</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>1. <strong>연결 테스트</strong>: Supabase 클라이언트 연결을 테스트합니다.</p>
              <p>2. <strong>테이블 확인</strong>: notes, summaries 테이블 존재를 확인합니다.</p>
              <p>3. <strong>인증 확인</strong>: 사용자 인증 상태를 확인합니다.</p>
              <p>4. <strong>브라우저 콘솔</strong>: F12를 눌러 콘솔에서 상세 로그를 확인하세요.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
