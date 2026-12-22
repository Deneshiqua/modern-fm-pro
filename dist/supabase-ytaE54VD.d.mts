import { SupabaseClient } from '@supabase/supabase-js';

type ViewMode = 'grid' | 'list';
type SortField = 'name' | 'size' | 'type' | 'modifiedAt';
type SortOrder = 'asc' | 'desc';
type ThemeMode = 'light' | 'dark';
type FileCategory = 'all' | 'documents' | 'images' | 'media' | 'other';
interface FileItem {
    id: string;
    name: string;
    isDirectory: boolean;
    size: number;
    mimeType: string;
    path: string;
    parentPath: string;
    thumbnailUrl?: string;
    createdAt: string;
    modifiedAt: string;
}
interface DeleteItemTarget {
    path: string;
    isDirectory: boolean;
}
interface SortConfig {
    field: SortField;
    order: SortOrder;
}
interface ClipboardState {
    items: FileItem[];
    operation: 'cut' | 'copy' | null;
}
interface UploadProgress {
    file: File;
    progress: number;
    status: 'pending' | 'uploading' | 'success' | 'error';
    error?: string;
}
interface ContextMenuPosition {
    x: number;
    y: number;
}
interface ContextMenuItem {
    id: string;
    label: string;
    icon?: React.ReactNode;
    shortcut?: string;
    disabled?: boolean;
    separator?: boolean;
    danger?: boolean;
    action?: () => void;
}
/** Passed to custom context menu actions. */
interface FileManagerActionContext {
    /** Right-clicked file/folder; `undefined` when the empty area was right-clicked. */
    item?: FileItem;
    /** Items the action applies to: the current selection if `item` is part of it, otherwise `[item]` (or the selection for the empty-area menu). */
    selectedItems: FileItem[];
    /** Folder currently shown in the file manager. */
    currentPath: string;
    /** Reloads the current folder (e.g. after the action changed files on the backend). */
    refresh: () => Promise<void>;
}
/** A host-defined entry in the right-click menu. */
interface FileManagerContextMenuAction {
    id: string;
    label: string;
    icon?: React.ReactNode;
    /** Display-only hint shown on the right, e.g. 'Ctrl+K'. */
    shortcut?: string;
    /** Render in the danger (red) style. */
    danger?: boolean;
    /** Which menu it appears in. Default: 'item'. */
    scope?: 'item' | 'background' | 'both';
    /** Where it is placed in the menu. Default: 'bottom'. */
    position?: 'top' | 'bottom';
    /** Return `false` to hide the action for this context (e.g. only for folders or images). */
    visible?: (ctx: FileManagerActionContext) => boolean;
    /** Show the action but make it unclickable. */
    disabled?: boolean | ((ctx: FileManagerActionContext) => boolean);
    /** Called on click; the menu closes first. Errors from async handlers are logged, not thrown. */
    onClick: (ctx: FileManagerActionContext) => void | Promise<void>;
}
interface FileManagerConfig {
    rootPath?: string;
    allowedExtensions?: string[];
    maxFileSize?: number;
    maxUploadFiles?: number;
    viewMode?: ViewMode;
    theme?: ThemeMode;
    showSidebar?: boolean;
    showStatusBar?: boolean;
    showBreadcrumb?: boolean;
    showCategoryFilter?: boolean;
    initialCategory?: FileCategory;
    height?: string;
    width?: string;
    locale?: string;
    selectionMode?: boolean;
    multiSelect?: boolean;
    onFileSelect?: (files: FileItem[]) => void;
    onClose?: () => void;
    hideSystemFiles?: boolean;
    contextMenuActions?: FileManagerContextMenuAction[];
    supabase?: {
        url: string;
        anonKey: string;
        bucketName: string;
    };
}
interface FileManagerAdapter {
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
    search?(path: string, query: string): Promise<FileItem[]>;
    /**
     * Optional: fetch preview content as an authenticated Blob. `<img>`/`<video>`/
     * `<audio>`/`<iframe>` can't attach custom headers to their `src`, so a
     * backend that requires a header-based auth token for preview can't be
     * served by `getPreviewUrl()` alone - implement this instead and the
     * preview modal will fetch through it and build an object URL, rather than
     * using `getPreviewUrl()`'s result directly as `src`.
     */
    getPreviewBlob?(path: string): Promise<Blob>;
}
type ModalType = 'upload' | 'preview' | 'rename' | 'newFolder' | 'delete' | null;
interface FileManagerState {
    currentPath: string;
    files: FileItem[];
    selectedItems: FileItem[];
    viewMode: ViewMode;
    sortConfig: SortConfig;
    clipboard: ClipboardState;
    activeCategory: FileCategory;
    searchQuery: string;
    isLoading: boolean;
    error: string | null;
    activeModal: ModalType;
    previewItem: FileItem | null;
    renameItem: FileItem | null;
    uploadProgress: UploadProgress[];
    navigationHistory: string[];
    historyIndex: number;
    sidebarFolders: FileItem[];
}
type FileManagerAction = {
    type: 'SET_PATH';
    payload: string;
} | {
    type: 'SET_FILES';
    payload: FileItem[];
} | {
    type: 'SET_LOADING';
    payload: boolean;
} | {
    type: 'SET_ERROR';
    payload: string | null;
} | {
    type: 'SELECT_ITEM';
    payload: FileItem;
} | {
    type: 'TOGGLE_SELECT';
    payload: FileItem;
} | {
    type: 'SELECT_ALL';
} | {
    type: 'CLEAR_SELECTION';
} | {
    type: 'SET_VIEW_MODE';
    payload: ViewMode;
} | {
    type: 'SET_CATEGORY';
    payload: FileCategory;
} | {
    type: 'SET_SORT';
    payload: SortConfig;
} | {
    type: 'SET_SEARCH';
    payload: string;
} | {
    type: 'SET_CLIPBOARD';
    payload: ClipboardState;
} | {
    type: 'CLEAR_CLIPBOARD';
} | {
    type: 'SET_MODAL';
    payload: ModalType;
} | {
    type: 'SET_PREVIEW_ITEM';
    payload: FileItem | null;
} | {
    type: 'SET_RENAME_ITEM';
    payload: FileItem | null;
} | {
    type: 'SET_UPLOAD_PROGRESS';
    payload: UploadProgress[];
} | {
    type: 'NAVIGATE_TO';
    payload: string;
} | {
    type: 'GO_BACK';
} | {
    type: 'GO_FORWARD';
} | {
    type: 'SET_SIDEBAR_FOLDERS';
    payload: FileItem[];
};

