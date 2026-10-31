/**
 * Phân giải thông điệp lỗi từ service layer thành chuỗi hiển thị được.
 *
 * Service của các module ném `new Error('users.error.notFound')` — tức là một
 * KHOÁ i18n, không phải câu chữ. Form/dialog lại render thẳng `error.message`,
 * nên người dùng thấy đúng chuỗi khoá đó trên màn hình.
 *
 * Helper này tra khoá theo đường dẫn chấm trong từ điển; không khớp thì trả lại
 * nguyên chuỗi — lỗi mạng hay message lạ từ BE vẫn hiện được như cũ.
 *
 * Đặt ở `lib/i18n` chứ không trong module: nhiều module cùng cần, và mọi
 * module ném khoá i18n sau này cũng dùng chung.
 */

import type { Dictionary } from './types';

const KEY_PATTERN = /^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9_]+)+$/;

function lookup(dict: unknown, path: string[]): string | null {
  let node: unknown = dict;

  for (const segment of path) {
    if (node == null || typeof node !== 'object') return null;
    node = (node as Record<string, unknown>)[segment];
  }

  return typeof node === 'string' ? node : null;
}

/**
 * @param raw     `error.message` — có thể là khoá i18n hoặc câu chữ thường.
 * @param dict    Từ điển đang hoạt động (`useT().dict`).
 * @param params  Giá trị thay cho placeholder dạng `{name}` trong bản dịch.
 */
export function resolveErrorMessage(
  raw: string | null | undefined,
  dict: Dictionary,
  params?: Record<string, string | number>,
): string {
  if (!raw) return '';
  // Câu chữ thường (có dấu cách, hoặc không đúng dạng khoá) — trả nguyên văn.
  if (!KEY_PATTERN.test(raw)) return raw;

  const translated = lookup(dict, raw.split('.'));
  if (translated == null) return raw;

  if (!params) return translated;

  return Object.entries(params).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, String(value)),
    translated,
  );
}
