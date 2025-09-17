// lib/ai/utils.ts
// AI 서비스 관련 유틸리티 함수들
// 토큰 계산, 재시도 로직, 사용량 추적 등의 공통 기능 제공
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/types.ts, lib/ai/errors.ts

import { TokenUsage, APIUsageLog } from './types'
import { isRetryableError, getRetryDelay, parseGeminiError } from './errors'

/**
 * 텍스트의 대략적인 토큰 수 계산
 * @param text 계산할 텍스트
 * @returns 예상 토큰 수
 */
export function estimateTokens(text: string): number {
  if (!text || typeof text !== 'string') {
    return 0
  }

  // 한국어와 영어가 혼재된 텍스트에 대한 대략적인 계산
  // 영어: 1 토큰 ≈ 4문자, 한국어: 1 토큰 ≈ 2-3문자
  const koreanRegex = /[가-힣]/g
  const koreanChars = (text.match(koreanRegex) || []).length
  const otherChars = text.length - koreanChars
  
  const koreanTokens = Math.ceil(koreanChars / 2.5)
  const otherTokens = Math.ceil(otherChars / 4)
  
  return koreanTokens + otherTokens
}

/**
 * 토큰 한도 검증
 * @param inputTokens 입력 토큰 수
 * @param maxTokens 최대 토큰 수
 * @param reservedTokens 응답용 예약 토큰 수
 * @returns 토큰 한도 내인지 여부
 */
export function validateTokenLimit(
  inputTokens: number,
  maxTokens: number = 8192,
  reservedTokens: number = 2000
): boolean {
  return inputTokens <= maxTokens - reservedTokens
}

/**
 * 텍스트를 토큰 한도에 맞게 잘라내기
 * @param text 원본 텍스트
 * @param maxTokens 최대 토큰 수
 * @param reservedTokens 예약 토큰 수
 * @returns 잘라낸 텍스트
 */
export function truncateToTokenLimit(
  text: string,
  maxTokens: number = 8192,
  reservedTokens: number = 2000
): string {
  const targetTokens = maxTokens - reservedTokens
  const currentTokens = estimateTokens(text)
  
  if (currentTokens <= targetTokens) {
    return text
  }

  // 토큰 비율에 따라 문자열 길이 조정
  const ratio = targetTokens / currentTokens
  const targetLength = Math.floor(text.length * ratio * 0.9) // 안전 마진 10%
  
  return text.substring(0, targetLength) + '...'
}

/**
 * 재시도 로직을 포함한 비동기 작업 실행
 * @param operation 실행할 비동기 작업
 * @param maxRetries 최대 재시도 횟수
 * @param baseDelayMs 기본 지연 시간
 * @returns 작업 결과
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  let lastError: Error

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error as Error
      const geminiError = parseGeminiError(error)

      // 재시도 불가능한 에러는 즉시 throw
      if (!isRetryableError(error)) {
        throw geminiError
      }

      // 마지막 시도면 에러 throw
      if (attempt >= maxRetries) {
        throw geminiError
      }

      // 에러 타입에 따른 지연 시간 계산
      const delay = getRetryDelay(geminiError.type, attempt)
      
      console.warn(`Retry attempt ${attempt}/${maxRetries} after ${delay}ms:`, geminiError.message)
      await sleep(delay)
    }
  }

  throw lastError!
}

/**
 * 지정된 시간만큼 대기
 * @param ms 대기 시간 (밀리초)
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * API 사용량 로깅
 * @param log 로깅할 사용량 정보
 */