interface SupabaseAdapterConfig {
    url: string;
    anonKey: string;
    bucketName: string;
    /** Use a session-aware client (e.g. createBrowserClient) when provided */
    supabase?: SupabaseClient;
}
declare class SupabaseAdapter implements FileManagerAdapter {
    private client;
    private clientPromise;
    private url;
    private anonKey;
    private bucketName;
    constructor(config: SupabaseAdapterConfig);
    private getClient;
    listFiles(path: string): Promise<FileItem[]>;
    createFolder(path: string, name: string): Promise<FileItem>;
    deleteItems(targets: DeleteItemTarget[]): Promise<void>;
    private deleteFolder;
    private collectFilePathsUnderPrefix;
    private normalizeObjectKey;
    private removeStorageObjects;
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

export { type ClipboardState as C, type DeleteItemTarget as D, type FileManagerAdapter as F, type ModalType as M, type SortConfig as S, type ThemeMode as T, type UploadProgress as U, type ViewMode as V, type FileManagerConfig as a, type FileManagerState as b, type FileManagerAction as c, type FileItem as d, type FileCategory as e, type ContextMenuItem as f, type ContextMenuPosition as g, type FileManagerActionContext as h, type FileManagerContextMenuAction as i, type SortField as j, type SortOrder as k, SupabaseAdapter as l, type SupabaseAdapterConfig as m };
