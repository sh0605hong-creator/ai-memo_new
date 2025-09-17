-- RLS 정책 설정 SQL
-- Supabase 콘솔에서 SQL Editor로 실행해야 하는 스크립트
-- 사용자별 노트 접근 제어를 위한 Row Level Security 정책

-- RLS 활성화
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- 정책 생성: 사용자는 자신의 노트만 조회 가능
CREATE POLICY "Users can view own notes" ON public.notes
  FOR SELECT USING (auth.uid() = user_id);

-- 정책 생성: 사용자는 자신의 노트만 생성 가능
CREATE POLICY "Users can create own notes" ON public.notes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 정책 생성: 사용자는 자신의 노트만 수정 가능
CREATE POLICY "Users can update own notes" ON public.notes
  FOR UPDATE USING (auth.uid() = user_id);

-- 정책 생성: 사용자는 자신의 노트만 삭제 가능
CREATE POLICY "Users can delete own notes" ON public.notes
  FOR DELETE USING (auth.uid() = user_id);
