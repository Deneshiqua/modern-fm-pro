// ============================================
// modern-fm-pro - Package Exports
// ============================================

// Main component
export { FileManager } from './components/FileManager/FileManager';

// Context & Hook
export { FileManagerProvider, useFileManager } from './context/FileManagerContext';

// Adapter
export { RestAdapter } from './adapters/RestAdapter';
// SupabaseAdapter: import from 'modern-fm-pro/supabase' (keeps @supabase/supabase-js out of this entry)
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
