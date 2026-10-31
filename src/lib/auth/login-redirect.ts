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

export function getPortSuffix(host: string): string {
  const colon = host.lastIndexOf(':');
  if (colon === -1) return '';
  const port = host.slice(colon + 1);
  return /^\d+$/.test(port) ? host.slice(colon) : '';
}

export function getRootDomain(host: string): string {
  if (host.includes('localhost')) return 'localhost';
  const hostWithoutPort = host.split(':')[0] ?? host;
  const parts = hostWithoutPort.split('.');
  return parts.slice(-2).join('.');
}

/**
 * Hosts where portal routing uses path rewrite on one origin (no app./dev. hop).
 * Includes Vercel preview URLs and custom apex domains.
 */
export function isSingleOriginHost(host: string): boolean {
  const hostWithoutPort = (host.split(':')[0] ?? host).toLowerCase();
  if (
    hostWithoutPort.endsWith('.vercel.app') ||
    hostWithoutPort.endsWith('.vercel.sh')
  ) {
    return true;
  }
  // Apex / custom single-domain deploys — cookies must stay on the same host.
  return !hostWithoutPort.startsWith('app.') && !hostWithoutPort.startsWith('dev.');
}

export function getPortalFromHost(host: string): Portal {
  const hostWithoutPort = host.split(':')[0] ?? host;
  return hostWithoutPort.startsWith('dev.') ? 'dev' : 'app';
}

export function resolveTargetPortal(
  roles: readonly string[],
  preferredPortal: Portal
): Portal | null {
  if (hasPortalAccess(roles, preferredPortal)) return preferredPortal;
  if (hasPortalAccess(roles, 'app')) return 'app';
  if (hasPortalAccess(roles, 'dev')) return 'dev';
  return null;
}

export function getDefaultPathForPortal(portal: Portal): string {
  return portal === 'dev' ? '/monitoring' : '/dashboard';
}

export function buildPortalOrigin(
  portal: Portal,
  rootDomain: string,
  protocol: string,
  portSuffix: string,
  sourceHost?: string,
): string {
  if (sourceHost && isSingleOriginHost(sourceHost)) {
    const hostWithoutPort = sourceHost.split(':')[0] ?? sourceHost;
    return `${protocol}//${hostWithoutPort}${getPortSuffix(sourceHost)}`;
  }
  const subdomain = portal === 'dev' ? 'dev' : 'app';
  return `${protocol}//${subdomain}.${rootDomain}${portSuffix}`;
}

/** Full URL for an already-authenticated user leaving `/auth/login`. */
export function buildAuthenticatedLoginRedirectUrl(options: {
  roles: readonly string[];
  host: string;
  protocol: string;
  redirectParam: string | null;
}): string | null {
  const { roles, host, protocol, redirectParam } = options;
  const targetPortal = resolveTargetPortal(roles, getPortalFromHost(host));
  if (!targetPortal) return null;

  const path =
    redirectParam && isSafeRedirectPath(redirectParam)
      ? redirectParam
      : getDefaultPathForPortal(targetPortal);

  const origin = buildPortalOrigin(
    targetPortal,
    getRootDomain(host),
    protocol,
    getPortSuffix(host),
    host,
  );

  return new URL(path, origin).toString();
}
