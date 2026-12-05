import { AppTooltip } from "@/components/data-display/app-tooltip"
import AppHugeIcon from "./app-huge-icon"
import { ButtonApp } from "./app-button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export type SortValue = {
  sortBy: string
  sortOrder: "asc" | "desc"
}

export type SortOption = SortValue & {
  label: string
}

export type SortDropdownProps = {
  label: string
  value: SortValue
  options: readonly SortOption[]
  onChange: (value: SortValue) => void
  disabled?: boolean
}

/** A single-choice sort menu; callers supply supported fields and localized labels. */
export function SortDropdown({
  label,
  value,
  options,
  onChange,
  disabled,
}: SortDropdownProps) {
  const selectedIndex = options.findIndex(
    (option) =>
      option.sortBy.toLowerCase() === value.sortBy.toLowerCase() &&
      option.sortOrder === value.sortOrder
  )
  const selected = options[selectedIndex]
  const accessibleLabel = selected ? `${label}: ${selected.label}` : label

  return (
    <DropdownMenu>
      <AppTooltip text={accessibleLabel}>
        <DropdownMenuTrigger asChild>
          <ButtonApp
            variant="outline"
            size="icon-lg"
            disabled={disabled}
            aria-label={accessibleLabel}
          >
            <AppHugeIcon icon="ArrowUpDownIcon" size={20} aria-hidden />
          </ButtonApp>
        </DropdownMenuTrigger>
      </AppTooltip>
      <DropdownMenuContent align="end" className="min-w-60">
        <DropdownMenuRadioGroup
          value={selectedIndex < 0 ? "" : String(selectedIndex)}
          onValueChange={(id) => {
            const option = options[Number(id)]
            if (option)
              onChange({ sortBy: option.sortBy, sortOrder: option.sortOrder })
          }}
        >
          {options.map((option, index) => (
            <DropdownMenuRadioItem
              key={`${option.sortBy}:${option.sortOrder}`}
              value={String(index)}
              className="min-h-11 text-sm"
            >
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
