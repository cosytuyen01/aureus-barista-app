import dayjs from "dayjs"

export type DatePickerCaptionLayout =
  | "label"
  | "dropdown"
  | "dropdown-months"
  | "dropdown-years"

export function resolveCalendarYearBounds(fromYear?: number, toYear?: number) {
  const currentYear = dayjs().year()
  const startYear = fromYear ?? currentYear - 100
  const endYear = toYear ?? currentYear + 10

  return {
    startMonth: new Date(startYear, 0),
    endMonth: new Date(endYear, 11),
  }
}
