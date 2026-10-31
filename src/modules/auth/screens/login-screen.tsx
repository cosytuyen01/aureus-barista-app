import { Suspense } from 'react'
import AuthWrapper from '../components/auth-wrapper'
import LoginForm from '../components/login-form'
import { Skeleton } from '@/components/ui/skeleton'

/**
 * `LoginForm` đọc `useSearchParams()` để lấy tham số `redirect`. Hook đó buộc
 * nhánh cây phải chờ tới lúc chạy ở client, nên nếu không có Suspense bao ngoài
 * thì Next không prerender được `/auth/login` và `pnpm build` sẽ hỏng.
 */
function LoginFormFallback() {
    return (
        <div className="space-y-4">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-9 w-full" />
        </div>
    )
}

export default function LoginScreen() {
    return (
        <AuthWrapper>
            <Suspense fallback={<LoginFormFallback />}>
                <LoginForm />
            </Suspense>
        </AuthWrapper>
    )
}
