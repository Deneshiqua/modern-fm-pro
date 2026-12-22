// ============================================
// Generic API Adapter - Configurable REST/OpenAPI Backend
// ============================================
//
// Talks to any HTTP backend (a hand-rolled REST API, an OpenAPI/Swagger
// service such as https://storage.octane360.net/swagger/Storage/swagger.json,
// a BFF, ...). Every endpoint URL/method and the way the auth token is
// obtained and attached are configurable - nothing about the target API is
// hardcoded.
//
// Zero-config usage (`new ApiAdapter({ baseUrl: '/api/files' })`) reproduces
// the same HTTP contract as RestAdapter. Override `endpoints`, `auth`,
// `mapItem` / `mapList` and `transformBody` to fit a different backend shape.

import type { DeleteItemTarget, FileItem, FileManagerAdapter, UploadProgress } from '@/types';
import {
    applyQueryAuth,
    applyQueryAuthSync,
    buildAuthHeaders,
    defaultParseErrorMessage,
    shouldRetryOnUnauthorized,
} from './shared/apiAuth';
import type { ApiAuthConfig, ApiToken } from './shared/apiAuth';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type { ApiToken };

/** @deprecated use {@link ApiAuthConfig} (identical shape, shared across adapters) */
export type ApiAdapterAuthConfig = ApiAuthConfig;

export interface ApiEndpointDef {
    /**
     * URL template, relative to `baseUrl` unless it starts with `http(s)://`.
     * Any `{param}` placeholder present in the template is substituted with
     * the matching call parameter (URI-encoded). Any parameter that has no
     * matching placeholder is appended to the query string instead - so a
     * template can address an API that puts values in the path
     * (`/files/{path}`) or one that expects a query string (`/files`, with
     * `path` appended as `?path=...`), with no extra config either way.
     */
    url: string;
    /** Default: 'GET'. */
    method?: HttpMethod;
}

export interface ApiAdapterEndpoints {
    list: ApiEndpointDef;
    createFolder: ApiEndpointDef;
    /** If the template contains `{path}`/`{id}`, items are deleted one request at a time; otherwise one batched request is sent. */
    delete: ApiEndpointDef;
    rename: ApiEndpointDef;
    /** If the template contains `{path}`/`{id}`, items are moved one request at a time; otherwise one batched request is sent. */
    move: ApiEndpointDef;
    /** If the template contains `{path}`/`{id}`, items are copied one request at a time; otherwise one batched request is sent. */
    copy: ApiEndpointDef;
    upload: ApiEndpointDef;
    download: ApiEndpointDef;
    save: ApiEndpointDef;
    /** URL-only, no request is made - used by `getPreviewUrl`. */
    preview: ApiEndpointDef;
    search: ApiEndpointDef;
}

export type ApiOperation = keyof ApiAdapterEndpoints;

export interface ApiAdapterConfig {
    /** Root URL of the backend, e.g. 'https://storage.octane360.net/api/storages' or '/api/files'. */
    baseUrl: string;
    /** How to obtain and attach the auth token. Omit for no auth. */
    auth?: ApiAdapterAuthConfig;
    /** Per-operation endpoint overrides. Anything left out keeps the RestAdapter-compatible default. */
    endpoints?: Partial<ApiAdapterEndpoints>;
    /** Extra headers merged into every request (static object, or a function for values that can change, e.g. a tenant id). */
    headers?: Record<string, string> | (() => Record<string, string> | Promise<Record<string, string>>);
    /** Passed straight to `fetch`. Use 'include' for cookie-session backends. */
    credentials?: RequestCredentials;
    /** Maps one raw API item (any shape) into a {@link FileItem}. Default: passthrough. */
    mapItem?: (raw: unknown) => FileItem;
    /** Extracts the array of raw items from a list/search/upload response. Default: accepts a bare array, or `{ items | data | results: [...] }`. */
    mapList?: (raw: unknown) => unknown[];
    /** Per-operation hook to reshape the outgoing JSON body before it's sent (e.g. rename fields to match the backend). */
    transformBody?: Partial<Record<ApiOperation, (defaultBody: Record<string, unknown>) => unknown>>;
    /** Extracts a human-readable error message from a failed response. Default: reads `error` / `message` / `title`+`detail` (ASP.NET ProblemDetails shape), falling back to the HTTP status text. */
    parseErrorMessage?: (response: Response, fallback: string) => Promise<string> | string;
}

const DEFAULT_ENDPOINTS: ApiAdapterEndpoints = {
    list: { url: '', method: 'GET' },
    createFolder: { url: '/folder', method: 'POST' },
    delete: { url: '', method: 'DELETE' },
    rename: { url: '/rename', method: 'PATCH' },
    move: { url: '/move', method: 'PATCH' },
    copy: { url: '/copy', method: 'POST' },
    upload: { url: '/upload', method: 'POST' },
    download: { url: '/download', method: 'GET' },
    save: { url: '/save', method: 'PUT' },
    preview: { url: '/preview', method: 'GET' },
    search: { url: '/search', method: 'GET' },
};

