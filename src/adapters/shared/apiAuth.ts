// ============================================
// Shared auth helpers for API-backed adapters (ApiAdapter, PagedStorageAdapter, ...)
// ============================================

/**
 * How to obtain the auth token:
 * - a static string
 * - a sync function, e.g. `() => localStorage.getItem('token')`
 * - an async function, e.g. `() => fetch('/api/token').then(r => r.text())`
 * Return `null`/`undefined` to send the request without a token.
 */
export type ApiToken =
    | string
    | null
    | undefined
    | (() => string | null | undefined)
    | (() => Promise<string | null | undefined>);

export interface ApiAuthConfig {
    /** Where the token is attached. Default: 'header'. */
    type?: 'header' | 'query';
    /** Header name when type is 'header'. Default: 'Authorization'. */
    headerName?: string;
    /** Value prefix in the header, e.g. 'Bearer'. Default: 'Bearer'. Use '' for the raw token. */
    scheme?: string;
    /** Query string param name when type is 'query'. Default: 'access_token'. */
    queryParam?: string;
    /** How to obtain the token. See {@link ApiToken}. */
    token?: ApiToken;
    /**
     * If the request comes back 401 and `token` is a function, call it again
     * (in case it refreshes/re-fetches internally) and retry once. Default: true.
     */
    retryOnUnauthorized?: boolean;
}

export async function resolveApiToken(auth: ApiAuthConfig): Promise<string | null | undefined> {
    const token = auth.token;
    if (typeof token === 'function') return token();
    return token;
}

export async function buildAuthHeaders(
    auth: ApiAuthConfig,
    extra?: Record<string, string>
): Promise<Record<string, string>> {
    const headers: Record<string, string> = { ...extra };

    if (auth.type !== 'query') {
        const token = await resolveApiToken(auth);
        if (token) {
            const headerName = auth.headerName ?? 'Authorization';
            const scheme = auth.scheme ?? 'Bearer';
            headers[headerName] = scheme ? `${scheme} ${token}` : token;
        }
    }

    return headers;
}

export async function applyQueryAuth(auth: ApiAuthConfig, url: string): Promise<string> {
    if (auth.type !== 'query') return url;
    const token = await resolveApiToken(auth);
    if (!token) return url;
    const param = auth.queryParam ?? 'access_token';
    return `${url}${url.includes('?') ? '&' : '?'}${param}=${encodeURIComponent(token)}`;
}

/** Sync counterpart for URL-only getters; only a static string token can be embedded synchronously. */
export function applyQueryAuthSync(auth: ApiAuthConfig, url: string): string {
    if (auth.type !== 'query') return url;
    const token = auth.token;
    if (typeof token !== 'string' || !token) return url;
    const param = auth.queryParam ?? 'access_token';
    return `${url}${url.includes('?') ? '&' : '?'}${param}=${encodeURIComponent(token)}`;
}

export function shouldRetryOnUnauthorized(auth: ApiAuthConfig, status: number, attempt: number): boolean {
    return status === 401 && attempt === 0 && (auth.retryOnUnauthorized ?? true) && typeof auth.token === 'function';
}

export async function defaultParseErrorMessage(response: Response, fallback: string): Promise<string> {
    try {
        const data = await response.clone().json();
        if (typeof data?.error === 'string') return data.error;
        if (typeof data?.message === 'string') return data.message;
        // ASP.NET ProblemDetails shape (title/detail), as used by e.g. the octane360 Storage API
        if (typeof data?.title === 'string') return data.detail ? `${data.title}: ${data.detail}` : data.title;
    } catch {
        // response wasn't JSON - fall through to the generic message
    }
    return `${fallback}: ${response.status} ${response.statusText}`;
}
