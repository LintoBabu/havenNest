/** Small fetch wrapper: sends cookies, parses JSON and throws an Error with the server's message. */
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

let onUnauthorized = () => {};
/** Called when the server says the session is missing or expired (HTTP 401). */
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

export async function api(path, { method = "GET", body, formData } = {}) {
  const options = { method, credentials: "include", headers: {} };
  if (formData) {
    options.body = formData;
  } else if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`/api${path}`, options);
  } catch {
    throw new ApiError("Can't reach the server. Is the API running?", 0);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok || data?.success === false) {
    if (res.status === 401 && !path.startsWith("/auth/")) onUnauthorized();
    throw new ApiError(data?.message || `Request failed (${res.status})`, res.status);
  }
  return data;
}

export const uploadImage = async (file) => {
  if (file.size > 2 * 1024 * 1024) throw new ApiError(`${file.name} is larger than 2 MB`, 400);
  const formData = new FormData();
  formData.append("image", file);
  const data = await api("/upload/image", { method: "POST", formData });
  return data.url;
};
