// lib/ai/types.ts
// AI 관련 타입 정의 및 인터페이스
// Gemini API 요청/응답 타입과 에러 처리를 위한 타입들 정의
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/errors.ts

/**
 * Gemini API 설정 인터페이스
 */
export interface GeminiConfig {
  apiKey: string
  model: string
  maxTokens: number
  timeout: number
  debug: boolean
  rateLimitPerMinute: number
}

/**
 * AI 텍스트 생성 요청 인터페이스
 */
export interface GenerateTextRequest {
  prompt: string
  temperature?: number
  maxTokens?: number
  topP?: number
  topK?: number
}

/**
 * AI 텍스트 생성 응답 인터페이스
 */
export interface GenerateTextResponse {
  text: string
  tokensUsed: {
    input: number
    output: number
    total: number
  }
  model: string
  timestamp: Date
  latencyMs: number
}

/**
 * API 사용량 로그 인터페이스
 */
export interface APIUsageLog {
  timestamp: Date
  model: string
  inputTokens: number
  outputTokens: number
  latencyMs: number
  success: boolean
  error?: string
  userId?: string
}

/**
 * AI 헬스체크 결과 인터페이스
 */
export interface HealthCheckResult {
  isHealthy: boolean
  responseTime: number
  error?: string
  timestamp: Date
}

/**
 * 토큰 사용량 추적 인터페이스
 */
export interface TokenUsage {
  input: number
  output: number
  total: number
  estimated: boolean
}

/**
 * AI 서비스 설정 타입
 */
export type AIServiceProvider = 'gemini' | 'openai' | 'claude'

/**
 * 에러 심각도 레벨
 */
export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

/**
 * AI 응답 품질 메트릭
 */
export interface ResponseQualityMetrics {
  coherence: number // 0-1
  relevance: number // 0-1
  completeness: number // 0-1
  safety: boolean
}

/**
 * 배치 처리를 위한 요청 인터페이스
 */
export interface BatchGenerateRequest {
  requests: GenerateTextRequest[]
  maxConcurrency?: number
  delayBetweenRequests?: number
}

/**
 * 배치 처리 응답 인터페이스
 */
export interface BatchGenerateResponse {
  responses: (GenerateTextResponse | Error)[]
  totalDuration: number
  successCount: number
  failureCount: number
}
