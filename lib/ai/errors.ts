// lib/ai/errors.ts
// AI 서비스 관련 에러 정의 및 에러 처리 유틸리티
// Gemini API 에러 분류 및 재시도 정책 구현
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/types.ts

import { ErrorSeverity } from './types'

/**
 * Gemini API 에러 타입 열거형
 */
export enum GeminiErrorType {
  API_KEY_INVALID = 'API_KEY_INVALID',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  TIMEOUT = 'TIMEOUT',
  CONTENT_FILTERED = 'CONTENT_FILTERED',
  CONTENT_TOO_LONG = 'CONTENT_TOO_LONG',
  NETWORK_ERROR = 'NETWORK_ERROR',
  SERVER_ERROR = 'SERVER_ERROR',
  UNKNOWN = 'UNKNOWN'
}

/**
 * Gemini API 에러 클래스
 */
export class GeminiError extends Error {
  public readonly type: GeminiErrorType
  public readonly severity: ErrorSeverity
  public readonly isRetryable: boolean
  public readonly timestamp: Date
  public readonly originalError?: unknown

  constructor(
    type: GeminiErrorType,
    message: string,
    originalError?: unknown,
    severity: ErrorSeverity = ErrorSeverity.MEDIUM
  ) {
    super(message)
    this.name = 'GeminiError'
    this.type = type
    this.severity = severity
    this.isRetryable = this.determineRetryability(type)
    this.timestamp = new Date()
    this.originalError = originalError

    // Error 클래스 상속을 위한 프로토타입 설정
    Object.setPrototypeOf(this, GeminiError.prototype)
  }

  /**
   * 에러 타입에 따른 재시도 가능 여부 결정
   */
  private determineRetryability(type: GeminiErrorType): boolean {
    switch (type) {
      case GeminiErrorType.API_KEY_INVALID:
      case GeminiErrorType.CONTENT_FILTERED:
      case GeminiErrorType.CONTENT_TOO_LONG:
        return false
      case GeminiErrorType.QUOTA_EXCEEDED:
      case GeminiErrorType.RATE_LIMIT_EXCEEDED:
      case GeminiErrorType.TIMEOUT:
      case GeminiErrorType.NETWORK_ERROR:
      case GeminiErrorType.SERVER_ERROR:
        return true
      default:
        return false
    }
  }

  /**
   * 사용자 친화적인 에러 메시지 생성
   */
  public getUserFriendlyMessage(): string {
    switch (this.type) {
      case GeminiErrorType.API_KEY_INVALID:
        return 'AI 서비스 인증에 실패했습니다. 관리자에게 문의해주세요.'
      case GeminiErrorType.QUOTA_EXCEEDED:
        return 'AI 서비스 사용량 한도를 초과했습니다. 잠시 후 다시 시도해주세요.'
      case GeminiErrorType.RATE_LIMIT_EXCEEDED:
        return 'AI 서비스 요청이 너무 많습니다. 잠시 후 다시 시도해주세요.'
      case GeminiErrorType.TIMEOUT:
        return 'AI 서비스 응답 시간이 초과되었습니다. 다시 시도해주세요.'
      case GeminiErrorType.CONTENT_FILTERED:
        return '입력하신 내용이 AI 서비스 정책에 위반됩니다. 다른 내용으로 시도해주세요.'
      case GeminiErrorType.CONTENT_TOO_LONG:
        return '입력하신 내용이 너무 깁니다. 내용을 줄여서 다시 시도해주세요.'
      case GeminiErrorType.NETWORK_ERROR:
        return '네트워크 연결에 문제가 있습니다. 인터넷 연결을 확인해주세요.'
      case GeminiErrorType.SERVER_ERROR:
        return 'AI 서비스에 일시적인 문제가 발생했습니다. 잠시 후 다시 시도해주세요.'
      default:
        return '예상치 못한 오류가 발생했습니다. 다시 시도해주세요.'
    }
  }
}

