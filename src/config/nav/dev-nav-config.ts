import type { NavSection } from './nav-config';

/**
 * Điều hướng Dev Portal — chỉ `Admin` truy cập được
 * (xem `config/portal-access.ts`).
 */
export const DEV_NAV: NavSection[] = [
  {
    key: 'menu',
    items: [
      { type: 'link', key: 'monitoring', labelKey: 'monitoring', path: '/monitoring', iconKey: 'ActivityIcon' },
      { type: 'link', key: 'feature-flags', labelKey: 'feature-flags', path: '/feature-flags', iconKey: 'ToggleOnIcon' },
      {
        type: 'group',
        key: 'ui-kit',
        labelKey: 'ui-kit',
        iconKey: 'DashboardSquare02Icon',
        defaultPath: '/ui-kit/stepper',
        children: [
          { type: 'link', key: 'ui-kit-stepper', labelKey: 'ui-kit-stepper', path: '/ui-kit/stepper' },
          { type: 'link', key: 'ui-kit-tree', labelKey: 'ui-kit-tree', path: '/ui-kit/tree' },
          { type: 'link', key: 'ui-kit-radio-group', labelKey: 'ui-kit-radio-group', path: '/ui-kit/radio-group' },
          { type: 'link', key: 'ui-kit-slider', labelKey: 'ui-kit-slider', path: '/ui-kit/slider' },
          { type: 'link', key: 'ui-kit-error-states', labelKey: 'ui-kit-error-states', path: '/ui-kit/error-states' },
        ],
      },
    ],
  },
];
