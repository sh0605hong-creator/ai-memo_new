// lib/ai/gemini-client.ts
// Google Gemini API 클라이언트 래퍼 클래스
// API 연동, 헬스체크, 에러 처리, 토큰 관리 등의 핵심 기능 제공
// 관련 파일: lib/ai/types.ts, lib/ai/errors.ts, lib/ai/utils.ts, lib/ai/config.ts

// Google GenAI 라이브러리 대신 직접 REST API 호출 사용
import {
  GeminiConfig,
  GenerateTextRequest,
  GenerateTextResponse,
  HealthCheckResult,
  APIUsageLog,
  BatchGenerateRequest,
  BatchGenerateResponse
} from './types'
import { GeminiError, GeminiErrorType, parseGeminiError } from './errors'
import {
  estimateTokens,
  validateTokenLimit,
  truncateToTokenLimit,
  withRetry,
  withTimeout,
  logAPIUsage,
  calculateTokenUsage,
  validateTextQuality,
  processBatches
} from './utils'
import { getGeminiConfig, applyEnvironmentSpecificConfig } from './config'

/**
 * Gemini API 클라이언트 클래스
 */
export class GeminiClient {
  private config: GeminiConfig
  private rateLimiter: Map<string, number[]> = new Map()

  constructor(customConfig?: Partial<GeminiConfig>) {
    // 설정 로드 및 환경별 조정
    let config = getGeminiConfig()
    config = applyEnvironmentSpecificConfig(config)
    
    // 커스텀 설정 적용
    if (customConfig) {
      config = { ...config, ...customConfig }
    }

    this.config = config

    if (this.config.debug) {
      console.log('[GeminiClient] Initialized with config:', this.getConfigSummary())
    }
  }

  /**
   * API 헬스체크 실행
   * @returns 헬스체크 결과
   */
  async healthCheck(): Promise<HealthCheckResult> {
    const startTime = Date.now()
    
    try {
      await this.generateTextInternal('안녕하세요', { timeout: 5000 })
      
      return {
        isHealthy: true,
        responseTime: Date.now() - startTime,
        timestamp: new Date()
      }
    } catch (error) {
      const geminiError = parseGeminiError(error)
      
      return {
        isHealthy: false,
        responseTime: Date.now() - startTime,
        error: geminiError.message,
        timestamp: new Date()
      }
    }
  }

  /**
   * 텍스트 생성 (공개 메서드)
   * @param request 텍스트 생성 요청
   * @returns 생성된 텍스트 응답
   */
  async generateText(request: GenerateTextRequest): Promise<GenerateTextResponse> {
    // 입력 검증
    const validation = validateTextQuality(request.prompt)
    if (!validation.isValid) {
      throw new GeminiError(
        GeminiErrorType.CONTENT_FILTERED,
        `Input validation failed: ${validation.issues.join(', ')}`
      )
    }

    // 레이트 리미팅 확인
    await this.checkRateLimit()

    // 토큰 수 검증 및 자동 잘라내기
    const inputTokens = estimateTokens(request.prompt)
    const maxTokens = request.maxTokens || this.config.maxTokens
    
    let prompt = request.prompt
    if (!validateTokenLimit(inputTokens, maxTokens)) {
      prompt = truncateToTokenLimit(request.prompt, maxTokens)
      console.warn(`Input truncated from ${inputTokens} to ~${estimateTokens(prompt)} tokens`)
    }

    return this.generateTextInternal(prompt, {
      temperature: request.temperature,
      maxTokens: request.maxTokens,
      topP: request.topP,
      topK: request.topK
    })
  }

  /**
   * 배치 텍스트 생성
   * @param batchRequest 배치 요청
   * @returns 배치 응답
   */
  async generateTextBatch(batchRequest: BatchGenerateRequest): Promise<BatchGenerateResponse> {
    const startTime = Date.now()
    const maxConcurrency = batchRequest.maxConcurrency || 3
    const delayBetweenRequests = batchRequest.delayBetweenRequests || 1000

    const results = await processBatches(
      batchRequest.requests,
      maxConcurrency,
      (request) => this.generateText(request),
      delayBetweenRequests
    )

    const responses: (GenerateTextResponse | Error)[] = results
    const successCount = responses.filter(r => !(r instanceof Error)).length
    const failureCount = responses.length - successCount

    return {
      responses,
      totalDuration: Date.now() - startTime,
      successCount,
      failureCount
    }
  }

