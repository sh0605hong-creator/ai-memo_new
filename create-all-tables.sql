-- create-all-tables.sql
-- 모든 필요한 테이블을 생성하는 SQL 스크립트
-- Supabase SQL Editor에서 실행하세요

-- 1. notes 테이블 생성
CREATE TABLE IF NOT EXISTS "notes" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "title" text NOT NULL DEFAULT '제목 없음',
  "content" text,
  "created_at" timestamp with time zone DEFAULT now(),
  "updated_at" timestamp with time zone DEFAULT now()
);

-- 2. summaries 테이블 생성
CREATE TABLE IF NOT EXISTS "summaries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "note_id" uuid NOT NULL,
  "user_id" uuid NOT NULL,
  "model" text NOT NULL,
  "content" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now()
);

-- 3. 인덱스 생성
CREATE INDEX IF NOT EXISTS "notes_user_id_idx" ON "notes" ("user_id");
CREATE INDEX IF NOT EXISTS "summaries_note_id_idx" ON "summaries" ("note_id");
CREATE INDEX IF NOT EXISTS "summaries_user_id_idx" ON "summaries" ("user_id");

-- 4. RLS 활성화
ALTER TABLE "notes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "summaries" ENABLE ROW LEVEL SECURITY;

-- 5. RLS 정책 생성 - notes
CREATE POLICY "Users can view their own notes" ON "notes"
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own notes" ON "notes"
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own notes" ON "notes"
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notes" ON "notes"
  FOR DELETE USING (auth.uid() = user_id);

-- 6. RLS 정책 생성 - summaries
CREATE POLICY "Users can view their own summaries" ON "summaries"
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own summaries" ON "summaries"
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own summaries" ON "summaries"
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own summaries" ON "summaries"
  FOR DELETE USING (auth.uid() = user_id);
