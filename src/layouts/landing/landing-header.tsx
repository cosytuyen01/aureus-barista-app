import { getDictionary } from '@/lib/i18n/get-dictionary';
import { LandingHeaderClient } from './landing-header-client';

/**
 * Server Component bọc ngoài của header landing.
 *
 * Tách bạch với `landing-header-client.tsx` (Client Component chứa phần
 * scroll-aware) vì `useScrolled` là hook client — gọi nó trong Server
 * Component ném lỗi ngay khi SSR. Server chỉ chịu trách nhiệm nạp `nav` từ
 * dictionary và truyền vào client qua prop, không kéo i18n server API vào
 * bundle client.
 *
 * `overlay` = trang này mở đầu bằng hero ảnh tối, nên header nằm đè lên và để
 * trong suốt cho tới khi người dùng cuộn. Các trang phụ không có hero ảnh nên
 * truyền `false` và header đặc ngay từ đầu.
 */
export async function LandingHeader() {
  const { dict } = await getDictionary();
  const nav = dict.landing.nav as Record<string, string>;

  return <LandingHeaderClient overlay={true} nav={nav} />;
}

export default LandingHeader;
