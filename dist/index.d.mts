import { F as FileManagerAdapter, a as FileManagerConfig, b as FileManagerState, c as FileManagerAction, d as FileItem, V as ViewMode, S as SortConfig, e as FileCategory, M as ModalType, D as DeleteItemTarget, U as UploadProgress } from './supabase-ytaE54VD.mjs';
export { C as ClipboardState, f as ContextMenuItem, g as ContextMenuPosition, h as FileManagerActionContext, i as FileManagerContextMenuAction, j as SortField, k as SortOrder, l as SupabaseAdapter, m as SupabaseAdapterConfig, T as ThemeMode } from './supabase-ytaE54VD.mjs';
import React from 'react';
import '@supabase/supabase-js';

interface FileManagerProps {
    adapter: FileManagerAdapter;
    config?: FileManagerConfig;
}
declare function FileManager({ adapter, config }: FileManagerProps): React.JSX.Element;

interface FileManagerContextValue {
    state: FileManagerState;
    dispatch: React.Dispatch<FileManagerAction>;
    adapter: FileManagerAdapter;
    config: FileManagerConfig;
    navigateTo: (path: string) => Promise<void>;
    goBack: () => void;
    goForward: () => void;
    goUp: () => void;
    refreshFiles: () => Promise<void>;
    createFolder: (name: string) => Promise<void>;
    deleteItems: (items?: FileItem[]) => Promise<void>;
    renameItem: (item: FileItem, newName: string) => Promise<void>;
    cutItems: (items?: FileItem[]) => void;
    copyItems: (items?: FileItem[]) => void;
    pasteItems: () => Promise<void>;
    uploadFiles: (files: File[]) => Promise<void>;
    downloadFile: (item: FileItem) => void;
    selectItem: (item: FileItem) => void;
    toggleSelect: (item: FileItem) => void;
    selectAll: () => void;
    clearSelection: () => void;
    setViewMode: (mode: ViewMode) => void;
    setSort: (config: SortConfig) => void;
    setSearch: (query: string) => void;
    setCategory: (category: FileCategory) => void;
    openModal: (modal: ModalType) => void;
    closeModal: () => void;
    clearUploadProgress: () => void;
    openPreview: (item: FileItem) => void;
    openRename: (item: FileItem) => void;
    saveFileContent: (path: string, content: string | Blob) => Promise<FileItem>;
}
interface FileManagerProviderProps {
    children: React.ReactNode;
    adapter: FileManagerAdapter;
    config?: FileManagerConfig;
}
declare function FileManagerProvider({ children, adapter, config, }: FileManagerProviderProps): React.JSX.Element;
declare function useFileManager(): FileManagerContextValue;

declare class RestAdapter implements FileManagerAdapter {
    private baseUrl;
    constructor(baseUrl?: string);
    listFiles(path: string): Promise<FileItem[]>;
    createFolder(path: string, name: string): Promise<FileItem>;
    deleteItems(targets: DeleteItemTarget[]): Promise<void>;
    renameItem(path: string, newName: string): Promise<FileItem>;
    moveItems(sourcePaths: string[], targetPath: string): Promise<void>;
    copyItems(sourcePaths: string[], targetPath: string): Promise<void>;
    uploadFiles(path: string, files: File[], onProgress?: (progress: UploadProgress[]) => void): Promise<FileItem[]>;
    downloadFile(path: string): Promise<Blob>;
    saveFileContent(path: string, content: string | Blob): Promise<FileItem>;
    getPreviewUrl(path: string): string;
    getDownloadUrl(path: string): string;
    search(path: string, query: string): Promise<FileItem[]>;
}

/**
 * How to obtain the auth token:
 * - a static string
 * - a sync function, e.g. `() => localStorage.getItem('token')`
 * - an async function, e.g. `() => fetch('/api/token').then(r => r.text())`
 * Return `null`/`undefined` to send the request without a token.
 */
