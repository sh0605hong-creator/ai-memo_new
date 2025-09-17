// app/notes/new/page.tsx
// 새 노트 작성 페이지
// 로그인 사용자만 접근 가능하며 노트 작성 폼 제공
// 미인증 사용자는 로그인 페이지로 리다이렉트

import { NoteForm } from '@/components/notes/note-form'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function NewNotePage() {
    // 사용자 인증 확인
    const supabase = await createClient()
    const {
        data: { user },
        error
    } = await supabase.auth.getUser()

    // 미인증 사용자는 로그인 페이지로 리다이렉트
    if (!user || error) {
        redirect('/signin')
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <NoteForm />
            </div>
        </div>
    )
}

export const metadata = {
    title: '새 노트 작성 - AI 메모장',
    description: '새로운 노트를 작성하여 아이디어와 생각을 기록하세요'
}
