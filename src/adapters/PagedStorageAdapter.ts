// ============================================
// Paged Storage Adapter - Directory+File (paged, id-based) REST backends
// ============================================
//
// For backends that model directories and files as separate, UUID-identified
// entities and list them through paged POST query endpoints - e.g. an
// ASP.NET service shaped like:
//
//   POST {baseUrl}/directories/paged
//     { page, pageSize, organizationId, isActive, deleted, parentDirectoryId }
//     -> { totalItems, items: StorageDirectoryDTO[] }
//
//   POST {baseUrl}/files/paged
//     { page, pageSize, organizationId, isActive, deleted, directoryId }
//     -> { totalItems, items: StorageFileDTO[] }
//
// `listFiles(path)` issues both requests (in parallel) for the directory
// identified by `path` and merges the results into FileItem[]. Every part of
// the request shape (base URL, endpoint paths, static query fields such as
// organizationId, and how the token is obtained) is configurable.
//
// Also wired: createFolder, deleteItems, renameItem, uploadFiles,
// downloadFile/getPreviewBlob, saveFileContent - matching an ASP.NET-style
// contract of:
//   POST   {baseUrl}/directories              full StorageDirectoryDTO    -> StorageDirectoryDTO (201)
//   PUT    {baseUrl}/directories/{id}          full StorageDirectoryDTO   -> StorageDirectoryDTO
//   DELETE {baseUrl}/directories/{id}/delete?organizationId={organizationId}
//   PUT    {baseUrl}/files/{id}                full StorageFileDTO        -> StorageFileDTO
//   DELETE {baseUrl}/files/{id}/delete?organizationId={organizationId}
//   POST   {baseUrl}/files/upload              multipart { directoryId, file } -> StorageFileDTO (new file)
//   PUT    {baseUrl}/files/{id}/upload         multipart { directoryId, file } -> StorageFileDTO (replace content, keeps id/URLs)
//   GET    {baseUrl}/files/{id}/view           binary, authenticated (header) - used by downloadFile/getPreviewBlob
// The directory/file PUT endpoints replace the whole entity, so renameItem
// merges the new name into the last-listed raw DTO (cached by id) rather
// than sending a partial body. moveItems/copyItems are not part of this
// contract yet and throw a clear "not configured" error.

import type { DeleteItemTarget, FileItem, FileManagerAdapter, UploadProgress } from '@/types';
import { applyQueryAuth, buildAuthHeaders, defaultParseErrorMessage, shouldRetryOnUnauthorized } from './shared/apiAuth';
import type { ApiAuthConfig } from './shared/apiAuth';

export const ROOT_DIRECTORY_ID = '00000000-0000-0000-0000-000000000000';

export interface PagedStorageEndpointDef {
    /** Relative to `baseUrl` unless it starts with `http(s)://`. `{id}` is substituted with the directory/file id. */
    url: string;
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
}

export interface PagedStorageEndpoints {
    /** Default: `{ url: '/directories/paged', method: 'POST' }`. */
    listDirectories: PagedStorageEndpointDef;
    /** Default: `{ url: '/files/paged', method: 'POST' }`. */
    listFiles: PagedStorageEndpointDef;
    /** Default: `{ url: '/directories', method: 'POST' }`. Full `StorageDirectoryDTO`-shaped body, see {@link PagedStorageAdapterConfig.buildCreateDirectoryBody}. */
    createDirectory: PagedStorageEndpointDef;
    /** Default: `{ url: '/directories/{id}', method: 'PUT' }`. Replaces the whole entity - see {@link renameItem}. */
    updateDirectory: PagedStorageEndpointDef;
    /** Default: `{ url: '/directories/{id}/delete?organizationId={organizationId}', method: 'DELETE' }`. */
    deleteDirectory: PagedStorageEndpointDef;
    /** Default: `{ url: '/files/{id}', method: 'PUT' }`. Replaces the whole entity - see {@link renameItem}. */
    updateFile: PagedStorageEndpointDef;
    /** Default: `{ url: '/files/{id}/delete?organizationId={organizationId}', method: 'DELETE' }`. */
    deleteFile: PagedStorageEndpointDef;
    /** Default: `{ url: '/files/upload', method: 'POST' }`. Multipart, one file per request. */
    uploadFile: PagedStorageEndpointDef;
    /**
     * Default: `{ url: '/files/{id}/upload', method: 'PUT' }`. Multipart, same
     * fields as `uploadFile` - replaces the physical content of an existing
     * file while keeping its id/directory/URLs. Used by `saveFileContent`
     * when overwriting a file that already exists; `uploadFile` (POST) is
     * still used for brand-new files.
     */
    updateFileContent: PagedStorageEndpointDef;
    /**
     * Default: `{ url: '/files/{id}/view', method: 'GET' }`. URL-only, used by
     * `getPreviewUrl` - no request is made through this adapter. Since the
     * browser loads this URL directly (`<img src>`, etc, no custom headers),
     * a static string `auth.token` is appended as a `?access_token=` query
     * param (or `auth.queryParam` if set) - an async token provider can't be
     * embedded synchronously, so `getPreviewUrl` returns an unauthenticated
     * URL in that case.
     */
    viewFile: PagedStorageEndpointDef;
}