/**
 * 원시 에러를 Gemini 에러로 변환
 */
export function parseGeminiError(error: unknown): GeminiError {
  if (error instanceof GeminiError) {
    return error
  }

  const errorObj = error as Record<string, unknown>
  const errorMessage = String(errorObj?.message || errorObj?.toString?.() || 'Unknown error')
  const errorCode = errorObj?.code || errorObj?.status || null

  // 에러 코드/메시지 기반 타입 분류
  let errorType: GeminiErrorType = GeminiErrorType.UNKNOWN
  let severity: ErrorSeverity = ErrorSeverity.MEDIUM

  if (errorMessage.includes('API key') || errorCode === 401) {
    errorType = GeminiErrorType.API_KEY_INVALID
    severity = ErrorSeverity.CRITICAL
  } else if (errorMessage.includes('quota') || errorMessage.includes('limit') || errorCode === 429) {
    if (errorMessage.includes('rate')) {
      errorType = GeminiErrorType.RATE_LIMIT_EXCEEDED
    } else {
      errorType = GeminiErrorType.QUOTA_EXCEEDED
    }
    severity = ErrorSeverity.HIGH
  } else if (errorMessage.includes('timeout') || errorObj?.name === 'TimeoutError') {
    errorType = GeminiErrorType.TIMEOUT
    severity = ErrorSeverity.MEDIUM
  } else if (errorMessage.includes('content') && errorMessage.includes('filter')) {
    errorType = GeminiErrorType.CONTENT_FILTERED
    severity = ErrorSeverity.LOW
  } else if (errorMessage.includes('too long') || errorMessage.includes('token limit')) {
    errorType = GeminiErrorType.CONTENT_TOO_LONG
    severity = ErrorSeverity.LOW
  } else if (errorMessage.includes('network') || errorMessage.includes('fetch') || (errorCode !== null && Number(errorCode) >= 500)) {
    if (errorCode !== null && Number(errorCode) >= 500) {
      errorType = GeminiErrorType.SERVER_ERROR
    } else {
      errorType = GeminiErrorType.NETWORK_ERROR
    }
    severity = ErrorSeverity.HIGH
  }

  return new GeminiError(errorType, errorMessage, error, severity)
}

/**
 * 재시도 가능한 에러인지 확인
 */
export function isRetryableError(error: unknown): boolean {
  if (error instanceof GeminiError) {
    return error.isRetryable
  }
  
  const geminiError = parseGeminiError(error)
  return geminiError.isRetryable
}

/**
 * 에러 심각도 기반 로깅 레벨 결정
 */
export function getLogLevel(severity: ErrorSeverity): 'debug' | 'info' | 'warn' | 'error' {
  switch (severity) {
    case ErrorSeverity.LOW:
      return 'info'
    case ErrorSeverity.MEDIUM:
      return 'warn'
    case ErrorSeverity.HIGH:
    case ErrorSeverity.CRITICAL:
      return 'error'
    default:
      return 'error'
  }
}

/**
 * 에러 타입별 재시도 지연 시간 계산 (밀리초)
 */
export function getRetryDelay(errorType: GeminiErrorType, attempt: number): number {
  const baseDelay = 1000 // 1초

  switch (errorType) {
    case GeminiErrorType.RATE_LIMIT_EXCEEDED:
      // 지수 백오프 + 약간의 지터
      return baseDelay * Math.pow(2, attempt) + Math.random() * 1000
    case GeminiErrorType.QUOTA_EXCEEDED:
      // 더 긴 지연 시간
      return baseDelay * 5 * Math.pow(2, attempt)
    case GeminiErrorType.TIMEOUT:
    case GeminiErrorType.NETWORK_ERROR:
    case GeminiErrorType.SERVER_ERROR:
      // 일반적인 지수 백오프
      return baseDelay * Math.pow(1.5, attempt)
    default:
      return baseDelay * attempt
  }
}
