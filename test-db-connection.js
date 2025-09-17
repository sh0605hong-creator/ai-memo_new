// test-db-connection.js
// 데이터베이스 연결 테스트를 위한 간단한 스크립트
// 문제 진단을 위해 Supabase 연결 상태를 확인

const { createClient } = require('@supabase/supabase-js')

async function testConnection() {
  try {
    console.log('🔍 Supabase 연결 테스트 시작...')
    
    const supabaseUrl = 'https://epekopmweiupkjgpaxrt.supabase.co'
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVwZWtvcG13ZWl1cGtqZ3BheHJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5OTQyMDgsImV4cCI6MjA3MzU3MDIwOH0.26VKDM39p_83rZDeUB7UmQFwuPG5A8q0hefko-KQJJo'
    
    const supabase = createClient(supabaseUrl, supabaseKey)
    
    // 간단한 쿼리 테스트
    const { data, error } = await supabase
      .from('notes')
      .select('count')
      .limit(1)
    
    if (error) {
      console.error('❌ Supabase 연결 실패:', error)
    } else {
      console.log('✅ Supabase 연결 성공!')
      console.log('📊 데이터:', data)
    }
    
  } catch (error) {
    console.error('❌ 연결 테스트 중 에러:', error)
  }
}

testConnection()
