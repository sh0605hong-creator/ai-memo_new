// lib/ai/index.ts
// AI 모듈의 공개 인터페이스
// 다른 모듈에서 AI 기능을 사용할 때 이 파일을 통해 import
// 관련 파일: lib/ai/* 모든 파일들

// 클라이언트
export { GeminiClient, getGeminiClient, resetGeminiClient } from './gemini-client'

// 타입
export type {
  GeminiConfig,
  GenerateTextRequest,
  GenerateTextResponse,
  HealthCheckResult,
  APIUsageLog,
  TokenUsage,
  BatchGenerateRequest,
  BatchGenerateResponse,
  ResponseQualityMetrics,
  AIServiceProvider
} from './types'

// 에러
export {
  GeminiError,
  GeminiErrorType,
  parseGeminiError,
  isRetryableError,
  getLogLevel,
  getRetryDelay
} from './errors'

// 유틸리티
export {
  estimateTokens,
  validateTokenLimit,
  truncateToTokenLimit,
  withRetry,
  withTimeout,
  logAPIUsage,
  calculateTokenUsage,
  maskApiKey,
  validateTextQuality,
  processBatches,
  sleep
} from './utils'

// 설정
export {
  getGeminiConfig,
  applyEnvironmentSpecificConfig,
  validateProductionConfig,
  getConfigSummary
} from './config'

// Server Actions
export {
  generateAIText,
  checkAIHealth,
  testAIGeneration,
  getAIServiceStatus,
  generateNoteSummary,
  generateNoteTags
} from './actions'