export interface PagedStorageAdapterConfig {
    /** Root URL of the backend, e.g. 'https://webapi.octane360.net/api/storages'. */
    baseUrl: string;
    /** How to obtain and attach the auth token. Omit for no auth. */
    auth?: ApiAuthConfig;
    /**
     * Sent as-is in every list/create/upload request body (e.g. `{ organizationId: '...' }`).
     * Required by this backend on every request, not just list queries.
     */
    staticFilters?: Record<string, unknown>;
    /** Directory id that represents the FileManager root ('/'). Default: the all-zero GUID. */
    rootDirectoryId?: string;
    /** `pageSize` sent with every paged query. Default: 200. */
    pageSize?: number;
    /** Per-operation endpoint overrides. */
    endpoints?: Partial<PagedStorageEndpoints>;
    /** Extra headers merged into every request. */
    headers?: Record<string, string> | (() => Record<string, string> | Promise<Record<string, string>>);
    credentials?: RequestCredentials;
    /** Maps one raw directory DTO into a FileItem. Default matches the octane360 Storage API's `StorageDirectoryDTO`. */
    mapDirectory?: (raw: RawDTO, parentPath: string) => FileItem;
    /** Maps one raw file DTO into a FileItem. Default matches the octane360 Storage API's `StorageFileDTO`. */
    mapFile?: (raw: RawDTO, parentPath: string) => FileItem;
    /**
     * Builds the `directories/paged` request body. Default sends
     * `{ page: 1, pageSize, ...staticFilters, isActive: true, deleted: false, parentDirectoryId }`
     * - the `parentDirectoryId` key is left out entirely at root (this backend's
     * root-level rows don't reliably carry the root sentinel GUID, and neither
     * omitting nor sending `null` are equivalent server-side - see {@link toApiParentId}).
     */
    buildListDirectoriesBody?: (
        parentDirectoryId: string | null,
        ctx: { pageSize: number; staticFilters: Record<string, unknown> }
    ) => Record<string, unknown>;
    /** Builds the `files/paged` request body. Default sends `{ page: 1, pageSize, ...staticFilters, isActive: true, deleted: false, directoryId }` - the `directoryId` key is left out entirely at root, see {@link buildListDirectoriesBody}. */
    buildListFilesBody?: (
        directoryId: string | null,
        ctx: { pageSize: number; staticFilters: Record<string, unknown> }
    ) => Record<string, unknown>;
    /**
     * Builds the `directories` create request body (a full `StorageDirectoryDTO`-shaped
     * object, not the slimmer create model - that endpoint doesn't apply `organizationId`
     * correctly on this backend). Default sends:
     * `{ ...staticFilters, name, path, parentDirectoryId, isActive: true, deleted: false, id: ROOT_DIRECTORY_ID }`
     * - `path` is the backend's own slash-joined name path (no leading slash, e.g.
     * `"ŞUBELER/aabbcc"`), `parentDirectoryId` is the root sentinel GUID at root
     * (not `null`), and `id` is sent as the all-zero GUID placeholder - the backend assigns the real one.
     */
    buildCreateDirectoryBody?: (
        name: string,
        parentDirectoryId: string,
        ctx: { defaultVisibilityType: number; staticFilters: Record<string, unknown>; path: string }
    ) => Record<string, unknown>;
    /** Builds the multipart body for `files/upload`. Default sends `{ directoryId, file, visibilityType: defaultVisibilityType, ...staticFilters }`. */
    buildUploadForm?: (
        file: File,
        directoryId: string,
        ctx: { defaultVisibilityType: number; staticFilters: Record<string, unknown> }
    ) => FormData;
    /** `visibilityType` sent on create/upload when not overridden by the hooks above. Default: 0. */
    defaultVisibilityType?: number;
    parseErrorMessage?: (response: Response, fallback: string) => Promise<string> | string;
}

