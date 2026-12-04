const PRODUCTION_API_FALLBACK = "https://project-control-center-api-an28.onrender.com/api";

export function getApiBase(): string {
  const rawEnv = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    const isLocal = host === "localhost" || host === "127.0.0.1" || /^192\.168\.|^10\.|^172\./.test(host);

    if (rawEnv) {
      // Ignore misconfigured env var pointing to localhost while running on a deployed site,
      // or pointing back to the frontend's own Vercel origin.
      const pointsToLocal = rawEnv.includes("localhost") || rawEnv.includes("127.0.0.1");
      const pointsToSelf = rawEnv.startsWith(window.location.origin);
      if ((!pointsToLocal || isLocal) && !pointsToSelf) {
        return rawEnv.endsWith("/api") ? rawEnv : `${rawEnv}/api`;
      }
    }

    if (isLocal) {
      return `${window.location.protocol}//${host}:5000/api`;
    }
    return PRODUCTION_API_FALLBACK;
  }

  if (rawEnv) {
    return rawEnv.endsWith("/api") ? rawEnv : `${rawEnv}/api`;
  }
  return "http://localhost:5000/api";
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("pcc_auth_token");
}

export function setToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("pcc_auth_token", token);
  }
}

export function clearToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("pcc_auth_token");
    localStorage.removeItem("pcc_user");
  }
}

export function getStoredUser(): any | null {
  if (typeof window === "undefined") return null;
  try {
    const user = localStorage.getItem("pcc_user");
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: any): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("pcc_user", JSON.stringify(user));
  }
}

export async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers || {});

  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const base = getApiBase();
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  let res: Response;
  try {
    res = await fetch(`${base}${normalizedEndpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Unable to reach the server right now. If it is waking up from sleep, wait a few seconds and try again."
    );
  }

  if (res.status === 401) {
    clearToken();
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      window.location.href = "/login";
    }
  }

  const text = await res.text();
  let data: any = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    throw new Error(
      data?.error ||
        data?.message ||
        (res.status >= 500
          ? "The server is temporarily waking up or redeploying. Wait 20 seconds and try again."
          : `Could not complete request (status ${res.status}). Please try again.`)
    );
  }

  return (data ?? {}) as T;
}