function isPerItem(endpoint: ApiEndpointDef): boolean {
    return endpoint.url.includes('{path}') || endpoint.url.includes('{id}');
}

function buildUrl(baseUrl: string, template: string, params: Record<string, string | undefined>): string {
    let resolved = template;
    const leftover: Record<string, string> = {};

    for (const [key, value] of Object.entries(params)) {
        if (value === undefined) continue;
        const placeholder = `{${key}}`;
        if (resolved.includes(placeholder)) {
            resolved = resolved.split(placeholder).join(encodeURIComponent(value));
        } else {
            leftover[key] = value;
        }
    }

    const isAbsolute = /^https?:\/\//i.test(resolved);
    const path = isAbsolute
        ? resolved
        : `${baseUrl}${resolved === '' || resolved.startsWith('/') ? resolved : `/${resolved}`}`;

    const search = new URLSearchParams(leftover).toString();
    if (!search) return path;
    return `${path}${path.includes('?') ? '&' : '?'}${search}`;
}

function defaultMapList(raw: unknown): unknown[] {
    if (Array.isArray(raw)) return raw;
    const obj = raw as Record<string, unknown> | null | undefined;
    if (Array.isArray(obj?.items)) return obj.items as unknown[];
    if (Array.isArray(obj?.data)) return obj.data as unknown[];
    if (Array.isArray(obj?.results)) return obj.results as unknown[];
    return [];
}

export class ApiAdapter implements FileManagerAdapter {
    private baseUrl: string;
    private auth: ApiAuthConfig;
    private endpoints: ApiAdapterEndpoints;
    private headersConfig?: ApiAdapterConfig['headers'];
    private credentials?: RequestCredentials;
    private mapItemFn: (raw: unknown) => FileItem;
    private mapListFn: (raw: unknown) => unknown[];
    private transformBody: Partial<Record<ApiOperation, (defaultBody: Record<string, unknown>) => unknown>>;
    private parseErrorMessage: (response: Response, fallback: string) => Promise<string> | string;

    constructor(config: ApiAdapterConfig) {
        this.baseUrl = config.baseUrl.replace(/\/$/, '');
        this.auth = config.auth ?? {};
        this.endpoints = { ...DEFAULT_ENDPOINTS, ...config.endpoints };
        this.headersConfig = config.headers;
        this.credentials = config.credentials;
        this.mapItemFn = config.mapItem ?? ((raw) => raw as FileItem);
        this.mapListFn = config.mapList ?? defaultMapList;
        this.transformBody = config.transformBody ?? {};
        this.parseErrorMessage = config.parseErrorMessage ?? defaultParseErrorMessage;
    }

    private async buildHeaders(extra?: Record<string, string>): Promise<Record<string, string>> {
        const staticHeaders = typeof this.headersConfig === 'function' ? await this.headersConfig() : this.headersConfig ?? {};
        return buildAuthHeaders(this.auth, { ...staticHeaders, ...extra });
    }

    private async request(
        operation: ApiOperation,
        urlParams: Record<string, string | undefined>,
        options: {
            body?: Record<string, unknown> | FormData;
            isForm?: boolean;
            responseType: 'json' | 'blob' | 'none';
            fallbackError: string;
            endpointOverride?: ApiEndpointDef;
            attempt?: number;
        }
    ): Promise<unknown> {
        const endpoint = options.endpointOverride ?? this.endpoints[operation];
        const method = endpoint.method ?? 'GET';
        const url = await applyQueryAuth(this.auth, buildUrl(this.baseUrl, endpoint.url, urlParams));

        const init: RequestInit = { method, credentials: this.credentials };

        if (options.body !== undefined) {
            if (options.isForm) {
                init.body = options.body as FormData;
                init.headers = await this.buildHeaders();
            } else {
                const transform = this.transformBody[operation];
                const finalBody = transform ? transform(options.body as Record<string, unknown>) : options.body;
                init.body = JSON.stringify(finalBody);
                init.headers = await this.buildHeaders({ 'Content-Type': 'application/json' });
            }
        } else {
            init.headers = await this.buildHeaders();
        }

        const res = await fetch(url, init);

        if (shouldRetryOnUnauthorized(this.auth, res.status, options.attempt ?? 0)) {
            return this.request(operation, urlParams, { ...options, attempt: 1 });
        }

        if (!res.ok) {
            throw new Error(await this.parseErrorMessage(res, options.fallbackError));
        }

        if (options.responseType === 'blob') return res.blob();
        if (options.responseType === 'none') return undefined;
        const text = await res.text();
        return text ? JSON.parse(text) : null;
    }

