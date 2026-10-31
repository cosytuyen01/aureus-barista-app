/**
 * Cờ mở/đóng modal của các store module (`modals: Record<Key, boolean | null>`).
 * `null` = chưa mở lần nào, `false` = đã đóng — sheet/dialog dùng để biết có
 * cần mount hay không.
 */

export type ModalFlags<K extends string> = Record<K, boolean | null>

/** Mọi modal về trạng thái ban đầu. */
export function closedModals<K extends string>(
  keys: readonly K[]
): ModalFlags<K> {
  return Object.fromEntries(keys.map((k) => [k, null])) as ModalFlags<K>
}

/** Chỉ `key` mở, các modal khác đóng — mỗi store chỉ có một modal mở cùng lúc. */
export function onlyModal<K extends string>(
  keys: readonly K[],
  key: K
): ModalFlags<K> {
  return Object.fromEntries(keys.map((k) => [k, k === key])) as ModalFlags<K>
}
