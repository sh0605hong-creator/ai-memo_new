// lib/ai/actions.ts
// AI 관련 Next.js Server Actions
// 클라이언트에서 안전하게 AI 기능을 사용할 수 있도록 서버 사이드 래퍼 제공
// 관련 파일: lib/ai/gemini-client.ts, lib/auth/actions.ts

'use server'

import { getGeminiClient } from './gemini-client'
import { GenerateTextRequest, GenerateTextResponse, HealthCheckResult } from './types'
import { parseGeminiError } from './errors'
import { createClient } from '@/lib/supabase/server'
import { saveNoteSummary, getNoteSummary } from '@/lib/notes/summary-queries'
import { saveNoteTags, getNoteTags, deleteSingleTag } from '@/lib/notes/tag-queries'
import { Summary } from '@/lib/db/schema/notes'

/**
 * AI 텍스트 생성 Server Action (테스트용 - 인증 우회)
 * @param request 텍스트 생성 요청
 * @returns 생성 결과 또는 에러
 */
export async function generateAITextForTest(
  request: GenerateTextRequest
): Promise<{ success: true; data: GenerateTextResponse } | { success: false; error: string }> {
  try {
    // 테스트 환경에서는 인증을 우회
    console.log('🧪 테스트용 AI 텍스트 생성:', request.prompt.substring(0, 50) + '...')

    // Gemini 클라이언트를 통한 텍스트 생성
    const geminiClient = getGeminiClient()
    const response = await geminiClient.generateText(request)

    return {
      success: true,
      data: response
    }
  } catch (error) {
    console.error('AI text generation failed:', error)
    
    const geminiError = parseGeminiError(error)
    return {
      success: false,
      error: geminiError.getUserFriendlyMessage()
    }
  }
}

/**
 * AI 텍스트 생성 Server Action
 * @param request 텍스트 생성 요청
 * @returns 생성 결과 또는 에러
 */
export async function generateAIText(
  request: GenerateTextRequest
): Promise<{ success: true; data: GenerateTextResponse } | { success: false; error: string }> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '인증이 필요합니다. 로그인 후 다시 시도해주세요.'
      }
    }

    // Gemini 클라이언트를 통한 텍스트 생성
    const geminiClient = getGeminiClient()
    const response = await geminiClient.generateText(request)

    return {
      success: true,
      data: response
    }
  } catch (error) {
    console.error('AI text generation failed:', error)
    
    const geminiError = parseGeminiError(error)
    return {
      success: false,
      error: geminiError.getUserFriendlyMessage()
    }
  }
}

/**
 * AI 서비스 헬스체크 Server Action
 * @returns 헬스체크 결과
 */
export async function checkAIHealth(): Promise<{
  success: true
  data: HealthCheckResult
} | {
  success: false
  error: string
}> {
  try {
    const geminiClient = getGeminiClient()
    const healthResult = await geminiClient.healthCheck()

    return {
      success: true,
      data: healthResult
    }
  } catch (error) {
    console.error('AI health check failed:', error)
    
    const geminiError = parseGeminiError(error)
    return {
      success: false,
      error: geminiError.getUserFriendlyMessage()
    }
  }
}

/**
 * AI 테스트 텍스트 생성 (개발/테스트용)
 * @param prompt 테스트 프롬프트
 * @returns 생성 결과
 */
export async function testAIGeneration(
  prompt: string = 'Hello, world!'
): Promise<{ success: true; data: string } | { success: false; error: string }> {
  try {
    // 개발 환경에서만 사용 가능
    if (process.env.NODE_ENV === 'production') {
      return {
        success: false,
        error: '이 기능은 개발 환경에서만 사용할 수 있습니다.'
      }
    }

    // 테스트용이므로 인증 우회
    const result = await generateAITextForTest({ prompt })
    
    if (result.success) {
      return {
        success: true,
        data: result.data.text
      }
    } else {
      return {
        success: false,
        error: result.error
      }
    }
  } catch (error) {
    console.error('AI test generation failed:', error)
    
    return {
      success: false,
      error: '테스트 생성 중 오류가 발생했습니다.'
    }
  }
}