  /**
   * 내부 텍스트 생성 메서드 (실제 API 호출)
   */
  private async generateTextInternal(
    prompt: string,
    options: {
      temperature?: number
      maxTokens?: number
      topP?: number
      topK?: number
      timeout?: number
    } = {}
  ): Promise<GenerateTextResponse> {
    const startTime = Date.now()
    const inputTokens = estimateTokens(prompt)

    const operation = async () => {
      try {
        // REST API 직접 호출 방식으로 변경
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${this.config.model}:generateContent?key=${this.config.apiKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: prompt
                }]
              }]
            })
          }
        )

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(`API Error ${response.status}: ${errorData.error?.message || 'Unknown error'}`)
        }

        const data = await response.json()
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text

        if (!text) {
          throw new Error('Empty response from Gemini API')
        }

        return text
      } catch (error) {
        throw parseGeminiError(error)
      }
    }

    // 타임아웃과 재시도를 포함한 실행
    const timeout = options.timeout || this.config.timeout
    const textResult = await withTimeout(
      withRetry(operation, 3),
      timeout
    )

    const endTime = Date.now()
    const outputTokens = estimateTokens(textResult)
    const tokenUsage = calculateTokenUsage(prompt, textResult, true)

    // 사용량 로깅
    this.logUsage({
      timestamp: new Date(),
      model: this.config.model,
      inputTokens,
      outputTokens,
      latencyMs: endTime - startTime,
      success: true
    })

    return {
      text: textResult,
      tokensUsed: tokenUsage,
      model: this.config.model,
      timestamp: new Date(),
      latencyMs: endTime - startTime
    }
  }

  /**
   * 레이트 리미팅 확인
   */
  private async checkRateLimit(): Promise<void> {
    const now = Date.now()
    const windowMs = 60 * 1000 // 1분
    const key = 'global'

    if (!this.rateLimiter.has(key)) {
      this.rateLimiter.set(key, [])
    }

    const requests = this.rateLimiter.get(key)!
    
    // 윈도우 밖의 요청들 제거
    const validRequests = requests.filter(timestamp => now - timestamp < windowMs)
    
    if (validRequests.length >= this.config.rateLimitPerMinute) {
      const oldestRequest = Math.min(...validRequests)
      const waitTime = windowMs - (now - oldestRequest)
      
      throw new GeminiError(
        GeminiErrorType.RATE_LIMIT_EXCEEDED,
        `Rate limit exceeded. Wait ${Math.ceil(waitTime / 1000)} seconds.`
      )
    }

    // 현재 요청 추가
    validRequests.push(now)
    this.rateLimiter.set(key, validRequests)
  }

  /**
   * API 사용량 로깅
   */
  private logUsage(log: Omit<APIUsageLog, 'error'>): void {
    logAPIUsage({
      ...log,
      error: undefined
    })
  }

  /**
   * 설정 정보 요약 (민감한 정보 제외)
   */
  public getConfigSummary(): Record<string, unknown> {
    return {
      model: this.config.model,
      maxTokens: this.config.maxTokens,
      timeout: this.config.timeout,
      debug: this.config.debug,
      rateLimitPerMinute: this.config.rateLimitPerMinute
    }
  }

  /**
   * 클라이언트 상태 정보
   */
  public getStatus(): {
    isInitialized: boolean
    config: Record<string, unknown>
    rateLimit: {
      currentRequests: number
      limit: number
      resetTime: Date
    }
  } {
    const now = Date.now()
    const windowMs = 60 * 1000
    const requests = this.rateLimiter.get('global') || []
    const validRequests = requests.filter(timestamp => now - timestamp < windowMs)
    
    return {
      isInitialized: !!this.config.apiKey,
      config: this.getConfigSummary(),
      rateLimit: {
        currentRequests: validRequests.length,
        limit: this.config.rateLimitPerMinute,
        resetTime: new Date(now + windowMs)
      }
    }
  }
}

/**
 * 싱글톤 Gemini 클라이언트 인스턴스
 */
let globalGeminiClient: GeminiClient | null = null

/**
 * 글로벌 Gemini 클라이언트 인스턴스 반환 (싱글톤 패턴)
 * @param customConfig 커스텀 설정
 * @returns Gemini 클라이언트 인스턴스
 */
export function getGeminiClient(customConfig?: Partial<GeminiConfig>): GeminiClient {
  if (!globalGeminiClient) {
    globalGeminiClient = new GeminiClient(customConfig)
  }
  return globalGeminiClient
}

/**
 * 글로벌 클라이언트 초기화 (테스트 등에서 사용)
 */
export function resetGeminiClient(): void {
  globalGeminiClient = null
}
