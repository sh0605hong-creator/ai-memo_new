// check-db-tables.js
// 데이터베이스 테이블 존재 여부를 확인하는 스크립트
// 문제 진단을 위해 현재 데이터베이스 상태를 점검

const { createClient } = require('@supabase/supabase-js')

async function checkTables() {
  try {
    console.log('🔍 데이터베이스 테이블 확인 시작...')
    
    const supabaseUrl = 'https://epekopmweiupkjgpaxrt.supabase.co'
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVwZWtvcG13ZWl1cGtqZ3BheHJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5OTQyMDgsImV4cCI6MjA3MzU3MDIwOH0.26VKDM39p_83rZDeUB7UmQFwuPG5A8q0hefko-KQJJo'
    
    const supabase = createClient(supabaseUrl, supabaseKey)
    
    // notes 테이블 확인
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
    
    // summaries 테이블 확인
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
    
    // 사용자 인증 확인
    console.log('👤 사용자 인증 확인 중...')
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError) {
      console.error('❌ 인증 에러:', authError.message)
    } else if (user) {
      console.log('✅ 사용자 인증됨:', user.id)
    } else {
      console.log('⚠️ 사용자 인증되지 않음')
    }
    
  } catch (error) {
    console.error('❌ 테이블 확인 중 에러:', error)
  }
}

checkTables()
