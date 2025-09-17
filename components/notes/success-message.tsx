// components/notes/success-message.tsx
// URL 파라미터를 통해 전달된 성공 메시지를 표시하는 클라이언트 컴포넌트
// 자동으로 사라지는 토스트 형태의 성공 알림 제공
// 노트 삭제, 편집 등의 성공 상황에서 사용

'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Check, X } from 'lucide-react'

export function SuccessMessage() {
    const searchParams = useSearchParams()
    const [show, setShow] = useState(false)
    const [message, setMessage] = useState('')

    useEffect(() => {
        const deleted = searchParams.get('deleted')
        
        if (deleted === 'true') {
            setMessage('노트가 삭제되었습니다')
            setShow(true)
            
            // URL에서 파라미터 제거
            const newUrl = window.location.pathname
            window.history.replaceState({}, '', newUrl)
            
            // 3초 후 자동으로 사라짐
            const timer = setTimeout(() => {
                setShow(false)
            }, 3000)
            
            return () => clearTimeout(timer)
        }
    }, [searchParams])

    if (!show) return null

    return (
        <div className="fixed top-4 right-4 z-50 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 shadow-lg max-w-sm">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="flex-shrink-0">
                            <Check className="w-5 h-5 text-green-600" />
                        </div>
                        <p className="text-sm font-medium text-green-800">
                            {message}
                        </p>
                    </div>
                    <button
                        onClick={() => setShow(false)}
                        className="flex-shrink-0 ml-4 text-green-400 hover:text-green-600 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    )
}
