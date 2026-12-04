import { CheckIcon, GlobeIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import localeMeta from "@/lib/i18n/locale-meta.json";
import { SUPPORTED_LOCALES, switchLocale, useLocale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

interface LocaleMeta {
  label: string;
  short: string;
}

/** Tên ngôn ngữ luôn hiển thị bằng chính ngôn ngữ đó nên không đưa vào messages. */
const LOCALE_META = localeMeta as Record<string, LocaleMeta>;

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const locale = useLocale();
  if (SUPPORTED_LOCALES.length < 2) return null;
  const active = LOCALE_META[locale] ?? { label: locale, short: locale.toUpperCase() };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="default"
          className={cn("gap-1.5 rounded-md px-2", className)}
          aria-label={`Ngôn ngữ: ${active.label}`}
        >
          <GlobeIcon className="size-4" aria-hidden="true" />
          <span className="font-medium text-xs tracking-tight">
            {active.short}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        {SUPPORTED_LOCALES.map((supportedLocale) => (
          <DropdownMenuItem
            key={supportedLocale}
            onSelect={() => switchLocale(supportedLocale)}
          >
            <span className="flex-1">
              {(LOCALE_META[supportedLocale] ?? { label: supportedLocale }).label}
            </span>
            {supportedLocale === locale ? (
              <CheckIcon className="size-4 opacity-70" aria-hidden="true" />
            ) : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
