import { useEffect } from "react"
import FormCard from "./form-card"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { type LoginSchema, loginSchema } from "../schemas"
import AppFloatingInput from "@/components/data-entry/app-floating-input"
import { ButtonApp } from "@/components/general"
import { FieldGroup } from "@/components/ui/field"
import { Checkbox } from "@/components/ui/checkbox"
import notify from "@/components/feedback/app-notify"
import { siteConfig } from "@/config/site"
import { useRouter, useSearchParams } from "@/lib/navigation"
import { useLogin } from "../hooks/use-auth-query"
import { getRememberedLogin } from "../lib/auth-token"
import { isSafeRedirectPath } from "@/lib/auth/login-redirect"
import { APP_ROUTES } from "@/config/routes"
import { m } from "@/lib/i18n/messages";

export default function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const login = useLogin()
  const isLoading = login.isPending
  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      Username: "",
      Password: "",
      RememberUsername: false,
    },
  })

  useEffect(() => {
    const { username } = getRememberedLogin()
    if (!username) return

    form.reset({
      Username: username,
      Password: "",
      RememberUsername: true,
    })
  }, [form])

  const onSubmit = async (values: LoginSchema) => {
    await login.mutateAsync(
      {
        username: values.Username.trim(),
        password: values.Password,
        rememberUsername: values.RememberUsername,
      },
      {
        onSuccess() {
          const redirect = searchParams.get("redirect")

          notify.success({
            title: m["auth.loginSuccess"](),
            position: "top-center",
          })

          router.replace(
            redirect && isSafeRedirectPath(redirect)
              ? redirect
              : APP_ROUTES.dashboard
          )
        },
        onError(error) {
          form.setError("Password", { message: " " })
          notify.error({
            title:
              error instanceof Error && error.message
                ? error.message
                : m["auth.errorLoginFailed"](),
            position: "top-center",
          })
        },
      }
    )
  }

  return (
    <FormCard
      eyebrow="Cổng đăng nhập — Quản trị viên"
      title={`Đăng nhập ${siteConfig.name}`}
      description="Vui lòng đăng nhập để truy cập hệ thống"
      mobileTitle={m["auth.mobileWelcome"]()}
      mobileDescription={m["auth.mobileFormDescription"]()}
    >
      <form id="login-form" onSubmit={form.handleSubmit(onSubmit)}>
        <fieldset disabled={isLoading}>
          <FieldGroup className="gap-4 max-lg:gap-3">
            <AppFloatingInput
              name="Username"
              label={m["auth.usernameLabel"]()}
              startIcon="UserIcon"
              control={form.control}
              autoComplete="username"
              clearable
              forceLight
              className="shadow-none"
            />

            <AppFloatingInput
              name="Password"
              label={m["auth.passwordLabel"]()}
              startIcon="SquareLockPasswordIcon"
              type="password"
              control={form.control}
              autoComplete="current-password"
              clearable={false}
              forceLight
              className="shadow-none"
            />
          </FieldGroup>
        </fieldset>

        <div className="mt-4 hidden items-center justify-between text-sm lg:flex">
          <label className="flex cursor-pointer items-center gap-2 select-none">
            <Controller
              control={form.control}
              name="RememberUsername"
              render={({ field }) => (
                <Checkbox
                  id="remember-me"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <span className="text-xs leading-relaxed text-muted-foreground">
              {m["auth.rememberMe"]()}
            </span>
          </label>

          <a
            href="#"
            className="font-medium text-muted-foreground transition hover:text-foreground"
          >
            {m["auth.forgotPassword"]()}
          </a>
        </div>

        <ButtonApp
          isGradient
          type="submit"
          loading={isLoading}
          loadingText="Đang xác thực..."
          className="mt-5 h-12 w-full rounded-[12px] text-base font-semibold hover:translate-y-0 lg:mt-6 lg:h-11 lg:rounded-[12px] lg:text-sm"
          size="lg"
        >
          {m["auth.submit"]()}
        </ButtonApp>
      </form>
    </FormCard>
  )
}
