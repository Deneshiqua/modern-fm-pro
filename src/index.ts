// ============================================
// modern-fm-pro - Package Exports
// ============================================

// Main component
export { FileManager } from './components/FileManager/FileManager';

// Context & Hook
export { FileManagerProvider, useFileManager } from './context/FileManagerContext';

// Adapter
export { RestAdapter } from './adapters/RestAdapter';
// Deprecated: import from 'modern-fm-pro/supabase' instead; this root export will be removed in 0.2.0.
export { SupabaseAdapter } from './adapters/SupabaseAdapter';
export type { SupabaseAdapterConfig } from './adapters/SupabaseAdapter';
export { ApiAdapter } from './adapters/ApiAdapter';
export type {
    ApiAdapterConfig,
    ApiAdapterAuthConfig,
    ApiAdapterEndpoints,
    ApiEndpointDef,
    ApiOperation,
    ApiToken,
    HttpMethod,
} from './adapters/ApiAdapter';
export { PagedStorageAdapter, ROOT_DIRECTORY_ID } from './adapters/PagedStorageAdapter';
export type {
    PagedStorageAdapterConfig,
    PagedStorageEndpoints,
    PagedStorageEndpointDef,
    RawDTO,
} from './adapters/PagedStorageAdapter';
export type { ApiAuthConfig } from './adapters/shared/apiAuth';

// Types
export type {
    FileItem,
    FileManagerConfig,
    FileManagerAdapter,
    ViewMode,
    SortField,
    SortOrder,
    SortConfig,
    ThemeMode,
    ClipboardState,
    UploadProgress,
    ContextMenuPosition,
    ContextMenuItem,
    FileManagerActionContext,
    FileManagerContextMenuAction,
    ModalType,
} from './types';

// Utilities
export { formatFileSize, formatDate, getFileExtension, isPreviewable, sortFiles, filterFiles } from './utils/helpers';

// Icons
export { getFileIcon } from './components/Icons/Icons';
