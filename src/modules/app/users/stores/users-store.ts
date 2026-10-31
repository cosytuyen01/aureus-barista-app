import { createStore, useStore } from "zustand"
import { closedModals, onlyModal } from "@/store/modal-flags"

/**
 * Trạng thái UI tạm thời của module Users — chỉ modal `CREATE`. Phase sau có
 * thể mở rộng `EDIT`, `DELETE` khi BE có endpoint tương ứng.
 */

export type UserModalKey = "CREATE"

const MODAL_KEYS: readonly UserModalKey[] = ["CREATE"]

export interface UsersState {
  modals: Record<UserModalKey, boolean | null>
  openModal: (key: UserModalKey) => void
  closeModal: () => void
}

export const createUsersStore = () =>
  createStore<UsersState>((set) => ({
    modals: closedModals(MODAL_KEYS),
    openModal: (key) =>
      set({
        modals: onlyModal(MODAL_KEYS, key),
      }),
    closeModal: () => set({ modals: closedModals(MODAL_KEYS) }),
  }))

export const usersStoreInstance = createUsersStore()

export function useUsersContext<T>(selector: (state: UsersState) => T): T {
  return useStore(usersStoreInstance, selector)
}
