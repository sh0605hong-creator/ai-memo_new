// lib/ai/test-summary-action.ts
// 테스트용 요약 생성 (DB 저장 없이)

'use server'

import { generateAITextForTest } from './actions'

export async function generateTestSummary(noteContent: string): Promise<{
  success: true
  data: {
    id: string
    content: string[]
    model: string
    createdAt: Date
  }
} | {
  success: false
  error: string
}> {
  try {
    if (!noteContent || noteContent.trim().length < 50) {
      return {
        success: false,
        error: '요약을 생성하려면 노트 내용이 최소 50자 이상이어야 합니다.'
      }
    }

    const prompt = `다음 노트 내용의 핵심을 3-6개의 불릿 포인트로 요약해주세요.

지침:
- 각 포인트는 한 문장으로 작성
- 중요도 순으로 배열
- 구체적이고 실행 가능한 내용 위주
- 원문의 맥락과 의도 보존

노트 내용:
${noteContent}

요약:`

    const result = await generateAITextForTest({ prompt })
    
    if (result.success) {
      const summaryText = result.data.text
      const bulletPoints = summaryText
        .split('\n')
        .map(line => line.replace(/^[-*•]\s*/, '').trim())
        .filter(line => line.length > 0 && line.length <= 200)
        .slice(0, 6)

      if (bulletPoints.length === 0) {
        return {
          success: false,
          error: '요약을 생성할 수 없습니다. 노트 내용을 다시 확인해주세요.'
        }
      }

      return {
        success: true,
        data: {
          id: 'test-summary-' + Date.now(),
          content: bulletPoints,
          model: 'gemini-2.0-flash-001',
          createdAt: new Date()
        }
      }
    } else {
      return result
    }
  } catch (error) {
    console.error('Test summary generation failed:', error)
    return {
      success: false,
      error: '테스트 요약 생성 중 오류가 발생했습니다.'
    }
  }
}
