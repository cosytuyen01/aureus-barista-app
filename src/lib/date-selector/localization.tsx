
/**
 * Chuỗi hiển thị của cụm chọn khoảng ngày, phân giải theo BA TẦNG:
 *
 *   1) prop `localization` tại chỗ gọi
 *   2) `DateSelectorLocalizationProvider` bao ngoài
 *   3) `defaultDateSelectorLocalization` (tiếng Anh, nhúng sẵn trong mã nguồn)
 *
 * Tầng 3 là lý do copy cụm này sang project khác là chạy được ngay, không cần
 * khai báo dictionary nào. Đổi lại, cụm này cố ý KHÔNG biết gì về `@/lib/i18n`
 * — phần nối với ngôn ngữ của app nằm gọn ở
 * `src/providers/date-selector-localization-bridge.tsx`.
 *
 * Cùng khuôn với `src/lib/table/localization/`, chỉ gộp vào một file vì cụm
 * này ít chuỗi hơn nhiều.
 */

import * as React from "react";

// ─── Kiểu ────────────────────────────────────────────────────────────────────

/** Chuỗi bên trong panel lịch. */
export interface DateSelectorStrings {
  /** Placeholder của ô hiển thị khoảng ngày đã chọn. */
  placeholder: string;
  /** aria-label nút xoá lựa chọn. */
  clear: string;
  /** aria-label nút nhảy về tháng hiện tại. */
  today: string;
  previousMonth: string;
  nextMonth: string;
}

/** Chuỗi của lớp bọc dialog (`AppDateRanges`). */
export interface DateRangeStrings {
  /** Tiêu đề dialog. */
  title: string;
  /** Nhãn vế trái trên nút mở dialog khi chưa chọn. */
  fromDate: string;
  /** Nhãn vế phải trên nút mở dialog khi chưa chọn. */
  toDate: string;
  apply: string;
  cancel: string;
  /** aria-label nút xoá cả khoảng, hiện khi hover nút mở dialog. */
  clearAll: string;
}

export interface DateSelectorLocalization {
  selector: DateSelectorStrings;
  range: DateRangeStrings;
  /**
   * Locale tag truyền cho `Intl.DateTimeFormat` khi hiển thị ngày và sinh tên
   * tháng/thứ trong lịch. Tách khỏi ngôn ngữ nhãn vì định dạng ngày và ngôn
   * ngữ giao diện không nhất thiết đi cùng nhau.
   */
  dateLocale: string;
}

/**
 * Cho phép sửa lẻ vài khoá trong một nhóm mà không phải khai lại cả nhóm.
 * `Partial<DateSelectorLocalization>` không diễn tả được điều này — nó chỉ cho
 * bỏ trống nguyên nhóm.
 */
export type DateSelectorLocalizationOverrides = {
  [K in keyof DateSelectorLocalization]?: DateSelectorLocalization[K] extends string
    ? DateSelectorLocalization[K]
    : Partial<DateSelectorLocalization[K]>;
};

// ─── Từ điển ─────────────────────────────────────────────────────────────────

/**
 * Bản tiếng Anh — đồng thời là `defaultDateSelectorLocalization`.
 *
 * Là tầng cuối nên phải ĐẦY ĐỦ: mọi khoá đều có giá trị thật. Đừng để khoá nào
 * rỗng — thiếu chuỗi chỉ hiện ra khoảng trắng chứ không báo lỗi build.
 */
export const dateSelectorLocalizationEn: DateSelectorLocalization = {
  selector: {
    placeholder: "Select date range…",
    clear: "Clear selection",
    today: "Back to current month",
    previousMonth: "Previous month",
    nextMonth: "Next month",
  },
  range: {
    title: "Select date range",
    fromDate: "From date",
    toDate: "To date",
    apply: "Apply",
    cancel: "Cancel",
    clearAll: "Clear date range",
  },
  dateLocale: "en-US",
};

