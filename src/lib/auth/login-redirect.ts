import {
  hasPortalAccess,
  type Portal,
} from '@/config/portal-access';

export const AUTH_LOGIN_PATHS = ['/auth/login', '/login'] as const;

export function isSafeRedirectPath(path: string): boolean {
  if (!path || typeof path !== 'string') return false;

  let decodedPath = path;
  try {
    // Decode url-encoded payload (e.g. ..%2f..%2fevil.com)
    decodedPath = decodeURIComponent(path);
  } catch {
    return false; // Reject if invalid encoding
  }

  // 1. Chặn control characters
  if (/[\0\n\r\t]/.test(decodedPath)) return false;

  // 2. Chỉ cho phép bắt đầu bằng `/`
  if (!decodedPath.startsWith('/')) return false;

  // 3. Chặn protocol-relative (`//`, `/\`, `\\`)
  if (
    decodedPath.startsWith('//') ||
    decodedPath.startsWith('/\\') ||
    decodedPath.startsWith('\\')
  ) {
    return false;
  }

  // 4. Chặn path traversal (`..`)
  if (decodedPath.includes('..')) return false;

  // 5. Chặn login path (tránh lặp vô tận)
  const lowerPath = decodedPath.toLowerCase();
  if (AUTH_LOGIN_PATHS.some((p) => lowerPath.startsWith(p))) {
    return false;
  }

  return true;
}

export function resolveTargetPortal(
  roles: readonly string[],
  preferredPortal: Portal = 'app',
): Portal | null {
  if (hasPortalAccess(roles, preferredPortal)) return preferredPortal;
  if (hasPortalAccess(roles, 'app')) return 'app';
  if (hasPortalAccess(roles, 'dev')) return 'dev';
  return null;
}

export function getDefaultPathForPortal(portal: Portal): string {
  return portal === 'dev' ? '/monitoring' : '/dashboard';
}

/**
 * Where a signed-in user opening `/auth/login` goes: the sanitised `redirect`
 * parameter, else the home of the first portal the roles allow. Always a
 * same-origin path; the app runs on a single origin.
 */
export function resolveSignedInRedirectPath(options: {
  roles: readonly string[];
  redirectParam: string | null | undefined;
}): string | null {
  const targetPortal = resolveTargetPortal(options.roles);
  if (!targetPortal) return null;

  return options.redirectParam && isSafeRedirectPath(options.redirectParam)
    ? options.redirectParam
    : getDefaultPathForPortal(targetPortal);
}
