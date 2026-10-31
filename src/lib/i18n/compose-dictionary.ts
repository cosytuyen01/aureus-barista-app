import enTable from './dictionaries/en/table.json'
import enAuth from './dictionaries/en/auth.json'
import enBreadcrumb from './dictionaries/en/breadcrumb.json'
import enCommon from './dictionaries/en/common.json'
import enCrm from './dictionaries/en/crm.json'
import enDashboard from './dictionaries/en/dashboard.json'
import enHeader from './dictionaries/en/header.json'
import enNav from './dictionaries/en/nav.json'
import enNavSections from './dictionaries/en/nav-sections.json'
import enActivityLog from './dictionaries/en/activity-log.json'
import enLanding from './dictionaries/en/landing.json'
import enErrors from './dictionaries/en/errors.json'
import enRoles from './dictionaries/en/roles.json'
import enUsers from './dictionaries/en/users.json'
import { defaultDictionaryShape, type Dictionary, type Locale } from './types'

const viDictionary: Dictionary = defaultDictionaryShape

const enDictionary: Dictionary = {
  table: enTable,
  common: enCommon,
  breadcrumb: enBreadcrumb,
  navSections: enNavSections,
  nav: enNav,
  auth: enAuth,
  dashboard: enDashboard,
  crm: enCrm,
  activityLog: enActivityLog,
  header: enHeader,
  landing: enLanding,
  errors: enErrors,
  roles: enRoles,
  users: enUsers,
}

export const dictionaries: Record<Locale, Dictionary> = {
  vi: viDictionary,
  en: enDictionary,
}

export const composeDictionary = (locale: Locale): Dictionary => dictionaries[locale]
