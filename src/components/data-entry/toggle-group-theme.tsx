import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/motion-toggle-group"
import { useTheme } from "@/components/theme-provider"
import AppHugeIcon from "../general/app-huge-icon"

const THEME_OPTIONS = [
  { value: "light", label: "Toggle light", Icon: "Sun03Icon" },
  { value: "dark", label: "Toggle dark", Icon: "MoonIcon" },
  { value: "system", label: "Toggle system", Icon: "LaptopIcon" },
] as const

const ToggleGroupTheme = () => {
  const { theme, setTheme } = useTheme()

  return (
    <ToggleGroup
      type="single"
      value={theme}
      className="overflow-hidden rounded-full bg-primary/10 p-0.5"
    >
      {THEME_OPTIONS.map(({ value, label, Icon }) => (
        <ToggleGroupItem
          key={value}
          value={value}
          aria-label={label}
          className="h-7 min-w-7 px-1"
          buttonProps={{
            className:
              "aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background text-foreground [&_[data-slot=active-toggle-group-item]]:!rounded-full",
          }}
          onClick={() => setTheme(value)}
        >
          <AppHugeIcon icon={Icon} className="size-4 text-primary" />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export default ToggleGroupTheme
