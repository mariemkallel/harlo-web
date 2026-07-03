let onUnauthorized: (() => void) | null = null;

function setUnauthorizedHandler(fn: () => void): void {
  onUnauthorized = fn;
}

async function apiFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, options);
  if (res.status === 401) {
    onUnauthorized?.();
    throw new Error('Session expired. Please sign in again.');
  }
  return res;
}

export { apiFetch, setUnauthorizedHandler };