/** Shape of one raw directory/file DTO returned by the backend - fields read defensively, see {@link defaultMapDirectory}/{@link defaultMapFile}. */
export type RawDTO = Record<string, unknown>;

const DEFAULT_ENDPOINTS: PagedStorageEndpoints = {
    listDirectories: { url: '/directories/paged', method: 'POST' },
    listFiles: { url: '/files/paged', method: 'POST' },
    createDirectory: { url: '/directories', method: 'POST' },
    updateDirectory: { url: '/directories/{id}', method: 'PUT' },
    deleteDirectory: { url: '/directories/{id}/delete?organizationId={organizationId}', method: 'DELETE' },
    updateFile: { url: '/files/{id}', method: 'PUT' },
    deleteFile: { url: '/files/{id}/delete?organizationId={organizationId}', method: 'DELETE' },
    uploadFile: { url: '/files/upload', method: 'POST' },
    updateFileContent: { url: '/files/{id}/upload', method: 'PUT' },
    viewFile: { url: '/files/{id}/view', method: 'GET' },
};

function toUrl(baseUrl: string, template: string, params?: Record<string, string>): string {
    let resolved = template;
    if (params) {
        for (const [key, value] of Object.entries(params)) {
            resolved = resolved.split(`{${key}}`).join(encodeURIComponent(value));
        }
    }
    if (/^https?:\/\//i.test(resolved)) return resolved;
    return `${baseUrl}${resolved.startsWith('/') ? resolved : `/${resolved}`}`;
}

function extractItems(raw: unknown): RawDTO[] {
    const obj = raw as Record<string, unknown> | null | undefined;
    if (Array.isArray(obj?.items)) return obj.items as RawDTO[];
    if (Array.isArray(raw)) return raw as RawDTO[];
    return [];
}

function str(value: unknown): string | undefined {
    return typeof value === 'string' ? value : undefined;
}

/** Root sentinel -> null (this backend expects `null`, not the sentinel GUID, for a root-level parent on write). */
function toApiParentId(directoryId: string, rootDirectoryId: string): string | null {
    return directoryId === rootDirectoryId ? null : directoryId;
}

/** Appends `name` to a name-based hierarchical path, e.g. `('/Turpak.FileTransfer', 'Versions') -> '/Turpak.FileTransfer/Versions'`. */
function joinPath(parentPath: string, name: string): string {
    const safeName = name || '(isimsiz)';
    return parentPath === '/' ? `/${safeName}` : `${parentPath}/${safeName}`;
}

function defaultMapDirectory(raw: RawDTO, parentPath: string): FileItem {
    const id = str(raw.id) ?? '';
    const name = str(raw.name) ?? '(isimsiz klasor)';
    const createdAt = str(raw.createdDateTime) ?? new Date().toISOString();
    return {
        id,
        name,
        isDirectory: true,
        size: 0,
        mimeType: 'application/folder',
        path: joinPath(parentPath, name),
        parentPath,
        createdAt,
        modifiedAt: str(raw.updatedDateTime) ?? createdAt,
    };
}

function defaultMapFile(raw: RawDTO, parentPath: string): FileItem {
    const id = str(raw.id) ?? '';
    // Prefer the human-readable original name (fileName is often a generated storage key).
    const originalFileName = str(raw.originalFileName);
    const name = (originalFileName && originalFileName.trim()) || str(raw.fileName) || '(isimsiz dosya)';
    const createdAt = str(raw.createdDateTime) ?? new Date().toISOString();
    return {
        id,
        name,
        isDirectory: false,
        size: typeof raw.size === 'number' ? raw.size : 0,
        mimeType: str(raw.contentType) || 'application/octet-stream',
        path: joinPath(parentPath, name),
        parentPath,
        createdAt,
        modifiedAt: str(raw.updatedDateTime) ?? createdAt,
    };
}

const NOT_CONFIGURED = (op: string) => () => {
    throw new Error(
        `PagedStorageAdapter: '${op}' endpoint henuz yapilandirilmadi. Bu adapter su an sadece listeleme (listFiles) destekliyor - once bu islemin endpoint sozlesmesini paylasin.`
    );
};

export class PagedStorageAdapter implements FileManagerAdapter {
    private baseUrl: string;
    private auth: ApiAuthConfig;
    private staticFilters: Record<string, unknown>;
    private rootDirectoryId: string;
    private pageSize: number;
    private endpoints: PagedStorageEndpoints;
    private headersConfig?: PagedStorageAdapterConfig['headers'];
    private credentials?: RequestCredentials;
    private mapDirectory: (raw: RawDTO, parentPath: string) => FileItem;
    private mapFile: (raw: RawDTO, parentPath: string) => FileItem;
    private buildListDirectoriesBody: NonNullable<PagedStorageAdapterConfig['buildListDirectoriesBody']>;
    private buildListFilesBody: NonNullable<PagedStorageAdapterConfig['buildListFilesBody']>;
    private buildCreateDirectoryBody: NonNullable<PagedStorageAdapterConfig['buildCreateDirectoryBody']>;
    private buildUploadForm: NonNullable<PagedStorageAdapterConfig['buildUploadForm']>;
    private defaultVisibilityType: number;
    private parseErrorMessage: (response: Response, fallback: string) => Promise<string> | string;
    /** Last-listed raw DTO per id, needed to PUT a full entity back on rename (see {@link renameItem}). */
    private itemCache = new Map<string, { kind: 'directory' | 'file'; raw: RawDTO }>();
    /**
     * FileItem.path (a readable name hierarchy, e.g. `/Turpak.FileTransfer/Versions`)
     * is what Breadcrumb/Sidebar display and what `listFiles`/`deleteItems`/`renameItem`
     * receive back from the UI - but every request to this backend needs the real
     * directory/file id. These two maps translate between them; seeded with the root.
     * Populated as items are listed/created/uploaded, so an id can only be resolved
     * for a path the UI has already seen (matches normal navigate-then-act usage).
     */
    private idByPath = new Map<string, string>();
    private pathById = new Map<string, string>();

    constructor(config: PagedStorageAdapterConfig) {
        this.baseUrl = config.baseUrl.replace(/\/$/, '');
        this.auth = config.auth ?? {};
        this.staticFilters = config.staticFilters ?? {};
        this.rootDirectoryId = config.rootDirectoryId ?? ROOT_DIRECTORY_ID;
        this.idByPath.set('/', this.rootDirectoryId);
        this.pathById.set(this.rootDirectoryId, '/');
        this.pageSize = config.pageSize ?? 200;
        this.endpoints = { ...DEFAULT_ENDPOINTS, ...config.endpoints };
        this.headersConfig = config.headers;
        this.credentials = config.credentials;
        this.mapDirectory = config.mapDirectory ?? defaultMapDirectory;
        this.mapFile = config.mapFile ?? defaultMapFile;
        this.buildListDirectoriesBody =
            config.buildListDirectoriesBody ??
            ((directoryId, { pageSize, staticFilters }) => ({
                page: 1,
                pageSize,
                ...staticFilters,
                isActive: true,
                deleted: false,
                ...(directoryId !== null ? { parentDirectoryId: directoryId } : {}),
            }));
        this.buildListFilesBody =
            config.buildListFilesBody ??
            ((directoryId, { pageSize, staticFilters }) => ({
                page: 1,
                pageSize,
                ...staticFilters,
                isActive: true,
                deleted: false,
                ...(directoryId !== null ? { directoryId } : {}),
            }));
        this.defaultVisibilityType = config.defaultVisibilityType ?? 0;
        this.buildCreateDirectoryBody =
            config.buildCreateDirectoryBody ??
            ((name, parentDirectoryId, { staticFilters, path }) => ({
                ...staticFilters,
                name,
                path,
                parentDirectoryId,
                isActive: true,
                deleted: false,
                id: ROOT_DIRECTORY_ID,
            }));
        this.buildUploadForm =
            config.buildUploadForm ??
            ((file, directoryId, { defaultVisibilityType, staticFilters }) => {
                const form = new FormData();
                for (const [key, value] of Object.entries(staticFilters)) {
                    form.append(key, String(value));
                }
                form.append('directoryId', directoryId);
                form.append('file', file);
                form.append('visibilityType', String(defaultVisibilityType));
                return form;
            });
        this.parseErrorMessage = config.parseErrorMessage ?? defaultParseErrorMessage;
    }

    /** `organizationId` from `staticFilters`, for endpoints (delete) that need it as a query param rather than in the body. */
    private get organizationIdParam(): string {
        return str(this.staticFilters.organizationId) ?? '';
    }

    private async request(
        endpoint: PagedStorageEndpointDef,
        urlParams: Record<string, string> | undefined,
        options: { body?: unknown; isForm?: boolean; responseType: 'json' | 'none' | 'blob'; fallbackError: string; attempt?: number }
    ): Promise<unknown> {
        const staticHeaders = typeof this.headersConfig === 'function' ? await this.headersConfig() : this.headersConfig ?? {};
        const extraHeaders = options.body !== undefined && !options.isForm ? { ...staticHeaders, 'Content-Type': 'application/json' } : staticHeaders;
        const headers = await buildAuthHeaders(this.auth, extraHeaders);
        const url = await applyQueryAuth(this.auth, toUrl(this.baseUrl, endpoint.url, urlParams));

        const res = await fetch(url, {
            method: endpoint.method ?? 'POST',
            headers,
            credentials: this.credentials,
            body: options.body === undefined ? undefined : options.isForm ? (options.body as FormData) : JSON.stringify(options.body),
        });

        if (shouldRetryOnUnauthorized(this.auth, res.status, options.attempt ?? 0)) {
            return this.request(endpoint, urlParams, { ...options, attempt: 1 });
        }

        if (!res.ok) {
            throw new Error(await this.parseErrorMessage(res, options.fallbackError));
        }

        if (options.responseType === 'none') return undefined;
        if (options.responseType === 'blob') return res.blob();
        const text = await res.text();
        return text ? JSON.parse(text) : null;
    }

    /** Resolves a displayed name-path (from the UI) back to the backend's real id. */
    private resolveId(path: string): string {
        const id = this.idByPath.get(path);
        if (!id) {
            throw new Error(`PagedStorageAdapter: '${path}' icin id onbellekte yok (once klasoru listeleyip tekrar deneyin).`);
        }
        return id;
    }

    /** Records the id<->path mapping for an item just returned by the backend, so later operations on it (navigate/delete/rename) can resolve its id from the path the UI shows. */
    private registerItem(kind: 'directory' | 'file', id: string, raw: RawDTO, item: FileItem): FileItem {
        this.itemCache.set(id, { kind, raw });
        this.idByPath.set(item.path, id);
        this.pathById.set(id, item.path);
        return item;
    }

    async listFiles(path: string): Promise<FileItem[]> {
        const directoryId = this.resolveId(path);
        const ctx = { pageSize: this.pageSize, staticFilters: this.staticFilters };
        const apiDirectoryId = toApiParentId(directoryId, this.rootDirectoryId);

        const [directoriesRaw, filesRaw] = await Promise.all([
            this.request(this.endpoints.listDirectories, undefined, {
                body: this.buildListDirectoriesBody(apiDirectoryId, ctx),
                responseType: 'json',
                fallbackError: 'Klasorler listelenemedi',
            }),
            this.request(this.endpoints.listFiles, undefined, {
                body: this.buildListFilesBody(apiDirectoryId, ctx),
                responseType: 'json',
                fallbackError: 'Dosyalar listelenemedi',
            }),
        ]);

        // Some backends don't strictly filter by parentDirectoryId/directoryId server-side
        // (observed: querying the root id can return descendants too) - filter defensively.
        const directories = extractItems(directoriesRaw).filter((d) => (d.parentDirectoryId ?? this.rootDirectoryId) === directoryId);
        const files = extractItems(filesRaw).filter((f) => (f.directoryId ?? this.rootDirectoryId) === directoryId);

        return [
            ...directories.map((raw) => this.registerItem('directory', str(raw.id) ?? '', raw, this.mapDirectory(raw, path))),
            ...files.map((raw) => this.registerItem('file', str(raw.id) ?? '', raw, this.mapFile(raw, path))),
        ];
    }

    async createFolder(path: string, name: string): Promise<FileItem> {
        const parentDirectoryId = this.resolveId(path);
        // Backend's own path field: slash-joined names, no leading slash (e.g. "ŞUBELER/aabbcc").
        const backendPath = joinPath(path, name).replace(/^\/+/, '');
        const body = this.buildCreateDirectoryBody(name, parentDirectoryId, {
            defaultVisibilityType: this.defaultVisibilityType,
            staticFilters: this.staticFilters,
            path: backendPath,
        });

        const raw = (await this.request(this.endpoints.createDirectory, undefined, {
            body,
            responseType: 'json',
            fallbackError: 'Klasor olusturulamadi',
        })) as RawDTO;

        return this.registerItem('directory', str(raw.id) ?? '', raw, this.mapDirectory(raw, path));
    }

    async deleteItems(targets: DeleteItemTarget[]): Promise<void> {
        for (const target of targets) {
            const id = this.resolveId(target.path);
            const endpoint = target.isDirectory ? this.endpoints.deleteDirectory : this.endpoints.deleteFile;

            await this.request(endpoint, { id, organizationId: this.organizationIdParam }, {
                responseType: 'none',
                fallbackError: `Silinemedi: ${target.path}`,
            });
            this.itemCache.delete(id);
            this.idByPath.delete(target.path);
            this.pathById.delete(id);
        }
    }

    async renameItem(path: string, newName: string): Promise<FileItem> {
        const id = this.resolveId(path);
        const cached = this.itemCache.get(id);

        if (!cached) {
            throw new Error(
                'Bu oge yeniden adlandirilamadi: guncel veri onbellekte yok (klasoru yenileyip tekrar deneyin).'
            );
        }

        // Parent doesn't change on rename - derive it from the (still-valid) old path
        // rather than trusting raw.parentDirectoryId/directoryId to already be cached.
        const parentPath = path.slice(0, path.lastIndexOf('/')) || '/';
        this.idByPath.delete(path);

        if (cached.kind === 'directory') {
            const body = { ...cached.raw, name: newName };
            const raw = (await this.request(
                this.endpoints.updateDirectory,
                { id },
                { body, responseType: 'json', fallbackError: 'Klasor guncellenemedi' }
            )) as RawDTO;
            // Force the new name into the mapped result in case the backend still
            // echoes the pre-rename value in its response.
            return this.registerItem('directory', id, { ...raw, name: newName }, this.mapDirectory({ ...raw, name: newName }, parentPath));
        }

        // Update both fields: display prefers originalFileName when present (see defaultMapFile),
        // so leaving it stale would make the rename appear to have no effect.
        const body = { ...cached.raw, fileName: newName, originalFileName: newName };
        const raw = (await this.request(
            this.endpoints.updateFile,
            { id },
            { body, responseType: 'json', fallbackError: 'Dosya guncellenemedi' }
        )) as RawDTO;
        const patchedRaw = { ...raw, fileName: newName, originalFileName: newName };
        return this.registerItem('file', id, patchedRaw, this.mapFile(patchedRaw, parentPath));
    }

    async uploadFiles(path: string, files: File[], onProgress?: (progress: UploadProgress[]) => void): Promise<FileItem[]> {
        const directoryId = this.resolveId(path);
        const uploaded: FileItem[] = [];

        if (onProgress) {
            onProgress(files.map((file) => ({ file, progress: 0, status: 'uploading' as const })));
        }

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            try {
                const form = this.buildUploadForm(file, directoryId, {
                    defaultVisibilityType: this.defaultVisibilityType,
                    staticFilters: this.staticFilters,
                });
                const raw = (await this.request(this.endpoints.uploadFile, undefined, {
                    body: form,
                    isForm: true,
                    responseType: 'json',
                    fallbackError: `Yuklenemedi: ${file.name}`,
                })) as RawDTO;

                uploaded.push(this.registerItem('file', str(raw.id) ?? '', raw, this.mapFile(raw, path)));

                if (onProgress) {
                    onProgress(
                        files.map((f, idx) => ({ file: f, progress: idx <= i ? 100 : 0, status: idx <= i ? 'success' : 'pending' }))
                    );
                }
            } catch (err) {
                if (onProgress) {
                    const message = err instanceof Error ? err.message : 'Upload failed';
                    onProgress(
                        files.map((f, idx) => ({
                            file: f,
                            progress: idx < i ? 100 : 0,
                            status: idx < i ? 'success' : idx === i ? 'error' : 'pending',
                            error: idx === i ? message : undefined,
                        }))
                    );
                }
                throw err;
            }
        }

        return uploaded;
    }

    /**
     * Satisfies the required interface, but this backend needs a header-based
     * token that a plain `<img>`/`<video>`/`<iframe> src` can't carry - the
     * preview modal uses `getPreviewBlob()` instead and never reads this URL.
     * No token is embedded here, so treat this as informational only.
     */
    getPreviewUrl(path: string): string {
        const id = this.idByPath.get(path);
        return id ? toUrl(this.baseUrl, this.endpoints.viewFile.url, { id }) : '';
    }

    async downloadFile(path: string): Promise<Blob> {
        const id = this.resolveId(path);
        return this.request(this.endpoints.viewFile, { id }, {
            responseType: 'blob',
            fallbackError: `Dosya alinamadi: ${path}`,
        }) as Promise<Blob>;
    }

    /** Preview modal uses this (Authorization header) instead of getPreviewUrl() as <img>/<video>/<iframe> src. */
    getPreviewBlob(path: string): Promise<Blob> {
        return this.downloadFile(path);
    }

    /**
     * Existing file at `path`: PUT its content via `updateFileContent` (keeps
     * the same id/directory/URLs). New file (e.g. "Save As" to a path that
     * doesn't exist yet): POST via `uploadFile`, same as `uploadFiles`.
     */
    async saveFileContent(path: string, content: string | Blob): Promise<FileItem> {
        const lastSlash = path.lastIndexOf('/');
        const parentPath = lastSlash <= 0 ? '/' : path.slice(0, lastSlash);
        const fileName = path.slice(lastSlash + 1);
        const directoryId = this.resolveId(parentPath);
        const existingId = this.idByPath.get(path);

        const file = content instanceof Blob
            ? new File([content], fileName, { type: content.type || 'application/octet-stream' })
            : new File([content], fileName, { type: 'text/plain' });

        const form = this.buildUploadForm(file, directoryId, {
            defaultVisibilityType: this.defaultVisibilityType,
            staticFilters: this.staticFilters,
        });

        if (existingId) {
            const cached = this.itemCache.get(existingId);
            const raw = (await this.request(this.endpoints.updateFileContent, { id: existingId }, {
                body: form,
                isForm: true,
                responseType: 'json',
                fallbackError: `Dosya guncellenemedi: ${path}`,
            })) as RawDTO | null;

            const effectiveRaw: RawDTO = raw ?? {
                ...(cached?.raw ?? {}),
                id: existingId,
                size: file.size,
                contentType: file.type,
                updatedDateTime: new Date().toISOString(),
            };

            return this.registerItem('file', existingId, effectiveRaw, this.mapFile(effectiveRaw, parentPath));
        }

        const raw = (await this.request(this.endpoints.uploadFile, undefined, {
            body: form,
            isForm: true,
            responseType: 'json',
            fallbackError: `Dosya kaydedilemedi: ${path}`,
        })) as RawDTO;

        return this.registerItem('file', str(raw.id) ?? '', raw, this.mapFile(raw, parentPath));
    }

    moveItems: FileManagerAdapter['moveItems'] = NOT_CONFIGURED('moveItems');
    copyItems: FileManagerAdapter['copyItems'] = NOT_CONFIGURED('copyItems');
    getDownloadUrl: FileManagerAdapter['getDownloadUrl'] = () => '';
}
