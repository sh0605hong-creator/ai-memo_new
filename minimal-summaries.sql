-- 최소한의 테이블만 생성 (정책은 나중에)
CREATE TABLE IF NOT EXISTS "summaries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "note_id" uuid NOT NULL,
  "user_id" uuid NOT NULL,
  "model" text NOT NULL,
  "content" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now()
);

-- RLS 비활성화 (임시로)
ALTER TABLE "summaries" DISABLE ROW LEVEL SECURITY;