/**
 * AI 서비스 상태 정보 조회
 * @returns 서비스 상태 정보
 */
export async function getAIServiceStatus(): Promise<{
  success: true
  data: {
    isAvailable: boolean
    model: string
    rateLimitInfo: {
      currentRequests: number
      limit: number
      resetTime: string
    }
    lastHealthCheck?: HealthCheckResult
  }
} | {
  success: false
  error: string
}> {
  try {
    const geminiClient = getGeminiClient()
    const status = geminiClient.getStatus()
    
    // 헬스체크 실행
    let lastHealthCheck: HealthCheckResult | undefined
    try {
      lastHealthCheck = await geminiClient.healthCheck()
    } catch (error) {
      // 헬스체크 실패해도 상태 조회는 계속 진행
      console.warn('Health check failed during status query:', error)
    }

    return {
      success: true,
      data: {
        isAvailable: status.isInitialized && (lastHealthCheck?.isHealthy ?? false),
        model: String(status.config.model),
        rateLimitInfo: {
          currentRequests: status.rateLimit.currentRequests,
          limit: status.rateLimit.limit,
          resetTime: status.rateLimit.resetTime.toISOString()
        },
        lastHealthCheck
      }
    }
  } catch (error) {
    console.error('AI service status query failed:', error)
    
    return {
      success: false,
      error: 'AI 서비스 상태를 조회할 수 없습니다.'
    }
  }
}

/**
 * 노트 요약 생성 및 저장 Server Action
 * @param noteId 노트 ID
 * @param noteContent 노트 내용
 * @returns 요약 결과
 */
export async function generateAndSaveNoteSummary(
  noteId: string,
  noteContent: string
): Promise<{ success: true; data: Summary } | { success: false; error: string }> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '인증이 필요합니다. 로그인 후 다시 시도해주세요.'
      }
    }

    // 노트 내용 길이 검증 (50자 미만 제한)
    if (!noteContent || noteContent.trim().length < 50) {
      return {
        success: false,
        error: '요약을 생성하려면 노트 내용이 최소 50자 이상이어야 합니다.'
      }
    }

    // 기존 요약 존재 여부 확인
    const existingSummary = await getNoteSummary(noteId, user.id)
    if (existingSummary.success && existingSummary.data) {
      return {
        success: true,
        data: existingSummary.data
      }
    }

    // 요약 프롬프트 구성 (최적화된 버전)
    const prompt = `다음 노트 내용의 핵심을 3-6개의 불릿 포인트로 요약해주세요.

지침:
- 각 포인트는 한 문장으로 작성
- 중요도 순으로 배열
- 구체적이고 실행 가능한 내용 위주
- 원문의 맥락과 의도 보존

노트 내용:
${noteContent}

요약:`

    const result = await generateAIText({ prompt })
    
    if (result.success) {
      // 응답에서 불릿 포인트 추출 및 정제
      const summaryText = result.data.text
      const bulletPoints = summaryText
        .split('\n')
        .map(line => line.replace(/^[-*•]\s*/, '').trim())
        .filter(line => line.length > 0 && line.length <= 200) // 각 포인트 최대 200자
        .slice(0, 6) // 최대 6개로 제한

      if (bulletPoints.length === 0) {
        return {
          success: false,
          error: '요약을 생성할 수 없습니다. 노트 내용을 다시 확인해주세요.'
        }
      }

      // 데이터베이스에 요약 저장
      const savedSummary = await saveNoteSummary({
        noteId,
        userId: user.id,
        model: result.data.model || 'gemini-2.0-flash-001',
        content: JSON.stringify(bulletPoints)
      })

      if (savedSummary.success) {
        return {
          success: true,
          data: savedSummary.data
        }
      } else {
        return savedSummary
      }
    } else {
      return result
    }
  } catch (error) {
    console.error('Note summary generation failed:', error)
    
    const geminiError = parseGeminiError(error)
    return {
      success: false,
      error: geminiError.getUserFriendlyMessage()
    }
  }
}

