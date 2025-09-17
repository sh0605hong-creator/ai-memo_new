# AI 메모장 설정 가이드

## 1. Supabase 설정

### 1.1 Supabase 프로젝트 생성
1. [Supabase](https://supabase.com)에 접속하여 로그인
2. "New project" 버튼 클릭
3. 프로젝트 이름, 비밀번호, 지역 설정 후 생성

### 1.2 환경 변수 설정
1. Supabase 대시보드에서 Settings > API 메뉴로 이동
2. 다음 정보를 확인:
   - `Project URL` (NEXT_PUBLIC_SUPABASE_URL)
   - `anon public` key (NEXT_PUBLIC_SUPABASE_ANON_KEY)

3. 프로젝트 루트에 `.env.local` 파일 생성:
```env
# Supabase 설정
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# 사이트 URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 1.3 인증 설정
1. Supabase 대시보드에서 Authentication > Settings로 이동
2. "Enable email confirmations" 체크
3. Site URL에 `http://localhost:3000` 추가
4. Redirect URLs에 `http://localhost:3000/auth/callback` 추가

## 2. 개발 서버 실행

```bash
# 의존성 설치
pnpm install

# 개발 서버 시작
pnpm dev
```

## 3. 문제 해결

### 회원가입 오류가 발생하는 경우:
1. `.env.local` 파일이 올바르게 설정되었는지 확인
2. Supabase URL과 API 키가 정확한지 확인
3. 브라우저 개발자 도구의 Console에서 에러 메시지 확인
4. 개발 서버를 재시작

### 이메일 인증 관련:
- 개발 환경에서는 Supabase 대시보드의 Authentication > Users에서 이메일 인증 상태를 수동으로 변경할 수 있습니다.

## 4. 데이터베이스 설정 (향후)

현재는 인증 기능만 구현되어 있으며, 메모 관리 기능을 위한 데이터베이스 테이블은 추후 추가될 예정입니다.
