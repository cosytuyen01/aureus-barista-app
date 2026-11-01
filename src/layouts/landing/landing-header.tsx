import { useMemo } from 'react';

import { messagesWithPrefix } from '@/lib/i18n/messages';
import { LandingHeaderClient } from './landing-header-client';

/**
 * Outer header of the landing: reads the `landing.nav.*` messages and hands
 * it to `landing-header-client.tsx`, which owns the scroll-aware part.
 *
 * `overlay` = trang này mở đầu bằng hero ảnh tối, nên header nằm đè lên và để
 * trong suốt cho tới khi người dùng cuộn. Các trang phụ không có hero ảnh nên
 * truyền `false` và header đặc ngay từ đầu.
 */
export function LandingHeader() {
  const nav = useMemo(() => messagesWithPrefix('landing.nav.'), []);

  return <LandingHeaderClient overlay={true} nav={nav} />;
}

export default LandingHeader;