/**
 * 노트 요약 생성 Server Action (향후 확장용) - 호환성 유지
 * @param noteContent 노트 내용
 * @returns 요약 결과
 */
export async function generateNoteSummary(
  noteContent: string
): Promise<{ success: true; data: string[] } | { success: false; error: string }> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '인증이 필요합니다.'
      }
    }

    // 노트 내용 길이 검증
    if (!noteContent || noteContent.trim().length < 50) {
      return {
        success: false,
        error: '요약을 생성하려면 노트 내용이 최소 50자 이상이어야 합니다.'
      }
    }

    // 요약 프롬프트 구성
    const prompt = `다음 노트 내용을 3-6개의 핵심 포인트로 요약해주세요. 각 포인트는 한 문장으로 작성하고, 중요한 내용 위주로 간결하게 정리해주세요.

노트 내용:
${noteContent}

요약 (불릿 포인트 형태):
-`

    const result = await generateAIText({ prompt })
    
    if (result.success) {
      // 응답에서 불릿 포인트 추출
      const summaryText = result.data.text
      const bulletPoints = summaryText
        .split('\n')
        .map(line => line.replace(/^[-*•]\s*/, '').trim())
        .filter(line => line.length > 0)
        .slice(0, 6) // 최대 6개로 제한

      return {
        success: true,
        data: bulletPoints
      }
    } else {
      return result
    }
  } catch (error) {
    console.error('Note summary generation failed:', error)
    
    const geminiError = parseGeminiError(error)
    return {
      success: false,
      error: geminiError.getUserFriendlyMessage()
    }
  }
}

/**
 * 노트 태그 생성 및 저장 Server Action
 * @param noteId 노트 ID
 * @param noteContent 노트 내용
 * @returns 태그 결과
 */
export async function generateAndSaveNoteTags(
  noteId: string,
  noteContent: string
): Promise<{ success: true; data: { tags: string[]; model: string; createdAt: Date } } | { success: false; error: string }> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '인증이 필요합니다. 로그인 후 다시 시도해주세요.'
      }
    }

    // 노트 내용 길이 검증 (30자 미만 제한)
    if (!noteContent || noteContent.trim().length < 30) {
      return {
        success: false,
        error: '태그를 생성하려면 노트 내용이 최소 30자 이상이어야 합니다.'
      }
    }

    // 기존 태그 존재 여부 확인
    const existingTags = await getNoteTags(noteId, user.id)
    if (existingTags.success && existingTags.data.length > 0) {
      return {
        success: true,
        data: {
          tags: existingTags.data.map(t => t.tag),
          model: existingTags.data[0].model,
          createdAt: existingTags.data[0].createdAt || new Date()
        }
      }
    }

    // 태그 생성 프롬프트 구성 (최적화된 버전)
    const prompt = `다음 노트 내용을 분석하여 관련성 높은 태그를 최대 6개까지 생성해주세요.

지침:
- 각 태그는 2-4단어로 구성
- 구체적이고 명확한 키워드 사용
- 노트의 주요 주제와 내용을 반영
- 중복되거나 유사한 태그는 제외
- 쉼표로 구분하여 나열

노트 내용:
${noteContent}

태그:`

    const result = await generateAIText({ prompt })
    
    if (result.success) {
      // 응답에서 태그 추출 및 정제
      const tagText = result.data.text
      const tags = tagText
        .split(',')
        .map(tag => tag.replace(/^#/, '').trim())
        .filter(tag => tag.length > 0 && tag.length <= 50) // 50자 이하로 제한
        .slice(0, 6) // 최대 6개로 제한

      if (tags.length === 0) {
        return {
          success: false,
          error: '태그를 생성할 수 없습니다. 노트 내용을 다시 확인해주세요.'
        }
      }

      // 태그 데이터베이스 저장
      const savedTags = await saveNoteTags(
        noteId,
        user.id,
        tags,
        result.data.model || 'gemini-2.0-flash-001'
      )

      if (savedTags.success) {
        return {
          success: true,
          data: {
            tags,
            model: result.data.model || 'gemini-2.0-flash-001',
            createdAt: savedTags.data[0].createdAt || new Date()
          }
        }
      } else {
        return savedTags
      }
    } else {
      return result
    }
  } catch (error) {
    console.error('Note tag generation failed:', error)
    const geminiError = parseGeminiError(error)
    return {
      success: false,
      error: geminiError.getUserFriendlyMessage()
    }
  }
}

