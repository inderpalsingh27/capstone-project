const BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');
const TOKEN_KEY = 'welfare-monitor:token';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// sessionStorage: the session ends when the tab is closed, which suits shared devices.
export const getToken = () => window.sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token: string | null) =>
  token ? window.sessionStorage.setItem(TOKEN_KEY, token) : window.sessionStorage.removeItem(TOKEN_KEY);

let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn;
};

async function send(path: string, init: RequestInit = {}) {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      ...init,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    if (res.status === 401 && token) {
      setToken(null);
      onUnauthorized();
    }
    throw new ApiError(res.status, body?.error ?? 'Something went wrong. Please try again.');
  }
  return res;
}

export async function api<T = void>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await send(path, {
    method,
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export async function uploadAudio<T>(path: string, blob: Blob): Promise<T> {
  const res = await send(path, { method: 'POST', headers: { 'Content-Type': blob.type || 'audio/webm' }, body: blob });
  return (await res.json()) as T;
}

export async function download(path: string, filename: string) {
  const blob = await (await send(path)).blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const errorMessage = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong.');
