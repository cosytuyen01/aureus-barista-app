import type { ComponentType, HTMLAttributeAnchorTarget, ReactNode } from 'react';

/**
 * Hợp đồng dữ liệu của thanh điều hướng ngang.
 *
 * Đệ quy không giới hạn cấp: cấp 0 nằm trên thanh, cấp 1 là panel thả xuống,
 * từ cấp 2 trở đi bay ngang sang cạnh panel cha.
 *
 * Cố ý nhận `label` đã dịch sẵn (ReactNode) thay vì `labelKey`: primitive này
 * không được biết tới hệ i18n nào để còn bê nguyên sang source khác.
 */
export type NavMenuNode = {
  key: string;
  label: ReactNode;
  /** Bỏ trống = mục chỉ để mở submenu, không điều hướng. */
  href?: string;
  description?: ReactNode;
  icon?: ReactNode;
  target?: HTMLAttributeAnchorTarget;
  disabled?: boolean;
  children?: NavMenuNode[];
};

/** `onDark` dành cho header trong suốt nằm đè lên hero ảnh tối. */
export type NavMenuTone = 'default' | 'onDark';

export type NavMenuLinkProps = {
  href: string;
  target?: HTMLAttributeAnchorTarget;
  className?: string;
  children: ReactNode;
  'aria-current'?: 'page';
};

/**
 * Điểm nối duy nhất với router của từng source. Mặc định là `next/link`;
 * source dùng react-router chỉ cần truyền component tương đương.
 */
export type NavMenuLinkComponent = ComponentType<NavMenuLinkProps>;
