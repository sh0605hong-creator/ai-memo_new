// lib/db/connection.ts
// Drizzle ORM과 PostgreSQL 데이터베이스 연결 설정
// 환경 변수에서 DATABASE_URL을 읽어 Supabase PostgreSQL에 연결
// 싱글톤 패턴으로 데이터베이스 연결 인스턴스 관리

import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema/notes'

// 환경 변수 검증
if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL 환경 변수가 설정되지 않았습니다.')
}

// PostgreSQL 연결 클라이언트 생성
const client = postgres(process.env.DATABASE_URL, {
    max: 1, // 서버리스 환경에서 연결 수 제한
    idle_timeout: 20,
    connect_timeout: 60,
})

// Drizzle ORM 인스턴스 생성
export const db = drizzle(client, { schema })
