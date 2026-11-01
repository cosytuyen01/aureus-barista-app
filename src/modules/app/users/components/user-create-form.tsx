import { useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import notify from "@/components/feedback/app-notify"
import {
  AppRadioGroup,
  type AppRadioTone,
} from "@/components/data-entry/app-radio-group"
import { InputApp } from "@/components/data-entry"
import { FieldError } from "@/components/ui/field"
import { ROLES } from "@/config/roles"
import { resolveErrorMessage } from "@/lib/i18n"

import {
  userCreateSchema,
  type UserCreateFormValues,
} from "../schemas/user-form-schema"
import { useCreateUser } from "../hooks/use-users-query"
import { useCreatableRoles } from "../hooks/use-creatable-roles"
import { useUsersContext } from "../stores/users-store"
import type { CreatedUser } from "../types/user"
import { m, lookupMessage } from "@/lib/i18n/messages";

export const USER_CREATE_FORM_ID = "user-create-form"

/** Màu nhẹ cho từng thẻ vai trò để phân biệt bằng mắt — chỉ trình bày. */
const ROLE_TONE: Partial<Record<string, AppRadioTone>> = {
  [ROLES.Admin]: "info",
  [ROLES.User]: "success",
}

const DEFAULT_VALUES: UserCreateFormValues = {
  fullName: "",
  username: "",
  password: "",
  role: "",
}

interface UserCreateFormProps {
  onCreated?: (created: CreatedUser) => void
}

export function UserCreateForm({ onCreated }: UserCreateFormProps) {
  const closeModal = useUsersContext((s) => s.closeModal)
  const createUser = useCreateUser()
  const {
    options,
    isLoading: rolesLoading,
    error: rolesError,
    refetch,
    canCreate,
  } = useCreatableRoles()

  const form = useForm<UserCreateFormValues>({
    resolver: zodResolver(userCreateSchema),
    defaultValues: DEFAULT_VALUES,
  })

  // Preselect khi chỉ 1 option (Admin tạo Manager). Form chỉ mount khi sheet
  // mở, nên đóng sheet là state (kể cả mật khẩu) bị bỏ cùng component.
  useEffect(() => {
    if (!form.getValues("role") && options.length === 1) {
      form.setValue("role", options[0].value)
    }
  }, [options, form])

  // Schema trả MÃ lỗi (`username`, `usernameFormat`…) làm `message` — tra sang
  // câu i18n đúng loại lỗi thay vì mỗi field một câu cố định.
  const fieldError = (name: keyof UserCreateFormValues) => {
    const key = form.formState.errors[name]?.message
    return key ? <FieldError>{lookupMessage(`users.form.errors.${key}`)}</FieldError> : null
  }

  const control = form.control

  const onSubmit = async (values: UserCreateFormValues) => {
    try {
      const fullName = values.fullName.trim()
      const { userId } = await createUser.mutateAsync({
        fullName,
        username: values.username.trim(),
        password: values.password,
        role: values.role,
      })
      notify.success({ title: m["users.form.created"]() })
      closeModal()
      onCreated?.({ userId, fullName, role: values.role })
    } catch {
      // Lỗi hiển thị qua `createUser.error` ở cuối form.
    }
  }

  return (
    <form
      id={USER_CREATE_FORM_ID}
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-5"
    >
      <InputApp
        name="fullName"
        control={control}
        label={m["users.form.fullName"]()}
        placeholder={m["users.form.placeholders.fullName"]()}
        icon="UserIcon"
        autoComplete="off"
        required
      />
      {fieldError("fullName")}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <InputApp
            name="username"
            control={control}
            label={m["users.form.username"]()}
            placeholder={m["users.form.placeholders.username"]()}
            icon="UserAccountIcon"
            autoComplete="off"
            required
          />
          {fieldError("username")}
        </div>
        <div>
          <InputApp
            name="password"
            control={control}
            type="password"
            label={m["users.form.password"]()}
            placeholder={m["users.form.placeholders.password"]()}
            icon="LockPasswordIcon"
            autoComplete="new-password"
            required
          />
          {fieldError("password")}
        </div>
      </div>

      {!canCreate ? (
        <p className="rounded-md border border-dashed bg-muted/30 p-3 text-sm text-muted-foreground">
          {m["users.form.noRoleAvailable"]()}
        </p>
      ) : rolesError ? (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          <p>{m["users.form.rolesLoadError"]()}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-1 text-xs underline-offset-4 hover:underline"
          >
            {m["common.errorRetry"]()}
          </button>
        </div>
      ) : (
        <Controller
          control={form.control}
          name="role"
          render={({ field, fieldState }) => (
            <AppRadioGroup
              variant="card"
              value={field.value}
              onValueChange={field.onChange}
              options={options.map((o) => ({
                value: o.value,
                label: o.label,
                tone: ROLE_TONE[o.value],
              }))}
              aria-label={m["users.form.role"]()}
              error={fieldState.error ? m["users.form.errors.role"]() : undefined}
              disabled={rolesLoading || options.length === 0}
            />
          )}
        />
      )}

      {createUser.error && (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          <p>
            {resolveErrorMessage((createUser.error as Error).message)}
          </p>
          {(createUser.error as { traceId?: string })?.traceId && (
            <p className="mt-1 font-mono text-xs opacity-70">
              {(createUser.error as { traceId?: string }).traceId}
            </p>
          )}
        </div>
      )}
    </form>
  )
}
