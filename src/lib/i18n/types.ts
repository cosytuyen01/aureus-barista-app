import viTable from './dictionaries/vi/table.json'
import viAuth from './dictionaries/vi/auth.json'
import viBreadcrumb from './dictionaries/vi/breadcrumb.json'
import viCommon from './dictionaries/vi/common.json'
import viCrm from './dictionaries/vi/crm.json'
import viDashboard from './dictionaries/vi/dashboard.json'
import viHeader from './dictionaries/vi/header.json'
import viNav from './dictionaries/vi/nav.json'
import viNavSections from './dictionaries/vi/nav-sections.json'
import viActivityLog from './dictionaries/vi/activity-log.json'
import viLanding from './dictionaries/vi/landing.json'
import viErrors from './dictionaries/vi/errors.json'
import viRoles from './dictionaries/vi/roles.json'
import viUsers from './dictionaries/vi/users.json'

export const SUPPORTED_LOCALES = ['vi', 'en'] as const
export type Locale = (typeof SUPPORTED_LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'vi'
export const COOKIE_NAME = 'NEXT_LOCALE'

export const isLocale = (value: string): value is Locale =>
  (SUPPORTED_LOCALES as readonly string[]).includes(value)

export const defaultDictionaryShape = {
  table: viTable,
  common: viCommon,
  breadcrumb: viBreadcrumb,
  navSections: viNavSections,
  nav: viNav,
  auth: viAuth,
  dashboard: viDashboard,
  crm: viCrm,
  activityLog: viActivityLog,
  header: viHeader,
  landing: viLanding,
  errors: viErrors,
  roles: viRoles,
  users: viUsers,
} as const

export type Dictionary = typeof defaultDictionaryShape
