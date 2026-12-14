import { useAuthStore } from '@/store/auth-store';
import { RequestOptions } from '@/types/api';

// `Window.__ENV__` is declared once, in runtime-env.
import '@/lib/runtime-env';

export function getBaseUrl(): string {
    let url: string | undefined;
    if (typeof window !== 'undefined') {
        const runtime = window.__ENV__?.API_URL;
        if (runtime && !runtime.startsWith('__')) url = runtime;
    }
    url ??= process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
    return url.replace(/\/+$/, '');
}

/**
 * A single in-flight refresh shared by all callers, so a burst of parallel
 * 401s triggers only one `/auth/refresh` round-trip.
 */
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
    const refreshToken = useAuthStore.getState().refreshToken;
    if (!refreshToken) return null;

    refreshPromise ??= (async () => {
        try {
            const res = await fetch(`${getBaseUrl()}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken }),
            });
            if (!res.ok) return null;
            const data = (await res.json()) as {
                accessToken: string;
                refreshToken: string;
            };
            // Update tokens only — keep the existing user/role/persona.
            useAuthStore
                .getState()
                .setTokens(data.accessToken, data.refreshToken);
            return data.accessToken;
        } catch {
            return null;
        } finally {
            refreshPromise = null;
        }
    })();

    return refreshPromise;
}

/** Session is unrecoverable: clear it and send the user to the login screen. */
function handleSessionExpired() {
    useAuthStore.getState().logout();
    if (
        typeof window !== 'undefined' &&
        !window.location.pathname.startsWith('/login')
    ) {
        // Preserve where they were so login can bounce them back.
        const from = encodeURIComponent(
            window.location.pathname + window.location.search,
        );
        window.location.href = `/login?from=${from}`;
    }
}

/**
 * Reads the access token (works outside React). Prefers the in-memory Zustand
 * state — it's set synchronously by `login()` — and only falls back to
 * localStorage (e.g. before the store has rehydrated on a fresh page load).
 * Reading localStorage first would race the persist write right after login,
 * sending the initial post-login requests without a token → 401 → empty stores.
 */
function getStoredToken(): string | undefined {
    const inMemory = useAuthStore.getState().accessToken;
    if (inMemory) return inMemory;
    if (typeof window === 'undefined') return undefined;
    try {
        const raw = window.localStorage.getItem('fieldops-auth');
        if (!raw) return undefined;
        return JSON.parse(raw)?.state?.accessToken ?? undefined;
    } catch {
        return undefined;
    }
}

async function request<T>(
    method: string,
    path: string,
    options: RequestOptions = {},
): Promise<T> {
    const token =
        options.token ??
        (options.auth === false ? undefined : getStoredToken());

    const isFormData =
        typeof FormData !== 'undefined' && options.body instanceof FormData;

    const headers: Record<string, string> = {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const body = options.body
        ? (isFormData ? (options.body as BodyInit) : JSON.stringify(options.body))
        : undefined;

    const res = await fetch(`${getBaseUrl()}${path}`, {
        method,
        headers,
        body,
        signal: options.signal,
    });

    // An expired/invalid access token on an authenticated request: try one
    // silent refresh + retry, then give up and route to login.
    const isAuthedRequest = options.auth !== false && !path.startsWith('/auth/');
    if (res.status === 401 && isAuthedRequest && !options._retried) {
        const newToken = await refreshAccessToken();
        if (newToken) {
            return request<T>(method, path, {
                ...options,
                token: newToken,
                _retried: true,
            });
        }
        if (!options.skipSessionExpired) {
            handleSessionExpired();
        }
        throw new Error('Your session has expired. Please sign in again.');
    }

    if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
            const data = await res.json();
            const raw = data?.message ?? message;
            message = Array.isArray(raw) ? raw.join(', ') : raw;
        } catch {
            // ignore non-JSON error bodies
        }
        throw new Error(message);
    }

    if (res.status === 204) return undefined as T;

    // Some successful endpoints (such as OTP send/verify) return 201 with an
    // empty body. Parsing it as JSON would throw despite the successful status.
    const responseText = await res.text();
    if (!responseText.trim()) return undefined as T;
    const parsed = JSON.parse(responseText) as unknown;
    // Unwrap paginated `{ data: [...], meta: { ... } }` responses so list
    // services expecting `T[]` work with both array and paginated backends.
    if (
        parsed &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed) &&
        'data' in parsed &&
        'meta' in parsed &&
        Array.isArray((parsed as { data: unknown }).data)
    ) {
        const { data, meta } = parsed as {
            data: unknown[];
            meta?: { page?: number; totalPages?: number; hasNextPage?: boolean };
        };
        if (
            method === 'GET' &&
            !path.includes('page=') &&
            meta?.hasNextPage &&
            typeof meta.totalPages === 'number' &&
            meta.totalPages > 1
        ) {
            const sep = path.includes('?') ? '&' : '?';
            const remainingPages = await Promise.all(
                Array.from({ length: meta.totalPages - 1 }, (_, i) =>
                    request<unknown[]>(method, `${path}${sep}page=${i + 2}`, options),
                ),
            );
            return [...data, ...remainingPages.flat()] as T;
        }
        return data as T;
    }
    return parsed as T;
}

export const apiClient = {
    get: <T>(path: string, options?: RequestOptions) =>
        request<T>('GET', path, options),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
        request<T>('POST', path, { ...options, body }),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
        request<T>('PUT', path, { ...options, body }),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
        request<T>('PATCH', path, { ...options, body }),
    delete: <T>(path: string, options?: RequestOptions) =>
        request<T>('DELETE', path, options),
};