    async listFiles(path: string): Promise<FileItem[]> {
        const json = await this.request('list', { path }, { responseType: 'json', fallbackError: 'Failed to list files' });
        return this.mapListFn(json).map((item) => this.mapItemFn(item));
    }

    async createFolder(path: string, name: string): Promise<FileItem> {
        const json = await this.request(
            'createFolder',
            {},
            { body: { path, name }, responseType: 'json', fallbackError: 'Failed to create folder' }
        );
        return this.mapItemFn(json);
    }

    async deleteItems(targets: DeleteItemTarget[]): Promise<void> {
        const endpoint = this.endpoints.delete;

        if (isPerItem(endpoint)) {
            for (const target of targets) {
                await this.request(
                    'delete',
                    { path: target.path, id: target.path },
                    { responseType: 'none', fallbackError: `Failed to delete ${target.path}` }
                );
            }
            return;
        }

        await this.request(
            'delete',
            {},
            {
                body: { paths: targets.map((t) => t.path), targets },
                responseType: 'none',
                fallbackError: 'Failed to delete items',
            }
        );
    }

    async renameItem(path: string, newName: string): Promise<FileItem> {
        const json = await this.request(
            'rename',
            {},
            { body: { path, newName }, responseType: 'json', fallbackError: 'Failed to rename item' }
        );
        return this.mapItemFn(json);
    }

    async moveItems(sourcePaths: string[], targetPath: string): Promise<void> {
        const endpoint = this.endpoints.move;

        if (isPerItem(endpoint)) {
            for (const sourcePath of sourcePaths) {
                await this.request(
                    'move',
                    { path: sourcePath, id: sourcePath },
                    { body: { path: sourcePath, targetPath }, responseType: 'none', fallbackError: `Failed to move ${sourcePath}` }
                );
            }
            return;
        }

        await this.request(
            'move',
            {},
            { body: { sourcePaths, targetPath }, responseType: 'none', fallbackError: 'Failed to move items' }
        );
    }

    async copyItems(sourcePaths: string[], targetPath: string): Promise<void> {
        const endpoint = this.endpoints.copy;

        if (isPerItem(endpoint)) {
            for (const sourcePath of sourcePaths) {
                await this.request(
                    'copy',
                    { path: sourcePath, id: sourcePath },
                    { body: { path: sourcePath, targetPath }, responseType: 'none', fallbackError: `Failed to copy ${sourcePath}` }
                );
            }
            return;
        }

        await this.request(
            'copy',
            {},
            { body: { sourcePaths, targetPath }, responseType: 'none', fallbackError: 'Failed to copy items' }
        );
    }

    async uploadFiles(path: string, files: File[], onProgress?: (progress: UploadProgress[]) => void): Promise<FileItem[]> {
        const formData = new FormData();
        formData.append('path', path);
        files.forEach((file) => formData.append('files', file));

        if (onProgress) {
            onProgress(files.map((file) => ({ file, progress: 0, status: 'uploading' as const })));
        }

        try {
            const json = await this.request(
                'upload',
                {},
                { body: formData, isForm: true, responseType: 'json', fallbackError: 'Failed to upload files' }
            );

            if (onProgress) {
                onProgress(files.map((file) => ({ file, progress: 100, status: 'success' as const })));
            }

            return this.mapListFn(json).map((item) => this.mapItemFn(item));
        } catch (err) {
            if (onProgress) {
                const message = err instanceof Error ? err.message : 'Upload failed';
                onProgress(files.map((file) => ({ file, progress: 0, status: 'error' as const, error: message })));
            }
            throw err;
        }
    }

    async downloadFile(path: string): Promise<Blob> {
        return this.request('download', { path }, { responseType: 'blob', fallbackError: 'Failed to download file' }) as Promise<Blob>;
    }

    async saveFileContent(path: string, content: string | Blob): Promise<FileItem> {
        const formData = new FormData();
        formData.append('path', path);
        formData.append('content', content instanceof Blob ? content : new Blob([content], { type: 'text/plain' }));

        const json = await this.request(
            'save',
            {},
            { body: formData, isForm: true, responseType: 'json', fallbackError: 'Failed to save file' }
        );
        return this.mapItemFn(json);
    }

    getPreviewUrl(path: string): string {
        return applyQueryAuthSync(this.auth, buildUrl(this.baseUrl, this.endpoints.preview.url, { path }));
    }

    getDownloadUrl(path: string): string {
        return applyQueryAuthSync(this.auth, buildUrl(this.baseUrl, this.endpoints.download.url, { path }));
    }

    async search(path: string, query: string): Promise<FileItem[]> {
        const json = await this.request('search', { path, q: query }, { responseType: 'json', fallbackError: 'Failed to search files' });
        return this.mapListFn(json).map((item) => this.mapItemFn(item));
    }
}
