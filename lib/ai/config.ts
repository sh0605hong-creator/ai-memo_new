// lib/ai/config.ts
// Gemini API 설정 관리 및 환경별 설정 분리
// 환경변수 검증과 기본값 설정을 담당
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/types.ts

import { GeminiConfig } from './types'
import { maskApiKey } from './utils'

/**
 * 기본 Gemini 설정값
 */
const DEFAULT_CONFIG: Partial<GeminiConfig> = {
  model: 'gemini-2.0-flash-001',
  maxTokens: 8192,
  timeout: 10000,
  debug: false,
  rateLimitPerMinute: 60
}

/**
 * 환경변수에서 Gemini 설정을 로드하고 검증
 * @returns 검증된 Gemini 설정 객체
 * @throws Error 필수 환경변수가 없거나 잘못된 경우
 */
export function getGeminiConfig(): GeminiConfig {
  // 환경변수 디버그 로그 (개발 환경에서만)
  if (process.env.NODE_ENV === 'development') {
    console.log('🔍 Environment variables check:')
    console.log('NODE_ENV:', process.env.NODE_ENV)
    console.log('All GEMINI env vars:', Object.keys(process.env).filter(key => key.startsWith('GEMINI')))
    console.log('GEMINI_API_KEY exists:', !!process.env.GEMINI_API_KEY)
    console.log('GEMINI_API_KEY length:', process.env.GEMINI_API_KEY?.length || 0)
  }
  
  // 필수 환경변수 검증
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    console.error('❌ GEMINI_API_KEY not found in environment variables')
    console.error('Available env vars:', Object.keys(process.env).slice(0, 10))
    throw new Error(
      'GEMINI_API_KEY environment variable is required. ' +
      'Please add it to your .env.local file.'
    )
  }

  // 설정 객체 구성
  const config: GeminiConfig = {
    apiKey,
    model: process.env.GEMINI_MODEL || DEFAULT_CONFIG.model!,
    maxTokens: parseIntEnv('GEMINI_MAX_TOKENS', DEFAULT_CONFIG.maxTokens!),
    timeout: parseIntEnv('GEMINI_TIMEOUT_MS', DEFAULT_CONFIG.timeout!),
    debug: parseBooleanEnv('GEMINI_DEBUG', DEFAULT_CONFIG.debug!),
    rateLimitPerMinute: parseIntEnv('GEMINI_RATE_LIMIT', DEFAULT_CONFIG.rateLimitPerMinute!)
  }

  // 설정값 검증
  validateConfig(config)

  // 디버그 모드에서 설정 정보 출력 (API 키는 마스킹)
  if (config.debug) {
    console.log('[Gemini Config]', {
      ...config,
      apiKey: maskApiKey(config.apiKey)
    })
  }

  return config
}

/**
 * 환경변수에서 정수값 파싱
 * @param envVar 환경변수 이름
 * @param defaultValue 기본값
 * @returns 파싱된 정수값
 */
function parseIntEnv(envVar: string, defaultValue: number): number {
  const value = process.env[envVar]
  if (!value) return defaultValue

  const parsed = parseInt(value, 10)
  if (isNaN(parsed)) {
    console.warn(`Invalid ${envVar}: ${value}, using default: ${defaultValue}`)
    return defaultValue
  }

  return parsed
}

/**
 * 환경변수에서 불린값 파싱
 * @param envVar 환경변수 이름
 * @param defaultValue 기본값
 * @returns 파싱된 불린값
 */
function parseBooleanEnv(envVar: string, defaultValue: boolean): boolean {
  const value = process.env[envVar]
  if (!value) return defaultValue

  return value.toLowerCase() === 'true'
}

/**
 * Gemini 설정값 검증
 * @param config 검증할 설정 객체
 * @throws Error 설정값이 유효하지 않은 경우
 */
function validateConfig(config: GeminiConfig): void {
  const errors: string[] = []

  // API 키 검증
  if (!config.apiKey || config.apiKey.length < 10) {
    errors.push('API key must be at least 10 characters long')
  }

  // 모델명 검증
  if (!config.model || config.model.trim().length === 0) {
    errors.push('Model name cannot be empty')
  }

  // 토큰 수 검증
  if (config.maxTokens < 100 || config.maxTokens > 100000) {
    errors.push('Max tokens must be between 100 and 100,000')
  }

  // 타임아웃 검증
  if (config.timeout < 1000 || config.timeout > 300000) {
    errors.push('Timeout must be between 1,000ms and 300,000ms (5 minutes)')
  }

  // 레이트 리미트 검증
  if (config.rateLimitPerMinute < 1 || config.rateLimitPerMinute > 1000) {
    errors.push('Rate limit must be between 1 and 1,000 requests per minute')
  }

  if (errors.length > 0) {
    throw new Error(`Gemini configuration validation failed:\n${errors.join('\n')}`)
  }
}

/**
 * 환경별 특별 설정 적용
 * @param config 기본 설정
 * @returns 환경별로 조정된 설정
 */
export function applyEnvironmentSpecificConfig(config: GeminiConfig): GeminiConfig {
  const nodeEnv = process.env.NODE_ENV

  switch (nodeEnv) {
    case 'development':
      return {
        ...config,
        debug: true,
        timeout: Math.max(config.timeout, 15000), // 개발 환경에서는 더 긴 타임아웃
        rateLimitPerMinute: Math.min(config.rateLimitPerMinute, 30) // 개발 환경에서는 낮은 레이트 리미트
      }

    case 'test':
      return {
        ...config,
        debug: false,
        timeout: 5000, // 테스트에서는 짧은 타임아웃
        rateLimitPerMinute: 10 // 테스트에서는 매우 낮은 레이트 리미트
      }

    case 'production':
      return {
        ...config,
        debug: false,
        timeout: Math.min(config.timeout, 30000), // 프로덕션에서는 적절한 타임아웃
        rateLimitPerMinute: config.rateLimitPerMinute // 설정된 레이트 리미트 사용
      }

    default:
      return config
  }
}

/**
 * 설정이 프로덕션 환경에 적합한지 검증
 * @param config 검증할 설정
 * @returns 검증 결과와 경고 메시지들
 */
export function validateProductionConfig(config: GeminiConfig): {
  isValid: boolean
  warnings: string[]
} {
  const warnings: string[] = []

  if (config.debug) {
    warnings.push('Debug mode is enabled in production')
  }

  if (config.timeout > 30000) {
    warnings.push('Timeout is very high for production (>30s)')
  }

  if (config.rateLimitPerMinute > 100) {
    warnings.push('Rate limit is very high for production (>100/min)')
  }

  if (config.maxTokens > 16384) {
    warnings.push('Max tokens is very high for production (>16K)')
  }

  return {
    isValid: warnings.length === 0,
    warnings
  }
}

/**
 * 설정 정보 요약 (민감한 정보 제외)
 * @param config 요약할 설정
 * @returns 안전한 설정 요약
 */
export function getConfigSummary(config: GeminiConfig): Record<string, unknown> {
  return {
    model: config.model,
    maxTokens: config.maxTokens,
    timeout: config.timeout,
    debug: config.debug,
    rateLimitPerMinute: config.rateLimitPerMinute,
    apiKeyMasked: maskApiKey(config.apiKey),
    environment: process.env.NODE_ENV || 'unknown'
  }
}
