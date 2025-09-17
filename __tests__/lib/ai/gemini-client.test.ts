// __tests__/lib/ai/gemini-client.test.ts
// Gemini 클라이언트 단위 테스트
// API 호출, 에러 처리, 토큰 관리 등의 핵심 기능 검증
// 관련 파일: lib/ai/gemini-client.ts

import { GeminiClient } from '@/lib/ai/gemini-client'
import { estimateTokens, validateTokenLimit } from '@/lib/ai/utils'
import { GeminiError } from '@/lib/ai/errors'

// Google GenAI 모듈 모킹
jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: jest.fn()
    }
  }))
}))

// 환경변수 모킹
const originalEnv = process.env

beforeEach(() => {
  jest.resetModules()
  process.env = {
    ...originalEnv,
    GEMINI_API_KEY: 'test_api_key_12345',
    GEMINI_MODEL: 'gemini-2.0-flash-001',
    GEMINI_MAX_TOKENS: '8192',
    GEMINI_TIMEOUT_MS: '10000',
    NODE_ENV: 'test'
  }
})

afterEach(() => {
  process.env = originalEnv
})

describe('GeminiClient', () => {
  describe('초기화', () => {
    it('올바른 설정으로 클라이언트가 초기화되어야 한다', () => {
      const client = new GeminiClient()
      const status = client.getStatus()
      
      expect(status.isInitialized).toBe(true)
      expect(status.config.model).toBe('gemini-2.0-flash-001')
      expect(status.config.maxTokens).toBe(8192)
    })

    it('커스텀 설정이 적용되어야 한다', () => {
      const customConfig = {
        maxTokens: 4096,
        timeout: 5000
      }
      
      const client = new GeminiClient(customConfig)
      const status = client.getStatus()
      
      expect(status.config.maxTokens).toBe(4096)
      expect(status.config.timeout).toBe(5000)
    })
  })

  describe('헬스체크', () => {
    it('성공적인 헬스체크 결과를 반환해야 한다', async () => {
      // Mock 성공 응답
      const mockGenerateContent = jest.fn().mockResolvedValue({
        text: '안녕하세요!'
      })
      
      const { GoogleGenAI } = require('@google/genai')
      GoogleGenAI.mockImplementation(() => ({
        models: { generateContent: mockGenerateContent }
      }))

      const client = new GeminiClient()
      const result = await client.healthCheck()
      
      expect(result.isHealthy).toBe(true)
      expect(result.responseTime).toBeGreaterThan(0)
      expect(result.timestamp).toBeInstanceOf(Date)
    })

    it('실패한 헬스체크 결과를 반환해야 한다', async () => {
      // Mock 에러 응답
      const mockGenerateContent = jest.fn().mockRejectedValue(
        new Error('API connection failed')
      )
      
      const { GoogleGenAI } = require('@google/genai')
      GoogleGenAI.mockImplementation(() => ({
        models: { generateContent: mockGenerateContent }
      }))

      const client = new GeminiClient()
      const result = await client.healthCheck()
      
      expect(result.isHealthy).toBe(false)
      expect(result.error).toBeDefined()
      expect(result.responseTime).toBeGreaterThan(0)
    })
  })

  describe('텍스트 생성', () => {
    it('정상적인 텍스트 생성이 작동해야 한다', async () => {
      const mockResponse = {
        text: '생성된 텍스트입니다.'
      }
      
      const mockGenerateContent = jest.fn().mockResolvedValue(mockResponse)
      
      const { GoogleGenAI } = require('@google/genai')
      GoogleGenAI.mockImplementation(() => ({
        models: { generateContent: mockGenerateContent }
      }))

      const client = new GeminiClient()
      const result = await client.generateText({
        prompt: '안녕하세요'
      })
      
      expect(result.text).toBe('생성된 텍스트입니다.')
      expect(result.tokensUsed).toBeDefined()
      expect(result.model).toBe('gemini-2.0-flash-001')
      expect(result.latencyMs).toBeGreaterThan(0)
    })

    it('빈 프롬프트에 대해 에러를 반환해야 한다', async () => {
      const client = new GeminiClient()
      
      await expect(client.generateText({ prompt: '' }))
        .rejects.toThrow()
    })

    it('너무 긴 입력에 대해 자동 잘라내기가 작동해야 한다', async () => {
      const longPrompt = 'a'.repeat(50000) // 매우 긴 텍스트
      
      const mockGenerateContent = jest.fn().mockResolvedValue({
        text: '잘라낸 후 생성된 텍스트'
      })
      
      const { GoogleGenAI } = require('@google/genai')
      GoogleGenAI.mockImplementation(() => ({
        models: { generateContent: mockGenerateContent }
      }))

      const client = new GeminiClient()
      const result = await client.generateText({ prompt: longPrompt })
      
      expect(result.text).toBe('잘라낸 후 생성된 텍스트')
      
      // API 호출 시 잘라낸 프롬프트가 사용되었는지 확인
      const calledWith = mockGenerateContent.mock.calls[0][0]
      expect(calledWith.contents.length).toBeLessThan(longPrompt.length)
    })
  })

  describe('레이트 리미팅', () => {
    it('레이트 리미트 상태를 올바르게 추적해야 한다', () => {
      const client = new GeminiClient({ rateLimitPerMinute: 10 })
      const status = client.getStatus()
      
      expect(status.rateLimit.currentRequests).toBe(0)
      expect(status.rateLimit.limit).toBe(10)
      expect(status.rateLimit.resetTime).toBeInstanceOf(Date)
    })
  })

  describe('에러 처리', () => {
    it('API 에러를 적절히 처리해야 한다', async () => {
      const mockGenerateContent = jest.fn().mockRejectedValue(
        new Error('API quota exceeded')
      )
      
      const { GoogleGenAI } = require('@google/genai')
      GoogleGenAI.mockImplementation(() => ({
        models: { generateContent: mockGenerateContent }
      }))

      const client = new GeminiClient()
      
      await expect(client.generateText({ prompt: '테스트' }))
        .rejects.toThrow(GeminiError)
    })
  })
})

describe('토큰 관련 유틸리티', () => {
  describe('estimateTokens', () => {
    it('영어 텍스트의 토큰 수를 추정해야 한다', () => {
      const englishText = 'Hello world, this is a test.'
      const tokens = estimateTokens(englishText)
      
      expect(tokens).toBeGreaterThan(0)
      expect(tokens).toBeLessThan(englishText.length)
    })

    it('한국어 텍스트의 토큰 수를 추정해야 한다', () => {
      const koreanText = '안녕하세요, 이것은 테스트입니다.'
      const tokens = estimateTokens(koreanText)
      
      expect(tokens).toBeGreaterThan(0)
      expect(tokens).toBeLessThan(koreanText.length)
    })

    it('빈 문자열에 대해 0을 반환해야 한다', () => {
      expect(estimateTokens('')).toBe(0)
      expect(estimateTokens(null as any)).toBe(0)
      expect(estimateTokens(undefined as any)).toBe(0)
    })
  })

  describe('validateTokenLimit', () => {
    it('토큰 한도 내의 입력을 허용해야 한다', () => {
      expect(validateTokenLimit(1000, 8192, 2000)).toBe(true)
    })

    it('토큰 한도를 초과하는 입력을 거부해야 한다', () => {
      expect(validateTokenLimit(7000, 8192, 2000)).toBe(false)
    })

    it('기본값으로 올바르게 작동해야 한다', () => {
      expect(validateTokenLimit(1000)).toBe(true)
      expect(validateTokenLimit(7000)).toBe(false)
    })
  })
})
