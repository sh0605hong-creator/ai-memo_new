// test-supabase-connection.js
// Supabase 클라이언트로 데이터베이스 연결 테스트
// 문제 진단을 위해 Supabase 연결 상태를 확인

const { createClient } = require('@supabase/supabase-js')

async function testSupabaseConnection() {
  try {
    console.log('🔍 Supabase 연결 테스트 시작...')
    
    const supabaseUrl = 'https://epekopmweiupkjgpaxrt.supabase.co'
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVwZWtvcG13ZWl1cGtqZ3BheHJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5OTQyMDgsImV4cCI6MjA3MzU3MDIwOH0.26VKDM39p_83rZDeUB7UmQFwuPG5A8q0hefko-KQJJo'
    
    const supabase = createClient(supabaseUrl, supabaseKey)
    
    // 1. notes 테이블 확인
    console.log('📝 notes 테이블 확인 중...')
    const { data: notesData, error: notesError } = await supabase
      .from('notes')
      .select('count')
      .limit(1)
    
    if (notesError) {
      console.error('❌ notes 테이블 에러:', notesError.message)
    } else {
      console.log('✅ notes 테이블 정상')
    }
    
    // 2. summaries 테이블 확인
    console.log('📊 summaries 테이블 확인 중...')
    const { data: summariesData, error: summariesError } = await supabase
      .from('summaries')
      .select('count')
      .limit(1)
    
    if (summariesError) {
      console.error('❌ summaries 테이블 에러:', summariesError.message)
    } else {
      console.log('✅ summaries 테이블 정상')
    }
    
    // 3. 사용자 인증 확인
    console.log('👤 사용자 인증 확인 중...')
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError) {
      console.error('❌ 인증 에러:', authError.message)
    } else if (user) {
      console.log('✅ 사용자 인증됨:', user.id)
    } else {
      console.log('⚠️ 사용자 인증되지 않음')
    }
    
    // 4. 간단한 데이터 조회 테스트
    console.log('🔍 데이터 조회 테스트 중...')
    const { data: testData, error: testError } = await supabase
      .from('notes')
      .select('*')
      .limit(1)
    
    if (testError) {
      console.error('❌ 데이터 조회 에러:', testError.message)
    } else {
      console.log('✅ 데이터 조회 성공:', testData)
    }
    
  } catch (error) {
    console.error('❌ 연결 테스트 중 에러:', error)
  }
}

testSupabaseConnection()
