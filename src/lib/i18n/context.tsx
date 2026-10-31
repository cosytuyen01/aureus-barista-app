'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { dictionaries } from './compose-dictionary'
import {
  DEFAULT_LOCALE,
  COOKIE_NAME,
  isLocale,
  type Dictionary,
  type Locale,
} from './types'

type Vars = Record<string, string | number>

const interpolate = (template: string, vars?: Vars): string => {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? `{${key}}`))
}

interface I18nContextValue {
  locale: Locale
  dict: Dictionary
  setLocale: (locale: Locale) => void
  t: (template: string, vars?: Vars) => string
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  dict: dictionaries[DEFAULT_LOCALE],
  setLocale: () => {},
  t: (template, vars) => interpolate(template, vars),
})

let activeDictionary: Dictionary = dictionaries[DEFAULT_LOCALE]

/**
 * Từ điển của locale đang hiển thị, cho code chạy ngoài cây React (vd callback
 * của QueryCache). Trong component thì dùng `useT()`.
 */
export const getActiveDictionary = (): Dictionary => activeDictionary

export function LocaleProvider({
  children,
  initialLocale,
}: {
  children: ReactNode
  initialLocale?: Locale
}) {
  const [locale, setLocaleState] = useState<Locale>(
    initialLocale ?? DEFAULT_LOCALE,
  )
  const dict = useMemo(() => dictionaries[locale], [locale])
  useEffect(() => {
    activeDictionary = dict
  }, [dict])
  const t = useCallback(
    (template: string, vars?: Vars) => interpolate(template, vars),
    [],
  )

  const setLocale = useCallback((newLocale: Locale) => {
    if (!isLocale(newLocale)) return
    document.cookie = `${COOKIE_NAME}=${newLocale};path=/;max-age=31536000`
    setLocaleState(newLocale)
  }, [])

  return (
    <I18nContext.Provider value={{ locale, dict, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  )
}

export const useT = () => useContext(I18nContext)

export type { Dictionary, Locale } from './types'
