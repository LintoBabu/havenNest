/** Error thrown for any non-2xx API response, carrying the server's message and status. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly field?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  formData?: FormData;
  signal?: AbortSignal;
};

let onUnauthorized: () => void = () => {};

/** Registers what to do when the session has expired (HTTP 401 on a protected call). */
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

/** Calls `/api{path}` with cookies, sends/parses JSON and throws `ApiError` on failure. */
export async function apiRequest<T>(path: string, { method = "GET", body, formData, signal }: RequestOptions = {}) {
  const init: RequestInit = { method, credentials: "include", signal };
  if (formData) {
    init.body = formData;
  } else if (body !== undefined) {
    init.headers = { "Content-Type": "application/json" };
    init.body = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(`/api${path}`, init);
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }

  const data = (await res.json().catch(() => null)) as (T & { message?: string; field?: string }) | null;
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith("/auth/sign-")) onUnauthorized();
    throw new ApiError(data?.message ?? `Request failed (${res.status})`, res.status, data?.field);
  }
  return data as T;
}
