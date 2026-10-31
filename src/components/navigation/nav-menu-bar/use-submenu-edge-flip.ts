'use client';

import { useCallback } from 'react';

/** Khoảng chừa tối thiểu tới mép viewport trước khi lật panel sang phía kia. */
const EDGE_GUTTER = 16;

/**
 * Lật panel con sang trái khi mép phải của nó vượt viewport.
 *
 * Ghi thẳng vào `dataset` thay vì `useState`: menu mở hoàn toàn bằng CSS hover,
 * nên một lần re-render cho mỗi lần rê chuột là chi phí thuần mà không làm cây
 * React đổi hình. Panel đang ở `visibility:hidden` chứ không `display:none` nên
 * vẫn có layout để đo.
 */
export function useSubmenuEdgeFlip() {
  return useCallback((event: { currentTarget: HTMLElement }) => {
    const panel = event.currentTarget.querySelector<HTMLElement>(
      ':scope > [data-slot="nav-submenu"]',
    );
    if (!panel) return;

    panel.dataset.flip = 'false';
    const { right } = panel.getBoundingClientRect();
    if (right > window.innerWidth - EDGE_GUTTER) panel.dataset.flip = 'true';
  }, []);
}
