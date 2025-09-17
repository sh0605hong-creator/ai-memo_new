// drizzle.config.ts
// Drizzle Kit 설정 파일 - 마이그레이션 및 스키마 관리를 위한 설정
// DATABASE_URL 환경 변수를 통해 Supabase PostgreSQL에 연결
// lib/db/schema 폴더의 모든 스키마 파일을 자동으로 인식

import { config } from 'dotenv'
config({ path: '.env.local' })

import { defineConfig } from 'drizzle-kit'

// 환경 변수 확인 및 폴백
const databaseUrl = process.env.DATABASE_URL!

console.log('Database URL:', databaseUrl ? 'Found' : 'Not found')

export default defineConfig({
    out: './drizzle',
    schema: './lib/db/schema/*.ts',
    dialect: 'postgresql',
    dbCredentials: {
        url: databaseUrl
    }
})