export function logAPIUsage(log: APIUsageLog): void {
  // 개발 환경에서는 콘솔 출력
  if (process.env.NODE_ENV === 'development' || process.env.GEMINI_DEBUG === 'true') {
    console.log('[Gemini API Usage]', {
      timestamp: log.timestamp.toISOString(),
      model: log.model,
      tokens: `${log.inputTokens}→${log.outputTokens} (${log.inputTokens + log.outputTokens})`,
      latency: `${log.latencyMs}ms`,
      success: log.success,
      error: log.error || 'none',
      userId: log.userId || 'anonymous'
    })
  }

  // 프로덕션에서는 실제 로깅 시스템으로 전송
  // TODO: 로깅 시스템 연동 (Vercel Analytics, Sentry 등)
  if (process.env.NODE_ENV === 'production') {
    // 실제 로깅 시스템 호출
    // logToAnalytics(log)
  }
}

/**
 * 배치 처리를 위한 프로미스 청크 분할
 * @param items 처리할 아이템 배열
 * @param batchSize 배치 크기
 * @param processor 각 아이템을 처리하는 함수
 * @param delayBetweenBatches 배치 간 지연 시간
 * @returns 처리 결과 배열
 */
export async function processBatches<T, R>(
  items: T[],
  batchSize: number,
  processor: (item: T) => Promise<R>,
  delayBetweenBatches: number = 0
): Promise<(R | Error)[]> {
  const results: (R | Error)[] = []
  
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize)
    
    // 배치 내에서 병렬 처리
    const batchPromises = batch.map(async (item) => {
      try {
        return await processor(item)
      } catch (error) {
        return error as Error
      }
    })
    
    const batchResults = await Promise.all(batchPromises)
    results.push(...batchResults)
    
    // 배치 간 지연 (마지막 배치 제외)
    if (i + batchSize < items.length && delayBetweenBatches > 0) {
      await sleep(delayBetweenBatches)
    }
  }
  
  return results
}

/**
 * 타임아웃을 포함한 프로미스 실행
 * @param promise 실행할 프로미스
 * @param timeoutMs 타임아웃 시간 (밀리초)
 * @returns 프로미스 결과
 */
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number
): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error(`Operation timed out after ${timeoutMs}ms`))
    }, timeoutMs)
  })

  return Promise.race([promise, timeoutPromise])
}

/**
 * 토큰 사용량 계산 유틸리티
 * @param inputText 입력 텍스트
 * @param outputText 출력 텍스트
 * @param estimated 예상치인지 실제값인지 여부
 * @returns 토큰 사용량 객체
 */
export function calculateTokenUsage(
  inputText: string,
  outputText: string,
  estimated: boolean = true
): TokenUsage {
  const input = estimateTokens(inputText)
  const output = estimateTokens(outputText)
  
  return {
    input,
    output,
    total: input + output,
    estimated
  }
}

/**
 * API 키 마스킹 (로깅용)
 * @param apiKey API 키
 * @returns 마스킹된 API 키
 */
export function maskApiKey(apiKey: string): string {
  if (!apiKey || apiKey.length < 8) {
    return '***'
  }
  
  const start = apiKey.substring(0, 4)
  const end = apiKey.substring(apiKey.length - 4)
  const middle = '*'.repeat(Math.max(0, apiKey.length - 8))
  
  return `${start}${middle}${end}`
}

/**
 * 텍스트 품질 기본 검증
 * @param text 검증할 텍스트
 * @returns 검증 결과
 */
export function validateTextQuality(text: string): {
  isValid: boolean
  issues: string[]
} {
  const issues: string[] = []
  
  if (!text || typeof text !== 'string') {
    issues.push('텍스트가 유효하지 않습니다')
  } else {
    if (text.trim().length === 0) {
      issues.push('텍스트가 비어있습니다')
    }
    
    if (text.length > 50000) {
      issues.push('텍스트가 너무 깁니다')
    }
    
    // 기본적인 안전성 검사
    const suspiciousPatterns = [
      /\b(password|api.?key|token|secret)\s*[:=]\s*\S+/i,
      /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/, // 카드번호 패턴
    ]
    
    for (const pattern of suspiciousPatterns) {
      if (pattern.test(text)) {
        issues.push('민감한 정보가 포함되어 있을 수 있습니다')
        break
      }
    }
  }
  
  return {
    isValid: issues.length === 0,
    issues
  }
}
