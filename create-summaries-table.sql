-- summaries 테이블 생성 SQL
-- Supabase 대시보드의 SQL 에디터에서 실행하세요

CREATE TABLE IF NOT EXISTS "summaries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "note_id" uuid NOT NULL,
  "user_id" uuid NOT NULL,
  "model" text NOT NULL,
  "content" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now()
);

-- 인덱스 생성 (성능 향상)
CREATE INDEX IF NOT EXISTS "summaries_note_id_idx" ON "summaries" ("note_id");
CREATE INDEX IF NOT EXISTS "summaries_user_id_idx" ON "summaries" ("user_id");

-- 외래 키 제약 조건 (옵션)
-- ALTER TABLE "summaries" 
-- ADD CONSTRAINT "summaries_note_id_fkey" 
-- FOREIGN KEY ("note_id") REFERENCES "notes" ("id") ON DELETE CASCADE;

-- Row Level Security (RLS) 정책
ALTER TABLE "summaries" ENABLE ROW LEVEL SECURITY;

-- 사용자별 접근 정책
CREATE POLICY "Users can view their own summaries" ON "summaries"
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own summaries" ON "summaries"
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own summaries" ON "summaries"
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own summaries" ON "summaries"
  FOR DELETE USING (auth.uid() = user_id);
