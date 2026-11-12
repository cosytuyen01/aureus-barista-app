import type {
  UserCreatePayload,
  UserListParams,
  UserListRawResponse,
} from "./user";

/**
 * `getList` trả envelope `PaginatedResponse<UserListItem>` (PascalCase) đã được
 * service kiểm hình dạng — envelope hỏng thì ném lỗi, không trả về rỗng.
 */
export interface IUserService {
  getList(params: UserListParams): Promise<UserListRawResponse>
  create(payload: UserCreatePayload): Promise<{ userId: string }>
}