export const dateSelectorLocalizationVi: DateSelectorLocalization = {
  selector: {
    placeholder: "Chọn khoảng ngày…",
    clear: "Xoá lựa chọn",
    today: "Về tháng hiện tại",
    previousMonth: "Tháng trước",
    nextMonth: "Tháng sau",
  },
  range: {
    title: "Chọn khoảng ngày",
    fromDate: "Từ ngày",
    toDate: "Đến ngày",
    apply: "Áp dụng",
    cancel: "Huỷ bỏ",
    clearAll: "Xoá khoảng ngày",
  },
  dateLocale: "vi-VN",
};

export const defaultDateSelectorLocalization = dateSelectorLocalizationEn;

// ─── Gộp ─────────────────────────────────────────────────────────────────────

/**
 * Gộp override lên bản mặc định, đi sâu MỘT tầng vào từng nhóm.
 *
 * Phải sâu một tầng chứ không spread nông: `{ ...base, ...overrides }` với
 * `overrides = { selector: { clear: "..." } }` sẽ thay nguyên nhóm `selector`,
 * làm bốn khoá còn lại biến mất. Mất khoá không gây lỗi build — nó render ra
 * chuỗi rỗng — nên kiểu hỏng này rất khó thấy.
 *
 * Đúng một tầng là đủ: mọi nhóm ở đây đều là object phẳng gồm chuỗi, còn
 * `dateLocale` là chuỗi nên rơi vào nhánh gán thẳng.
 */
export function resolveDateSelectorLocalization(
  ...sources: (DateSelectorLocalizationOverrides | undefined | null)[]
): DateSelectorLocalization {
  const merged = { ...defaultDateSelectorLocalization } as Record<
    string,
    unknown
  >;

  for (const source of sources) {
    if (!source) continue;
    for (const [group, value] of Object.entries(source)) {
      if (value === undefined) continue;
      const base = merged[group];
      merged[group] =
        typeof value === "object" && value !== null && typeof base === "object"
          ? { ...(base as object), ...value }
          : value;
    }
  }

  return merged as unknown as DateSelectorLocalization;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const DateSelectorLocalizationContext =
  React.createContext<DateSelectorLocalization | null>(null);

export function DateSelectorLocalizationProvider({
  value,
  children,
}: {
  value: DateSelectorLocalization;
  children: React.ReactNode;
}) {
  return (
    <DateSelectorLocalizationContext.Provider value={value}>
      {children}
    </DateSelectorLocalizationContext.Provider>
  );
}

/** Giá trị context thô, chưa gộp với mặc định — `null` khi không có provider. */
export function useDateSelectorLocalizationContext(): DateSelectorLocalization | null {
  return React.useContext(DateSelectorLocalizationContext);
}

/**
 * Thứ tự ưu tiên: override tại chỗ gọi → context → mặc định tiếng Anh.
 *
 * Chỗ gọi thắng context để một component lẻ đặt chuỗi riêng được mà không phải
 * bọc thêm provider quanh nó.
 */
export function useDateSelectorLocalization(
  overrides?: DateSelectorLocalizationOverrides,
): DateSelectorLocalization {
  const fromContext = React.useContext(DateSelectorLocalizationContext);

  return React.useMemo(
    () => resolveDateSelectorLocalization(fromContext, overrides),
    [fromContext, overrides],
  );
}

// ─── Định dạng ───────────────────────────────────────────────────────────────

/**
 * Định dạng một ngày theo `dateLocale`.
 *
 * Gần trùng `src/lib/table/format.ts` nhưng cố ý không tái dùng: mỗi cụm tự
 * chứa để copy sang project khác được, đúng lý do đã ghi ở file đó. Năm chữ số
 * Intl trùng nhau là giá chấp nhận được để đổi lấy tính tách rời.
 */
export function formatDateSelectorDate(
  date: Date | string | number | undefined,
  locale: string = defaultDateSelectorLocalization.dateLocale,
  opts: Intl.DateTimeFormatOptions = {},
): string {
  if (!date) return "";

  try {
    return new Intl.DateTimeFormat(locale, {
      day: opts.day ?? "2-digit",
      month: opts.month ?? "2-digit",
      year: opts.year ?? "numeric",
      ...opts,
    }).format(new Date(date));
  } catch {
    return "";
  }
}
