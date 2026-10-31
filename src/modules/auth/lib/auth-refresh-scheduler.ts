import { getAuthState, clearSession } from './auth-token';
import { refreshAccessToken, redirectToLogin } from '../services/auth-session-refresh';

const REFRESH_LEAD_MS = 2 * 60 * 1000;
const MIN_SCHEDULE_MS = 30 * 1000;

let timerId: ReturnType<typeof setTimeout> | null = null;

function scheduleNext(): void {
  if (timerId != null) {
    clearTimeout(timerId);
    timerId = null;
  }

  if (typeof window === 'undefined') return;

  const state = getAuthState();
  if (!state?.authenticated || !state.expiresAt) return;

  const msUntilRefresh = state.expiresAt - Date.now() - REFRESH_LEAD_MS;
  const delay = msUntilRefresh <= 0 ? 0 : Math.max(msUntilRefresh, MIN_SCHEDULE_MS);

  timerId = setTimeout(async () => {
    timerId = null;
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      scheduleNext();
    } else {
      clearSession();
      redirectToLogin();
    }
  }, delay);
}

export function startRefreshScheduler(): void {
  scheduleNext();
}

export function stopRefreshScheduler(): void {
  if (timerId != null) {
    clearTimeout(timerId);
    timerId = null;
  }
}

export function restartRefreshScheduler(): void {
  stopRefreshScheduler();
  startRefreshScheduler();
}