type ApiToken = string | null | undefined | (() => string | null | undefined) | (() => Promise<string | null | undefined>);
interface ApiAuthConfig {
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

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** @deprecated use {@link ApiAuthConfig} (identical shape, shared across adapters) */
type ApiAdapterAuthConfig = ApiAuthConfig;
interface ApiEndpointDef {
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
interface ApiAdapterEndpoints {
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
type ApiOperation = keyof ApiAdapterEndpoints;
interface ApiAdapterConfig {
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
declare class ApiAdapter implements FileManagerAdapter {
    private baseUrl;
    private auth;
    private endpoints;
    private headersConfig?;
    private credentials?;
    private mapItemFn;
    private mapListFn;
    private transformBody;
    private parseErrorMessage;
    constructor(config: ApiAdapterConfig);
    private buildHeaders;
    private request;
    listFiles(path: string): Promise<FileItem[]>;
    createFolder(path: string, name: string): Promise<FileItem>;
    deleteItems(targets: DeleteItemTarget[]): Promise<void>;
    renameItem(path: string, newName: string): Promise<FileItem>;
    moveItems(sourcePaths: string[], targetPath: string): Promise<void>;
    copyItems(sourcePaths: string[], targetPath: string): Promise<void>;
    uploadFiles(path: string, files: File[], onProgress?: (progress: UploadProgress[]) => void): Promise<FileItem[]>;
    downloadFile(path: string): Promise<Blob>;
    saveFileContent(path: string, content: string | Blob): Promise<FileItem>;
    getPreviewUrl(path: string): string;
    getDownloadUrl(path: string): string;
    search(path: string, query: string): Promise<FileItem[]>;
}

declare const ROOT_DIRECTORY_ID = "00000000-0000-0000-0000-000000000000";
interface PagedStorageEndpointDef {
    /** Relative to `baseUrl` unless it starts with `http(s)://`. `{id}` is substituted with the directory/file id. */
    url: string;
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
}
interface PagedStorageEndpoints {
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
interface PagedStorageAdapterConfig {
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
    buildListDirectoriesBody?: (parentDirectoryId: string | null, ctx: {
        pageSize: number;
        staticFilters: Record<string, unknown>;
    }) => Record<string, unknown>;
    /** Builds the `files/paged` request body. Default sends `{ page: 1, pageSize, ...staticFilters, isActive: true, deleted: false, directoryId }` - the `directoryId` key is left out entirely at root, see {@link buildListDirectoriesBody}. */
    buildListFilesBody?: (directoryId: string | null, ctx: {
        pageSize: number;
        staticFilters: Record<string, unknown>;
    }) => Record<string, unknown>;
    /**
     * Builds the `directories` create request body (a full `StorageDirectoryDTO`-shaped
     * object, not the slimmer create model - that endpoint doesn't apply `organizationId`
     * correctly on this backend). Default sends:
     * `{ ...staticFilters, name, path, parentDirectoryId, isActive: true, deleted: false, id: ROOT_DIRECTORY_ID }`
     * - `path` is the backend's own slash-joined name path (no leading slash, e.g.
     * `"ŞUBELER/aabbcc"`), `parentDirectoryId` is the root sentinel GUID at root
     * (not `null`), and `id` is sent as the all-zero GUID placeholder - the backend assigns the real one.
     */
    buildCreateDirectoryBody?: (name: string, parentDirectoryId: string, ctx: {
        defaultVisibilityType: number;
        staticFilters: Record<string, unknown>;
        path: string;
    }) => Record<string, unknown>;
    /** Builds the multipart body for `files/upload`. Default sends `{ directoryId, file, visibilityType: defaultVisibilityType, ...staticFilters }`. */
    buildUploadForm?: (file: File, directoryId: string, ctx: {
        defaultVisibilityType: number;
        staticFilters: Record<string, unknown>;
    }) => FormData;
    /** `visibilityType` sent on create/upload when not overridden by the hooks above. Default: 0. */
    defaultVisibilityType?: number;
    parseErrorMessage?: (response: Response, fallback: string) => Promise<string> | string;
}
/** Shape of one raw directory/file DTO returned by the backend - fields read defensively, see {@link defaultMapDirectory}/{@link defaultMapFile}. */
type RawDTO = Record<string, unknown>;
declare class PagedStorageAdapter implements FileManagerAdapter {
    private baseUrl;
    private auth;
    private staticFilters;
    private rootDirectoryId;
    private pageSize;
    private endpoints;
    private headersConfig?;
    private credentials?;
    private mapDirectory;
    private mapFile;
    private buildListDirectoriesBody;
    private buildListFilesBody;
    private buildCreateDirectoryBody;
    private buildUploadForm;
    private defaultVisibilityType;
    private parseErrorMessage;
    /** Last-listed raw DTO per id, needed to PUT a full entity back on rename (see {@link renameItem}). */
    private itemCache;
    /**
     * FileItem.path (a readable name hierarchy, e.g. `/Turpak.FileTransfer/Versions`)
     * is what Breadcrumb/Sidebar display and what `listFiles`/`deleteItems`/`renameItem`
     * receive back from the UI - but every request to this backend needs the real
     * directory/file id. These two maps translate between them; seeded with the root.
     * Populated as items are listed/created/uploaded, so an id can only be resolved
     * for a path the UI has already seen (matches normal navigate-then-act usage).
     */
    private idByPath;
    private pathById;
    constructor(config: PagedStorageAdapterConfig);
    /** `organizationId` from `staticFilters`, for endpoints (delete) that need it as a query param rather than in the body. */
    private get organizationIdParam();
    private request;
    /** Resolves a displayed name-path (from the UI) back to the backend's real id. */
    private resolveId;
    /** Records the id<->path mapping for an item just returned by the backend, so later operations on it (navigate/delete/rename) can resolve its id from the path the UI shows. */
    private registerItem;
    listFiles(path: string): Promise<FileItem[]>;
    createFolder(path: string, name: string): Promise<FileItem>;
    deleteItems(targets: DeleteItemTarget[]): Promise<void>;
    renameItem(path: string, newName: string): Promise<FileItem>;
    uploadFiles(path: string, files: File[], onProgress?: (progress: UploadProgress[]) => void): Promise<FileItem[]>;
    /**
     * Satisfies the required interface, but this backend needs a header-based
     * token that a plain `<img>`/`<video>`/`<iframe> src` can't carry - the
     * preview modal uses `getPreviewBlob()` instead and never reads this URL.
     * No token is embedded here, so treat this as informational only.
     */
    getPreviewUrl(path: string): string;
    downloadFile(path: string): Promise<Blob>;
    /** Preview modal uses this (Authorization header) instead of getPreviewUrl() as <img>/<video>/<iframe> src. */
    getPreviewBlob(path: string): Promise<Blob>;
    /**
     * Existing file at `path`: PUT its content via `updateFileContent` (keeps
     * the same id/directory/URLs). New file (e.g. "Save As" to a path that
     * doesn't exist yet): POST via `uploadFile`, same as `uploadFiles`.
     */
    saveFileContent(path: string, content: string | Blob): Promise<FileItem>;
    moveItems: FileManagerAdapter['moveItems'];
    copyItems: FileManagerAdapter['copyItems'];
    getDownloadUrl: FileManagerAdapter['getDownloadUrl'];
}

declare function formatFileSize(bytes: number): string;
declare function formatDate(dateString: string): string;
declare function getFileExtension(filename: string): string;
declare function isPreviewable(mimeType: string, name: string): boolean;

declare function sortFiles(files: FileItem[], config: SortConfig): FileItem[];
declare function filterFiles(files: FileItem[], query: string, hideSystemFiles?: boolean): FileItem[];

declare function getFileIcon(item: {
    isDirectory: boolean;
    mimeType: string;
    name: string;
}, size?: number): React.JSX.Element;

export { ApiAdapter, type ApiAdapterAuthConfig, type ApiAdapterConfig, type ApiAdapterEndpoints, type ApiAuthConfig, type ApiEndpointDef, type ApiOperation, type ApiToken, FileItem, FileManager, FileManagerAdapter, FileManagerConfig, FileManagerProvider, type HttpMethod, ModalType, PagedStorageAdapter, type PagedStorageAdapterConfig, type PagedStorageEndpointDef, type PagedStorageEndpoints, ROOT_DIRECTORY_ID, type RawDTO, RestAdapter, SortConfig, UploadProgress, ViewMode, filterFiles, formatDate, formatFileSize, getFileExtension, getFileIcon, isPreviewable, sortFiles, useFileManager };