/**
 * 노트 태그 업데이트 Server Action
 * @param noteId 노트 ID
 * @param tags 새로운 태그 목록
 * @returns 업데이트 결과
 */
export async function updateNoteTags(
  noteId: string,
  tags: string[]
): Promise<{ success: true; data: { tags: string[]; model: string; createdAt: Date } } | { success: false; error: string }> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '인증이 필요합니다. 로그인 후 다시 시도해주세요.'
      }
    }

    // 태그 유효성 검증
    if (!tags || tags.length === 0) {
      return {
        success: false,
        error: '최소 하나의 태그가 필요합니다.'
      }
    }

    // 태그 데이터베이스 저장 (기존 태그 삭제 후 새로 저장)
    const savedTags = await saveNoteTags(
      noteId,
      user.id,
      tags,
      'manual-edit'
    )

    if (savedTags.success) {
      return {
        success: true,
        data: {
          tags,
          model: 'manual-edit',
          createdAt: savedTags.data[0].createdAt || new Date()
        }
      }
    } else {
      return savedTags
    }
  } catch (error) {
    console.error('Note tags update failed:', error)
    return {
      success: false,
      error: '태그 업데이트 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 개별 태그 삭제 Server Action
 * @param tagId 태그 ID
 * @returns 삭제 결과
 */
export async function deleteTag(
  tagId: string
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '인증이 필요합니다. 로그인 후 다시 시도해주세요.'
      }
    }

    // 태그 삭제
    const result = await deleteSingleTag(tagId, user.id)
    return result
  } catch (error) {
    console.error('Tag deletion failed:', error)
    return {
      success: false,
      error: '태그 삭제 중 오류가 발생했습니다.'
    }
  }
}

/**
 * 노트 태그 생성 Server Action (향후 확장용)
 * @param noteContent 노트 내용
 * @returns 태그 결과
 */
export async function generateNoteTags(
  noteContent: string
): Promise<{ success: true; data: string[] } | { success: false; error: string }> {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return {
        success: false,
        error: '인증이 필요합니다.'
      }
    }

    // 태그 생성 프롬프트 구성
    const prompt = `다음 노트 내용에 적합한 태그를 최대 6개까지 생성해주세요. 태그는 한국어로 작성하고, 해시태그(#) 없이 단어나 짧은 구문으로만 작성해주세요.

노트 내용:
${noteContent}

태그 (쉼표로 구분):
`

    const result = await generateAIText({ prompt })
    
    if (result.success) {
      // 응답에서 태그 추출
      const tagsText = result.data.text
      const tags = tagsText
        .split(',')
        .map(tag => tag.replace(/^#/, '').trim())
        .filter(tag => tag.length > 0 && tag.length <= 20)
        .slice(0, 6) // 최대 6개로 제한

      return {
        success: true,
        data: tags
      }
    } else {
      return result
    }
  } catch (error) {
    console.error('Note tags generation failed:', error)
    
    const geminiError = parseGeminiError(error)
    return {
      success: false,
      error: geminiError.getUserFriendlyMessage()
    }
  }
}
