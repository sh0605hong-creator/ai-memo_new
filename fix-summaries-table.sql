-- 기존 정책들 제거 후 재생성
-- 1단계: 기존 정책들 제거 (에러가 나도 무시하고 계속 진행)
DROP POLICY IF EXISTS "Users can view their own summaries" ON "summaries";
DROP POLICY IF EXISTS "Users can insert their own summaries" ON "summaries";
DROP POLICY IF EXISTS "Users can update their own summaries" ON "summaries";
DROP POLICY IF EXISTS "Users can delete their own summaries" ON "summaries";

-- 2단계: 테이블이 없다면 생성
CREATE TABLE IF NOT EXISTS "summaries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "note_id" uuid NOT NULL,
  "user_id" uuid NOT NULL,
  "model" text NOT NULL,
  "content" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now()
);

-- 3단계: 인덱스 생성 (이미 있으면 무시됨)
CREATE INDEX IF NOT EXISTS "summaries_note_id_idx" ON "summaries" ("note_id");
CREATE INDEX IF NOT EXISTS "summaries_user_id_idx" ON "summaries" ("user_id");

-- 4단계: RLS 활성화
ALTER TABLE "summaries" ENABLE ROW LEVEL SECURITY;

-- 5단계: 새로운 정책들 생성
CREATE POLICY "Users can view their own summaries" ON "summaries"
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own summaries" ON "summaries"
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own summaries" ON "summaries"
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own summaries" ON "summaries"
  FOR DELETE USING (auth.uid() = user_id);
