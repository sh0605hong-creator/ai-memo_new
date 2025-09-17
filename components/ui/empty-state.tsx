// components/ui/empty-state.tsx
// 재사용 가능한 빈 상태 UI 컴포넌트
// 다양한 상황(노트 없음, 검색 결과 없음 등)에서 일관된 UX 제공
// shadcn/ui 컴포넌트 스타일과 호환되는 디자인

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { LucideIcon } from 'lucide-react'
import { ReactNode } from 'react'
import Link from 'next/link'

interface EmptyStateProps {
    /**
     * 표시할 아이콘 (Lucide 아이콘 컴포넌트)
     */
    icon: LucideIcon
    
    /**
     * 메인 제목
     */
    title: string
    
    /**
     * 설명 메시지
     */
    description: string
    
    /**
     * 액션 버튼 (선택사항)
     */
    action?: {
        label: string
        onClick?: () => void
        href?: string
        variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'destructive'
    }
    
    /**
     * 추가 콘텐츠 (선택사항)
     */
    children?: ReactNode
    
    /**
     * 컨테이너 크기 변형
     */
    size?: 'sm' | 'md' | 'lg'
    
    /**
     * 카드 스타일로 감쌀지 여부
     */
    withCard?: boolean
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    children,
    size = 'md',
    withCard = false
}: EmptyStateProps) {
    const getSizeClasses = () => {
        switch (size) {
            case 'sm':
                return {
                    container: 'py-8',
                    icon: 'w-12 h-12',
                    title: 'text-base',
                    description: 'text-sm'
                }
            case 'lg':
                return {
                    container: 'py-20',
                    icon: 'w-20 h-20',
                    title: 'text-xl',
                    description: 'text-base'
                }
            default: // md
                return {
                    container: 'py-16',
                    icon: 'w-16 h-16',
                    title: 'text-lg',
                    description: 'text-sm'
                }
        }
    }
    
    const sizeClasses = getSizeClasses()
    
    const content = (
        <div className={`text-center ${sizeClasses.container}`}>
            <div className="flex flex-col items-center space-y-4">
                {/* 아이콘 */}
                <div className="flex items-center justify-center">
                    <Icon className={`${sizeClasses.icon} text-gray-300`} />
                </div>
                
                {/* 제목과 설명 */}
                <div className="space-y-2">
                    <h3 className={`${sizeClasses.title} font-medium text-gray-900`}>
                        {title}
                    </h3>
                    <p className={`${sizeClasses.description} text-gray-500 max-w-sm mx-auto`}>
                        {description}
                    </p>
                </div>
                
                {/* 액션 버튼 */}
                {action && (
                    <div className="pt-2">
                        {action.href ? (
                            <Button asChild variant={action.variant || 'default'}>
                                <Link href={action.href}>
                                    {action.label}
                                </Link>
                            </Button>
                        ) : (
                            <Button 
                                variant={action.variant || 'default'}
                                onClick={action.onClick}
                            >
                                {action.label}
                            </Button>
                        )}
                    </div>
                )}
                
                {/* 추가 콘텐츠 */}
                {children && (
                    <div className="pt-4">
                        {children}
                    </div>
                )}
            </div>
        </div>
    )
    
    if (withCard) {
        return (
            <Card className="bg-gray-50/50">
                {content}
            </Card>
        )
    }
    
    return content
}
